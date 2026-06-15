const express = require('express');
const Chat = require('../models/Chat');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Get all chats for current user
router.get('/', protect, async (req, res) => {
  try {
    const chats = await Chat.find({ participants: req.user._id })
      .populate('participants', 'name avatar role storeName')
      .populate('product', 'name images')
      .sort({ lastMessageAt: -1 });
    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Get or create chat between buyer and seller
router.post('/start', protect, async (req, res) => {
  try {
    const { otherUserId, productId } = req.body;
    let chat = await Chat.findOne({
      participants: { $all: [req.user._id, otherUserId] },
      product: productId || null,
    });

    if (!chat) {
      chat = await Chat.create({
        participants: [req.user._id, otherUserId],
        product: productId || null,
        messages: [],
      });
    }

    await chat.populate('participants', 'name avatar role storeName');
    await chat.populate('product', 'name images');
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Get chat messages
router.get('/:chatId', protect, async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.chatId, participants: req.user._id })
      .populate('participants', 'name avatar role storeName')
      .populate('product', 'name images')
      .populate('messages.sender', 'name avatar');

    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    // mark messages as read
    chat.messages.forEach(msg => {
      if (msg.sender._id.toString() !== req.user._id.toString()) msg.read = true;
    });
    await chat.save();

    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Send message
router.post('/:chatId/message', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }
    if (text.length > 500) return res.status(400).json({ message: 'Message too long' });
    const chat = await Chat.findOne({ _id: req.params.chatId, participants: req.user._id });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    chat.messages.push({ sender: req.user._id, text });
    chat.lastMessage = text;
    chat.lastMessageAt = new Date();
    await chat.save();

    const receiver = chat.participants.find(p => p.toString() !== req.user._id.toString());
    if (receiver) {
      await Notification.create({ user: receiver, type: 'new_message', title: 'New Message', message: `${req.user.name}: ${text.slice(0, 60)}`, link: `/chat/${chat._id}` });
    }

    const populated = await Chat.findById(chat._id).populate('messages.sender', 'name avatar');
    const lastMsg = populated.messages[populated.messages.length - 1];
    res.json(lastMsg);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
