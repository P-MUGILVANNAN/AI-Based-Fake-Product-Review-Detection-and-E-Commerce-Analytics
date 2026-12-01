const mongoose = require('mongoose');
const { Product, Category, SellerProfile } = require('../models');
const { logAuditEvent } = require('../services/auditService');
const logger = require('../utils/logger');

// Sample In-Memory Fallback Catalog for Offline / Demo Mode
const DEMO_CATEGORIES = [
  { _id: 'cat-1', name: 'Electronics & Audio', slug: 'electronics-audio', icon: 'bi-headphones' },
  { _id: 'cat-2', name: 'Skincare & Wellness', slug: 'skincare-wellness', icon: 'bi-droplet-half' },
  { _id: 'cat-3', name: 'Mobile Accessories', slug: 'mobile-accessories', icon: 'bi-phone' }
];

const DEMO_PRODUCTS = [
  {
    _id: '6650a1b2c3d4e5f6a7b8c901',
    title: 'TechVanguard Pro ANC Wireless Headphones with Spatial Audio',
    description: 'Industry-leading Active Noise Cancellation with 40-hour battery life, 40mm beryllium drivers, and ultra-plush memory foam cushions.',
    price: 199.99,
    stock: 45,
    sku: 'TV-ANC-900',
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', isPrimary: true }],
    category: DEMO_CATEGORIES[0],
    seller: { name: 'Dr. Vikram Sethi', email: 'techvanguard@seller.com' },
    sellerProfile: { businessName: 'TechVanguard Electronics Ltd', verificationStatus: 'approved', credibilityScore: 92, isCredibilitySufficient: true },
    averageRating: 4.6,
    totalReviewCount: 3,
    status: 'active',
    sentimentSummary: { positiveCount: 2, neutralCount: 1, negativeCount: 0, averageCompound: 0.65 }
  },
  {
    _id: '6650a1b2c3d4e5f6a7b8c902',
    title: 'TechVanguard 65W GaN Fast Charger (3-Port USB-C & USB-A)',
    description: 'Compact Gallium Nitride (GaN) fast charger compatible with MacBook Pro, iPhone, and USB-PD laptops.',
    price: 39.99,
    stock: 120,
    sku: 'TV-GAN-065',
    images: [{ url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80', isPrimary: true }],
    category: DEMO_CATEGORIES[2],
    seller: { name: 'Dr. Vikram Sethi', email: 'techvanguard@seller.com' },
    sellerProfile: { businessName: 'TechVanguard Electronics Ltd', verificationStatus: 'approved', credibilityScore: 92, isCredibilitySufficient: true },
    averageRating: 4.8,
    totalReviewCount: 2,
    status: 'active',
    sentimentSummary: { positiveCount: 2, neutralCount: 0, negativeCount: 0, averageCompound: 0.82 }
  },
  {
    _id: '6650a1b2c3d4e5f6a7b8c903',
    title: 'PureGlow 15% Vitamin C + Hyaluronic Acid Brightening Serum',
    description: 'Potent antioxidant serum formulated with pure L-Ascorbic Acid, Ferulic Acid, and botanicals.',
    price: 24.99,
    stock: 80,
    sku: 'PG-VITC-015',
    images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80', isPrimary: true }],
    category: DEMO_CATEGORIES[1],
    seller: { name: 'Sunita Sharma', email: 'pureglow@seller.com' },
    sellerProfile: { businessName: 'PureGlow Skincare Organics', verificationStatus: 'approved', credibilityScore: 78, isCredibilitySufficient: true },
    averageRating: 4.0,
    totalReviewCount: 2,
    status: 'active',
    sentimentSummary: { positiveCount: 1, neutralCount: 0, negativeCount: 1, averageCompound: 0.20 }
  }
];

/**
 * @desc    Get all products with filtering, search, and pagination
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = async (req, res) => {
  try {
    // If DB is offline, return demo products gracefully
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        isDemoMode: true,
        count: DEMO_PRODUCTS.length,
        total: DEMO_PRODUCTS.length,
        totalPages: 1,
        currentPage: 1,
        products: DEMO_PRODUCTS
      });
    }

    const {
      search,
      category,
      seller,
      minPrice,
      maxPrice,
      minRating,
      sort = '-createdAt',
      page = 1,
      limit = 12
    } = req.query;

    const query = { status: 'active' };

    // Search by title or description text
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by Category
    if (category) {
      const catDoc = await Category.findOne({ slug: category });
      if (catDoc) {
        query.category = catDoc._id;
      } else if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      }
    }

    // Filter by Seller
    if (seller) {
      query.seller = seller;
    }

    // Filter by Price Range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Filter by Minimum Average Rating
    if (minRating) {
      query.averageRating = { $gte: Number(minRating) };
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 12;
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug')
        .populate('seller', 'name email')
        .populate('sellerProfile', 'businessName verificationStatus credibilityScore isCredibilitySufficient')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      products
    });
  } catch (error) {
    logger.error(`getProducts Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve products',
      error: error.message
    });
  }
};

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const demo = DEMO_PRODUCTS.find((p) => p._id === req.params.id) || DEMO_PRODUCTS[0];
      return res.status(200).json({ success: true, isDemoMode: true, product: demo });
    }

    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug description icon')
      .populate('seller', 'name email')
      .populate('sellerProfile', 'businessName verificationStatus credibilityScore scoreBreakdown isCredibilitySufficient totalReviewsCount');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    logger.error(`getProductById Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product details',
      error: error.message
    });
  }
};

/**
 * @desc    Create new product (Seller only)
 * @route   POST /api/products
 * @access  Private (Seller/Admin)
 */
const createProduct = async (req, res) => {
  try {
    const { title, description, category, price, stock, sku, images } = req.body;

    // Check SKU uniqueness
    const existingSku = await Product.findOne({ sku: sku.toUpperCase() });
    if (existingSku) {
      return res.status(400).json({
        success: false,
        message: `Product with SKU '${sku}' already exists.`
      });
    }

    // Find SellerProfile
    const sellerProfile = await SellerProfile.findOne({ user: req.user._id });

    const product = await Product.create({
      seller: req.user._id,
      sellerProfile: sellerProfile ? sellerProfile._id : null,
      category,
      title,
      description,
      price,
      stock,
      sku: sku.toUpperCase(),
      images: images && images.length ? images : [
        { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80', alt: title, isPrimary: true }
      ],
      status: 'active'
    });

    await logAuditEvent({
      actor: req.user._id,
      action: 'PRODUCT_CREATED',
      entityType: 'Product',
      entityId: product._id,
      metadata: { sku: product.sku, price: product.price },
      req
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    logger.error(`createProduct Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
};

/**
 * @desc    Update product (Seller only, must own product)
 * @route   PUT /api/products/:id
 * @access  Private (Seller/Admin)
 */
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Resource ownership enforcement: Only seller who created it or Admin can edit
    if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to edit products belonging to other merchants.'
      });
    }

    const { title, description, category, price, stock, images, status } = req.body;

    if (title) product.title = title;
    if (description) product.description = description;
    if (category) product.category = category;
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;
    if (images) product.images = images;
    if (status) product.status = status;

    await product.save();

    await logAuditEvent({
      actor: req.user._id,
      action: 'PRODUCT_UPDATED',
      entityType: 'Product',
      entityId: product._id,
      metadata: { updatedFields: Object.keys(req.body) },
      req
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    logger.error(`updateProduct Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
};

/**
 * @desc    Archive / delete product
 * @route   DELETE /api/products/:id
 * @access  Private (Seller/Admin)
 */
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this product.'
      });
    }

    // Soft delete / archive
    product.status = 'archived';
    await product.save();

    await logAuditEvent({
      actor: req.user._id,
      action: 'PRODUCT_ARCHIVED',
      entityType: 'Product',
      entityId: product._id,
      req
    });

    res.status(200).json({
      success: true,
      message: 'Product archived successfully'
    });
  } catch (error) {
    logger.error(`deleteProduct Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to archive product',
      error: error.message
    });
  }
};

/**
 * @desc    List all categories
 * @route   GET /api/categories
 * @access  Public
 */
const getCategories = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, isDemoMode: true, categories: DEMO_CATEGORIES });
    }

    const categories = await Category.find({ isActive: true }).sort('name');
    res.status(200).json({
      success: true,
      categories
    });
  } catch (error) {
    logger.error(`getCategories Error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve categories',
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories
};
