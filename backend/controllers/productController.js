const Product = require('../models/Product');
const { cacheDel } = require('../config/redis');

// Create product
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, images, category, stock, tags, shippingInfo } = req.body;

    const product = new Product({
      sellerId: req.userId,
      name,
      description,
      price,
      images,
      category,
      stock,
      tags,
      shippingInfo
    });

    await product.save();

    // Invalidate social feed cache
    await cacheDel('feed:social');

    res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all products (marketplace)
exports.getAllProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search } = req.query;
    let query = { isAvailable: true };

    if (category) {
      query.category = category;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const products = await Product.find(query)
      .populate('sellerId', 'name profilePhotoURL')
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get product by ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('sellerId', 'name profilePhotoURL bio')
      .populate('reviews.userId', 'name profilePhotoURL');

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get products by seller
exports.getProductsBySeller = async (req, res) => {
  try {
    const products = await Product.find({ sellerId: req.params.sellerId })
      .populate('sellerId', 'name profilePhotoURL')
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if user is the seller
    if (product.sellerId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to update this product' });
    }

    const { name, description, price, images, category, stock, isAvailable, tags, shippingInfo } = req.body;

    if (name) product.name = name;
    if (description) product.description = description;
    if (price !== undefined) product.price = price;
    if (images) product.images = images;
    if (category) product.category = category;
    if (stock !== undefined) product.stock = stock;
    if (isAvailable !== undefined) product.isAvailable = isAvailable;
    if (tags) product.tags = tags;
    if (shippingInfo) product.shippingInfo = shippingInfo;

    await product.save();

    // Invalidate social feed cache
    await cacheDel('feed:social');

    res.json({
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if user is the seller or admin
    if (product.sellerId.toString() !== req.userId.toString() && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this product' });
    }

    await Product.findByIdAndDelete(req.params.id);

    // Invalidate social feed cache
    await cacheDel('feed:social');

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add review
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if user already reviewed
    const existingReview = product.reviews.find(
      review => review.userId.toString() === req.userId.toString()
    );

    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }

    product.reviews.push({
      userId: req.userId,
      rating,
      comment
    });

    // Calculate average rating
    const totalRating = product.reviews.reduce((sum, review) => sum + review.rating, 0);
    product.rating = totalRating / product.reviews.length;

    await product.save();

    res.json({
      message: 'Review added successfully',
      product
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
