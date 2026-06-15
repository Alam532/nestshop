const express = require('express');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const { protect, buyerOnly } = require('../middleware/auth');
const router = express.Router();

// Get reviews for a product
router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('buyer', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Buyer: add review
router.post('/', protect, buyerOnly, async (req, res) => {
  try {
    const { productId, orderId, rating, comment } = req.body;

    const order = await Order.findOne({ _id: orderId, buyer: req.user._id, status: 'delivered' });
    if (!order) return res.status(403).json({ message: 'You can only review delivered orders' });

    const existing = await Review.findOne({ product: productId, buyer: req.user._id });
    if (existing) return res.status(400).json({ message: 'You already reviewed this product' });

    const review = await Review.create({ product: productId, buyer: req.user._id, order: orderId, rating, comment });

    // update product rating
    const reviews = await Review.find({ product: productId });
    const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    await Product.findByIdAndUpdate(productId, { ratings: avgRating, numReviews: reviews.length });

    const product = await Product.findById(productId);
    if (product) {
      await Notification.create({ user: product.seller, type: 'new_review', title: 'New Review!', message: `${req.user.name} left a ${rating}-star review on ${product.name}.`, link: `/products/${productId}` });
    }

    const populated = await review.populate('buyer', 'name avatar');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
