const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname))
  }
});
const upload = multer({ storage });

// Get feed
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().populate('author', 'name avatar').sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// Create post (with optional image)
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'Content required' });
    const post = new Post({ author: req.user.id, content, image: req.file ? '/uploads/' + req.file.filename : undefined });
    await post.save();
    const saved = await Post.findById(post._id).populate('author', 'name avatar');
    res.status(201).json(saved);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// Like/unlike
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Not found' });
    const idx = post.likes.indexOf(req.user.id);
    if (idx === -1) post.likes.push(req.user.id);
    else post.likes.splice(idx,1);
    await post.save();
    res.json({ likesCount: post.likes.length });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// Delete post
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Not found' });
    if (post.author.toString() !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });
    await post.remove();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
