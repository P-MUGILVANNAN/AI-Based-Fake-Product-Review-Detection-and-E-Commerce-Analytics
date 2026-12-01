require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const {
  User,
  SellerProfile,
  Category,
  Product,
  Order,
  Review,
  ReviewAnalysis,
  ReviewReport,
  ModerationAction,
  SellerDispute,
  ModelRegistry,
  AuditLog
} = require('../models');
const connectDB = require('../config/db');

async function seedDatabase() {
  console.log('--- ReviewShield AI: Seeding Database ---');

  const conn = await connectDB();
  if (!conn) {
    console.error('[Error] Could not establish MongoDB connection for seeding.');
    process.exit(1);
  }

  try {
    // 1. Clean existing seeded data
    console.log('[1/7] Cleaning existing collections...');
    await Promise.all([
      User.deleteMany({}),
      SellerProfile.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
      ReviewAnalysis.deleteMany({}),
      ReviewReport.deleteMany({}),
      ModerationAction.deleteMany({}),
      SellerDispute.deleteMany({}),
      ModelRegistry.deleteMany({}),
      AuditLog.deleteMany({})
    ]);

    // 2. Hash default passwords
    const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'AdminSecurePass2026!', 12);
    const sellerPasswordHash = await bcrypt.hash('SellerPass2026!', 12);
    const customerPasswordHash = await bcrypt.hash('CustomerPass2026!', 12);

    // 3. Create Admin Account
    console.log('[2/7] Seeding Admin Account...');
    const adminUser = await User.create({
      name: process.env.ADMIN_NAME || 'ReviewShield Chief Administrator',
      email: (process.env.ADMIN_EMAIL || 'admin@reviewshield.ai').toLowerCase(),
      passwordHash: adminPasswordHash,
      role: 'admin',
      status: 'active',
      isEmailVerified: true
    });

    // 4. Create Sellers and Profiles
    console.log('[3/7] Seeding Sellers and Profiles...');
    const seller1User = await User.create({
      name: 'Dr. Vikram Sethi',
      email: 'techvanguard@seller.com',
      passwordHash: sellerPasswordHash,
      role: 'seller',
      status: 'active',
      isEmailVerified: true
    });

    const seller1Profile = await SellerProfile.create({
      user: seller1User._id,
      businessName: 'TechVanguard Electronics Ltd',
      businessRegistrationNumber: 'REG-TV-2024-9981',
      description: 'Authorized retailer of high-performance audio and personal electronics.',
      contactPhone: '+91 98765 43210',
      businessAddress: {
        street: '42 Cyber City, DLF Phase 2',
        city: 'Gurugram',
        state: 'Haryana',
        country: 'India',
        zipCode: '122002'
      },
      verificationStatus: 'approved',
      verifiedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      verifiedBy: adminUser._id,
      credibilityScore: 92,
      isCredibilitySufficient: true,
      scoreBreakdown: {
        verifiedPurchaseCoverage: { weight: 0.25, value: 95, contribution: 23.75 },
        confirmedDeceptiveRate: { weight: 0.30, value: 98, contribution: 29.40 },
        customerSatisfaction: { weight: 0.20, value: 88, contribution: 17.60 },
        complaintResolution: { weight: 0.15, value: 85, contribution: 12.75 },
        accountAuthenticity: { weight: 0.10, value: 85, contribution: 8.50 }
      },
      scoringVersion: 'v1.0-bayesian',
      totalReviewsCount: 14,
      flaggedReviewsCount: 1,
      confirmedDeceptiveCount: 0
    });

    const seller2User = await User.create({
      name: 'Sunita Sharma',
      email: 'pureglow@seller.com',
      passwordHash: sellerPasswordHash,
      role: 'seller',
      status: 'active',
      isEmailVerified: true
    });

    const seller2Profile = await SellerProfile.create({
      user: seller2User._id,
      businessName: 'PureGlow Skincare Organics',
      businessRegistrationNumber: 'REG-PG-2023-4120',
      description: 'Dermatologist-tested, clean beauty skincare formulations.',
      contactPhone: '+91 98111 22334',
      businessAddress: {
        street: '15 Koramangala 4th Block',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        zipCode: '560034'
      },
      verificationStatus: 'approved',
      verifiedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      verifiedBy: adminUser._id,
      credibilityScore: 78,
      isCredibilitySufficient: true,
      scoreBreakdown: {
        verifiedPurchaseCoverage: { weight: 0.25, value: 80, contribution: 20.00 },
        confirmedDeceptiveRate: { weight: 0.30, value: 82, contribution: 24.60 },
        customerSatisfaction: { weight: 0.20, value: 75, contribution: 15.00 },
        complaintResolution: { weight: 0.15, value: 70, contribution: 10.50 },
        accountAuthenticity: { weight: 0.10, value: 80, contribution: 8.00 }
      },
      scoringVersion: 'v1.0-bayesian',
      totalReviewsCount: 8,
      flaggedReviewsCount: 2,
      confirmedDeceptiveCount: 1
    });

    const seller3User = await User.create({
      name: 'Rajesh Kulkarni',
      email: 'swiftgear@seller.com',
      passwordHash: sellerPasswordHash,
      role: 'seller',
      status: 'active',
      isEmailVerified: true
    });

    const seller3Profile = await SellerProfile.create({
      user: seller3User._id,
      businessName: 'SwiftGear Fast Logistics',
      description: 'Mobile phone accessories, cables, and car accessories.',
      verificationStatus: 'pending',
      credibilityScore: null, // Insufficient data
      isCredibilitySufficient: false,
      totalReviewsCount: 0
    });

    const seller4User = await User.create({
      name: 'Shady Ventures',
      email: 'shadydeal@seller.com',
      passwordHash: sellerPasswordHash,
      role: 'seller',
      status: 'suspended',
      isEmailVerified: false
    });

    const seller4Profile = await SellerProfile.create({
      user: seller4User._id,
      businessName: 'ShadyDeal Super Store',
      description: 'Wholesale clearance and generic herbal remedies.',
      verificationStatus: 'suspended',
      rejectionReason: 'Repeated synthetic review manipulation detected by AI moderation.',
      credibilityScore: 34,
      isCredibilitySufficient: true,
      scoreBreakdown: {
        verifiedPurchaseCoverage: { weight: 0.25, value: 20, contribution: 5.00 },
        confirmedDeceptiveRate: { weight: 0.30, value: 15, contribution: 4.50 },
        customerSatisfaction: { weight: 0.20, value: 60, contribution: 12.00 },
        complaintResolution: { weight: 0.15, value: 40, contribution: 6.00 },
        accountAuthenticity: { weight: 0.10, value: 65, contribution: 6.50 }
      },
      totalReviewsCount: 12,
      flaggedReviewsCount: 9,
      confirmedDeceptiveCount: 7
    });

    // 5. Create Categories
    console.log('[4/7] Seeding Categories...');
    const catElectronics = await Category.create({
      name: 'Electronics & Audio',
      slug: 'electronics-audio',
      description: 'Headphones, amplifiers, speakers, and smart hardware.',
      icon: 'bi-headphones'
    });

    const catSkincare = await Category.create({
      name: 'Skincare & Wellness',
      slug: 'skincare-wellness',
      description: 'Facial serums, cleansers, and organic dermatological care.',
      icon: 'bi-droplet-half'
    });

    const catAccessories = await Category.create({
      name: 'Mobile Accessories',
      slug: 'mobile-accessories',
      description: 'Chargers, docks, adapters, and smartphone peripherals.',
      icon: 'bi-phone'
    });

    // 6. Create Customers
    console.log('[5/7] Seeding Customers...');
    const custAarav = await User.create({
      name: 'Aarav Sharma',
      email: 'aarav@customer.com',
      passwordHash: customerPasswordHash,
      role: 'customer',
      status: 'active'
    });

    const custPriya = await User.create({
      name: 'Priya Patel',
      email: 'priya@customer.com',
      passwordHash: customerPasswordHash,
      role: 'customer',
      status: 'active'
    });

    const custAnanya = await User.create({
      name: 'Ananya Rao',
      email: 'ananya@customer.com',
      passwordHash: customerPasswordHash,
      role: 'customer',
      status: 'active'
    });

    const custVikram = await User.create({
      name: 'Vikram Malhotra',
      email: 'vikram@customer.com',
      passwordHash: customerPasswordHash,
      role: 'customer',
      status: 'active'
    });

    // 7. Create Products
    console.log('[6/7] Seeding Products...');
    const prodHeadphones = await Product.create({
      seller: seller1User._id,
      sellerProfile: seller1Profile._id,
      category: catElectronics._id,
      title: 'TechVanguard Pro ANC Wireless Headphones with Spatial Audio',
      description: 'Industry-leading Active Noise Cancellation with 40-hour battery life, 40mm beryllium drivers, multipoint Bluetooth 5.3, and ultra-plush memory foam cushions.',
      price: 199.99,
      stock: 45,
      sku: 'TV-ANC-900',
      images: [
        { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', alt: 'TechVanguard ANC Headphones', isPrimary: true }
      ],
      status: 'active',
      averageRating: 4.6,
      totalReviewCount: 3,
      sentimentSummary: {
        positiveCount: 2,
        neutralCount: 1,
        negativeCount: 0,
        averageCompound: 0.65
      }
    });

    const prodCharger = await Product.create({
      seller: seller1User._id,
      sellerProfile: seller1Profile._id,
      category: catAccessories._id,
      title: 'TechVanguard 65W GaN Fast Charger (3-Port USB-C & USB-A)',
      description: 'Compact Gallium Nitride (GaN) fast charger compatible with MacBook Pro, iPhone, Samsung Galaxy, and USB-PD laptops.',
      price: 39.99,
      stock: 120,
      sku: 'TV-GAN-065',
      images: [
        { url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80', alt: '65W GaN Charger', isPrimary: true }
      ],
      status: 'active',
      averageRating: 4.8,
      totalReviewCount: 2,
      sentimentSummary: {
        positiveCount: 2,
        neutralCount: 0,
        negativeCount: 0,
        averageCompound: 0.82
      }
    });

    const prodSerum = await Product.create({
      seller: seller2User._id,
      sellerProfile: seller2Profile._id,
      category: catSkincare._id,
      title: 'PureGlow 15% Vitamin C + Hyaluronic Acid Brightening Serum',
      description: 'Potent antioxidant serum formulated with pure L-Ascorbic Acid, Ferulic Acid, and botanicals to fade hyperpigmentation and boost skin barrier radiance.',
      price: 24.99,
      stock: 80,
      sku: 'PG-VITC-015',
      images: [
        { url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80', alt: 'Vitamin C Serum', isPrimary: true }
      ],
      status: 'active',
      averageRating: 4.0,
      totalReviewCount: 2,
      sentimentSummary: {
        positiveCount: 1,
        neutralCount: 0,
        negativeCount: 1,
        averageCompound: 0.20
      }
    });

    const prodShadyPill = await Product.create({
      seller: seller4User._id,
      sellerProfile: seller4Profile._id,
      category: catSkincare._id,
      title: 'Ultra Miracle Instant Fat Melting Detox Drops (100% Guaranteed)',
      description: 'Burn 10kg in 3 days without diet or exercise! Ancient secret Tibetan herbal drops scientifically proven to melt fat cells instantly.',
      price: 49.99,
      stock: 500,
      sku: 'SHADY-MELT-999',
      images: [
        { url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80', alt: 'Miracle Slimming Drops', isPrimary: true }
      ],
      status: 'archived',
      averageRating: 4.9,
      totalReviewCount: 2,
      sentimentSummary: {
        positiveCount: 2,
        neutralCount: 0,
        negativeCount: 0,
        averageCompound: 0.95
      }
    });

    // 8. Create Demo Orders for Verified Purchases
    console.log('[7/7] Seeding Demo Orders & Academic Review Datasets...');
    const order1 = await Order.create({
      orderNumber: 'ORD-DEMO-2026-001',
      customer: custAarav._id,
      items: [
        {
          product: prodHeadphones._id,
          seller: seller1User._id,
          title: prodHeadphones.title,
          price: prodHeadphones.price,
          quantity: 1
        }
      ],
      totalAmount: 199.99,
      status: 'delivered',
      isDemoOrder: true,
      paymentStatus: 'paid'
    });

    const order2 = await Order.create({
      orderNumber: 'ORD-DEMO-2026-002',
      customer: custPriya._id,
      items: [
        {
          product: prodHeadphones._id,
          seller: seller1User._id,
          title: prodHeadphones.title,
          price: prodHeadphones.price,
          quantity: 1
        }
      ],
      totalAmount: 199.99,
      status: 'delivered',
      isDemoOrder: true,
      paymentStatus: 'paid'
    });

    const order3 = await Order.create({
      orderNumber: 'ORD-DEMO-2026-003',
      customer: custAnanya._id,
      items: [
        {
          product: prodSerum._id,
          seller: seller2User._id,
          title: prodSerum.title,
          price: prodSerum.price,
          quantity: 1
        }
      ],
      totalAmount: 24.99,
      status: 'delivered',
      isDemoOrder: true,
      paymentStatus: 'paid'
    });

    // 9. Create Reviews with AI Analysis & Explainability Signals
    
    // Review 1: Verified Legitimate Positive Review
    const rev1 = await Review.create({
      product: prodHeadphones._id,
      customer: custAarav._id,
      seller: seller1User._id,
      order: order1._id,
      isVerifiedPurchase: true,
      rating: 5,
      title: 'Exceptional ANC and deep natural acoustic response',
      reviewText: 'I used these on a 9-hour transatlantic flight and the active noise cancellation easily muted engine roar. The memory foam pads did not create pressure points over glasses. Highly recommended for remote workers and travelers.',
      moderationStatus: 'published'
    });

    const rev1Analysis = await ReviewAnalysis.create({
      review: rev1._id,
      fakeProbability: 0.07,
      predictedLabel: 'legitimate',
      confidence: 0.93,
      modelVersion: 'fake-review-tfidf-lr-v1',
      threshold: 0.70,
      requiresHumanReview: false,
      signals: ['balanced experiential syntax', 'verified transaction context', 'normal punctuation frequency'],
      sentimentLabel: 'positive',
      sentimentScores: { compound: 0.78, positive: 0.82, neutral: 0.15, negative: 0.03 },
      topKeywords: [
        { term: 'noise cancellation', score: 0.45 },
        { term: 'transatlantic flight', score: 0.41 },
        { term: 'memory foam', score: 0.38 }
      ],
      analysisStatus: 'completed',
      analyzedAt: new Date()
    });

    rev1.analysis = rev1Analysis._id;
    await rev1.save();

    // Review 2: Verified Legitimate Neutral/Constructive Review
    const rev2 = await Review.create({
      product: prodHeadphones._id,
      customer: custPriya._id,
      seller: seller1User._id,
      order: order2._id,
      isVerifiedPurchase: true,
      rating: 4,
      title: 'Great hardware, though mobile companion app needs polish',
      reviewText: 'The build quality is very solid with aluminum hinges. Sound stage is wide and crisp. However, the smartphone EQ app occasionally fails to remember my custom preset upon reconnecting.',
      moderationStatus: 'published'
    });

    const rev2Analysis = await ReviewAnalysis.create({
      review: rev2._id,
      fakeProbability: 0.12,
      predictedLabel: 'legitimate',
      confidence: 0.88,
      modelVersion: 'fake-review-tfidf-lr-v1',
      threshold: 0.70,
      requiresHumanReview: false,
      signals: ['balanced pros and cons', 'specific technical detail'],
      sentimentLabel: 'positive',
      sentimentScores: { compound: 0.52, positive: 0.60, neutral: 0.30, negative: 0.10 },
      analysisStatus: 'completed',
      analyzedAt: new Date()
    });

    rev2.analysis = rev2Analysis._id;
    await rev2.save();

    // Review 3: Unverified Highly Suspicious Deceptive Review (Flagged, Under Review)
    const rev3 = await Review.create({
      product: prodHeadphones._id,
      customer: custAnanya._id,
      seller: seller1User._id,
      order: null,
      isVerifiedPurchase: false,
      rating: 5,
      title: 'BEST PRODUCT EVER IN LIFE BUY NOW AMAZING WOW WOW',
      reviewText: 'AMAZING AMAZING BEST HEADPHONES EVER PURCHASED!!! BUY IT NOW BEST QUALITY IN THE UNIVERSE CLICK AND BUY IMMEDIATELY DO NOT HESITATE 100/100 STARS WOW WOW PERFECT AMAZING!!!!',
      moderationStatus: 'under_review'
    });

    const rev3Analysis = await ReviewAnalysis.create({
      review: rev3._id,
      fakeProbability: 0.89,
      predictedLabel: 'suspicious',
      confidence: 0.89,
      modelVersion: 'fake-review-tfidf-lr-v1',
      threshold: 0.70,
      requiresHumanReview: true,
      signals: [
        'excessive promotional punctuation (!!!)',
        'extreme lexical repetition (amazing, wow, best)',
        'superlative exaggeration with zero specific product attributes',
        'unverified purchase with anomalous posting velocity'
      ],
      sentimentLabel: 'positive',
      sentimentScores: { compound: 0.96, positive: 0.95, neutral: 0.05, negative: 0.0 },
      analysisStatus: 'completed',
      analyzedAt: new Date()
    });

    rev3.analysis = rev3Analysis._id;
    await rev3.save();

    // Review 4: Confirmed Deceptive Review on ShadyDeal Product (Rejected by Human Admin)
    const rev4 = await Review.create({
      product: prodShadyPill._id,
      customer: custVikram._id,
      seller: seller4User._id,
      order: null,
      isVerifiedPurchase: false,
      rating: 5,
      title: 'Lost 15 kilograms in 48 hours holy miracle!',
      reviewText: 'This secret miracle drop completely cured my obesity overnight! I woke up 15kg thinner without any exercise or dieting. Best life saving product ever made in world history!',
      moderationStatus: 'rejected_deceptive'
    });

    const rev4Analysis = await ReviewAnalysis.create({
      review: rev4._id,
      fakeProbability: 0.96,
      predictedLabel: 'suspicious',
      confidence: 0.96,
      modelVersion: 'fake-review-tfidf-lr-v1',
      threshold: 0.70,
      requiresHumanReview: true,
      signals: [
        'medically implausible rapid health efficacy claim',
        'high deception lexical frequency signature',
        'unverified purchase',
        'seller account under active fraud investigation'
      ],
      sentimentLabel: 'positive',
      sentimentScores: { compound: 0.91, positive: 0.92, neutral: 0.08, negative: 0.0 },
      analysisStatus: 'completed',
      analyzedAt: new Date()
    });

    rev4.analysis = rev4Analysis._id;
    await rev4.save();

    // Log the Admin Moderation Action
    await ModerationAction.create({
      review: rev4._id,
      admin: adminUser._id,
      decision: 'rejected_deceptive',
      previousStatus: 'under_review',
      reason: 'Confirmed synthetic astroturfing: Medically impossible claim and coordinated promotional spam signature.',
      internalNotes: 'Cross-referenced with multiple identical bot submissions on this SKU.',
      aiSignalsAtModeration: rev4Analysis.signals,
      aiFakeProbability: rev4Analysis.fakeProbability
    });

    // 10. Seed Registered ML Baseline Model in ModelRegistry
    console.log('[Registry] Registering Baseline Model in ModelRegistry...');
    await ModelRegistry.create({
      modelName: 'ReviewShield TF-IDF Logistic Calibrated Classifier',
      version: 'fake-review-tfidf-lr-v1',
      taskType: 'fake_review_detection',
      algorithm: 'Sublinear TF-IDF + Calibrated Logistic Regression (L2 C=1.0)',
      evaluationMetrics: {
        accuracy: 0.8875,
        precision: 0.8920,
        recall: 0.8812,
        f1Score: 0.8865,
        rocAuc: 0.9410,
        prAuc: 0.9380,
        confusionMatrix: {
          trueNegatives: 710,
          falsePositives: 90,
          falseNegatives: 95,
          truePositives: 705
        }
      },
      datasetProvenance: {
        datasetName: 'Ott et al. Deceptive Opinion Spam Corpus (Gold-Standard)',
        source: 'Cornell University NLP Group (Ott, Choi, Cardie, Hancock)',
        license: 'Creative Commons Attribution 4.0 International (CC-BY 4.0)',
        sampleCount: 1600,
        stratificationNote: 'Stratified 80/20 train/test split; zero author/domain leakage'
      },
      threshold: 0.70,
      isActive: true,
      artifactPath: 'ml-service/models/fake_review_lr_v1.joblib',
      trainedAt: new Date(),
      deployedAt: new Date()
    });

    // 11. Initial Audit Log
    await AuditLog.create({
      actor: adminUser._id,
      actorEmail: adminUser.email,
      actorRole: adminUser.role,
      action: 'SYSTEM_SEEDED',
      entityType: 'System',
      metadata: {
        totalUsers: 6,
        totalSellers: 4,
        totalProducts: 4,
        totalReviews: 4,
        seedVersion: '1.0.0-demo'
      }
    });

    console.log('--- Database Seeding Complete ---');
    console.log('Demonstration Credentials:');
    console.log('  Admin:    admin@reviewshield.ai  / AdminSecurePass2026!');
    console.log('  Seller:   techvanguard@seller.com / SellerPass2026!');
    console.log('  Customer: aarav@customer.com     / CustomerPass2026!');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`[Seeding Error]: ${error.message}`, error);
    process.exit(1);
  }
}

seedDatabase();
