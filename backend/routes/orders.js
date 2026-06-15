const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { protect, buyerOnly, sellerOnly } = require('../middleware/auth');
const router = express.Router();

const createNotification = async (userId, type, title, message, link = '') => {
  try {
    await Notification.create({ user: userId, type, title, message, link });
  } catch {}
};

// Buyer: place order
router.post('/', protect, buyerOnly, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ message: 'No order items' });

    let totalPrice = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: `Product not found: ${item.product}` });
      if (product.stock < item.quantity) return res.status(400).json({ message: `Insufficient stock for ${product.name}` });

      product.stock -= item.quantity;
      product.sold += item.quantity;
      await product.save();

      totalPrice += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        seller: product.seller,
        name: product.name,
        image: product.images[0] || '',
        price: product.price,
        quantity: item.quantity,
      });
    }

    const order = await Order.create({
      buyer: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      totalPrice,
      trackingHistory: [{ status: 'pending', message: 'Order placed successfully' }],
    });

    // notify buyer
    await createNotification(req.user._id, 'order_placed', 'Order Placed!', `Your order #${order._id.toString().slice(-6)} has been placed.`, `/orders/${order._id}`);

    // notify each seller
    const sellerIds = [...new Set(orderItems.map(i => i.seller.toString()))];
    for (const sellerId of sellerIds) {
      await createNotification(sellerId, 'order_placed', 'New Order!', `You have a new order from ${req.user.name}.`, `/seller/orders`);
    }

    const populated = await order.populate('items.product', 'name images');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Buyer: get my orders
router.get('/my-orders', protect, buyerOnly, async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id }).sort({ createdAt: -1 }).populate('items.product', 'name images price');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Buyer: get single order
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('buyer', 'name email phone')
      .populate('items.product', 'name images price')
      .populate('items.seller', 'name storeName');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    const isBuyer = order.buyer._id.toString() === req.user._id.toString();
    const isSeller = order.items.some(i => i.seller._id.toString() === req.user._id.toString());
    if (!isBuyer && !isSeller) return res.status(403).json({ message: 'Access denied' });

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Seller: get orders for my products
router.get('/seller/orders', protect, sellerOnly, async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user._id })
      .sort({ createdAt: -1 })
      .populate('buyer', 'name email phone')
      .populate('items.product', 'name images price');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Seller: update order status
router.put('/:id/status', protect, sellerOnly, async (req, res) => {
  try {
    const { status, message } = req.body;
    const order = await Order.findOne({ _id: req.params.id, 'items.seller': req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.status = status;
    order.trackingHistory.push({ status, message: message || `Order ${status}` });
    if (status === 'delivered') { order.isDelivered = true; order.deliveredAt = new Date(); }

    await order.save();

    const notifType = status === 'confirmed' ? 'order_confirmed' : status === 'shipped' ? 'order_shipped' : status === 'delivered' ? 'order_delivered' : 'order_cancelled';
    await createNotification(order.buyer, notifType, `Order ${status.charAt(0).toUpperCase() + status.slice(1)}`, `Your order #${order._id.toString().slice(-6)} has been ${status}.`, `/orders/${order._id}`);

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
