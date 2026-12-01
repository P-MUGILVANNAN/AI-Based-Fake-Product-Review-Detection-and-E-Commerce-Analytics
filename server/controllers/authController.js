const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, SellerProfile } = require('../models');
const { logAuditEvent } = require('../services/auditService');
const logger = require('../utils/logger');

// Generate JWT Helper
const signToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'reviewshield_super_secure_jwt_secret_key_2026_change_in_production',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

/**
 * @desc    Register a new Customer or Seller
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res) => {
  try {
    const { name, email, password, role = 'customer', businessName, description, contactPhone, businessAddress } = req.body;

    // Strict Security Guard: Prevent any self-assignment of the admin role
    if (role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Admin accounts cannot be created via public registration. Contact system administration.'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    // Hash password with salt rounds = 12
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create User record
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: role === 'seller' ? 'seller' : 'customer',
      status: 'active'
    });

    let sellerProfile = null;

    // If registering as a Seller, initialize pending SellerProfile
    if (role === 'seller') {
      sellerProfile = await SellerProfile.create({
        user: user._id,
        businessName: businessName || `${name}'s Store`,
        description: description || '',
        contactPhone: contactPhone || '',
        businessAddress: businessAddress || {},
        verificationStatus: 'pending',
        credibilityScore: null, // Insufficient data until review history is established
        isCredibilitySufficient: false,
        scoringVersion: 'v1.0-bayesian'
      });
    }

    // Generate JWT
    const token = signToken(user._id, user.role);

    // Audit Log
    await logAuditEvent({
      actor: user._id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id,
      metadata: { role: user.role, businessName: businessName || null },
      req
    });

    res.status(201).json({
      success: true,
      message: role === 'seller' 
        ? 'Seller registered successfully. Your profile is pending administrative review.'
        : 'Customer registered successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        sellerProfile: sellerProfile ? {
          id: sellerProfile._id,
          businessName: sellerProfile.businessName,
          verificationStatus: sellerProfile.verificationStatus
        } : null
      }
    });
  } catch (error) {
    logger.error(`Register Controller Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error during registration.',
      error: error.message
    });
  }
};

/**
 * @desc    Login user & return JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Retrieve user including passwordHash for comparison
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Check account status
    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact platform administration.'
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // Fetch SellerProfile if seller
    let sellerProfile = null;
    if (user.role === 'seller') {
      sellerProfile = await SellerProfile.findOne({ user: user._id });
    }

    // Generate JWT
    const token = signToken(user._id, user.role);

    // Audit Log
    await logAuditEvent({
      actor: user._id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id,
      metadata: { lastLogin: user.lastLogin },
      req
    });

    res.status(200).json({
      success: true,
      message: 'Authentication successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        lastLogin: user.lastLogin,
        sellerProfile: sellerProfile ? {
          id: sellerProfile._id,
          businessName: sellerProfile.businessName,
          verificationStatus: sellerProfile.verificationStatus,
          credibilityScore: sellerProfile.credibilityScore,
          isCredibilitySufficient: sellerProfile.isCredibilitySufficient
        } : null
      }
    });
  } catch (error) {
    logger.error(`Login Controller Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error during authentication.',
      error: error.message
    });
  }
};

/**
 * @desc    Get current logged in user profile
 * @route   GET /api/auth/me
 * @access  Private (All authenticated roles)
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash');

    let sellerProfile = null;
    if (user.role === 'seller') {
      sellerProfile = await SellerProfile.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        phone: user.phone,
        avatar: user.avatar,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        sellerProfile
      }
    });
  } catch (error) {
    logger.error(`GetMe Controller Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile.',
      error: error.message
    });
  }
};

/**
 * @desc    Update user profile details
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar, businessName, description } = req.body;

    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    let sellerProfile = null;
    if (user.role === 'seller') {
      sellerProfile = await SellerProfile.findOne({ user: user._id });
      if (sellerProfile) {
        if (businessName) sellerProfile.businessName = businessName;
        if (description !== undefined) sellerProfile.description = description;
        await sellerProfile.save();
      }
    }

    await logAuditEvent({
      actor: user._id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'USER_PROFILE_UPDATED',
      entityType: 'User',
      entityId: user._id,
      metadata: { updatedFields: { name, phone } },
      req
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        sellerProfile
      }
    });
  } catch (error) {
    logger.error(`UpdateProfile Controller Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile.',
      error: error.message
    });
  }
};

/**
 * @desc    Change user password
 * @route   POST /api/auth/change-password
 * @access  Private
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+passwordHash');

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password provided is incorrect.'
      });
    }

    const salt = await bcrypt.genSalt(12);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    await logAuditEvent({
      actor: user._id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'USER_PASSWORD_CHANGED',
      entityType: 'User',
      entityId: user._id,
      req
    });

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (error) {
    logger.error(`ChangePassword Controller Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to change password.',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword
};
