const express = require('express');
const Product = require('../models/Product');
const { protect, sellerOnly } = require('../middleware/auth');
const router = express.Router();

// Public: get all products
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query;
    const query = { isActive: true };

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.name = { $regex: escaped, $options: 'i' };
    }
    if (category && category !== 'All') query.category = category;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    if (sort === 'price_desc') sortObj = { price: -1 };
    if (sort === 'rating') sortObj = { ratings: -1 };
    if (sort === 'popular') sortObj = { sold: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query).populate('seller', 'name storeName avatar').sort(sortObj).skip(skip).limit(Number(limit));

    res.json({ products, total, pages: Math.ceil(total / Number(limit)), currentPage: Number(page) });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Public: get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('seller', 'name storeName avatar storeDescription');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Seller: get my products
router.get('/seller/my-products', protect, sellerOnly, async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Seller: create product
router.post('/', protect, sellerOnly, async (req, res) => {
  try {
    const { name, description, price, originalPrice, category, images, stock, tags } = req.body;
    const product = await Product.create({
      seller: req.user._id, name, description, price, originalPrice, category, images: images || [], stock, tags: tags || [],
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Seller: update product
router.put('/:id', protect, sellerOnly, async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, seller: req.user._id });
    if (!product) return res.status(404).json({ message: 'Product not found or unauthorized' });
    const { name, description, price, originalPrice, category, images, stock, tags, isActive } = req.body;
    Object.assign(product, { name, description, price, originalPrice, category, images, stock, tags, isActive });
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Seller: delete product
router.delete('/:id', protect, sellerOnly, async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, seller: req.user._id });
    if (!product) return res.status(404).json({ message: 'Product not found or unauthorized' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
