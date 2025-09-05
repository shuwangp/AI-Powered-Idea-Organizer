const express = require('express');
const router = express.Router();
const Idea = require('../models/Idea');
const Comment = require('../models/Comment');

// CREATE new idea
router.post('/', async (req, res) => {
    const idea = new Idea({
        title: req.body.title,
        description: req.body.description,
        category: req.body.category,
        tags: req.body.tags,
        author: req.body.author
    });
    try {
        const newIdea = await idea.save();
        res.status(201).json(newIdea);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// READ all ideas พร้อมจำนวนคอมเมนต์
router.get('/', async (req, res) => {
    try {
        const ideas = await Idea.find()
            .populate('author', 'username firstName lastName avatar')
            .sort({ createdAt: -1 });

        // ดึงจำนวนคอมเมนต์แต่ละไอเดีย
        const results = await Promise.all(
            ideas.map(async (idea) => {
                const comments = await Comment.find({ idea: idea._id })
                    .populate('author', 'username firstName lastName avatar');
                return {
                    ...idea.toObject(),
                    comments,
                    totalComments: comments.length
                };
            })
        );

        res.json(results);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// READ single idea พร้อมคอมเมนต์
router.get('/:id', async (req, res) => {
    try {
        const idea = await Idea.findById(req.params.id)
            .populate('author', 'username firstName lastName avatar');
        if (!idea) return res.status(404).json({ message: 'Idea not found' });

        const comments = await Comment.find({ idea: idea._id })
            .populate('author', 'username firstName lastName avatar');

        res.json({ ...idea.toObject(), comments, totalComments: comments.length });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// UPDATE idea
router.put('/:id', async (req, res) => {
  try {
    const idea = await Idea.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!idea) {
      return res.status(404).json({ message: 'Idea not found' });
    }

    res.json(idea);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE idea (hard delete)
router.delete('/:id', async (req, res) => {
    try {
        const idea = await Idea.findByIdAndDelete(req.params.id);
        if (!idea) return res.status(404).json({ message: 'Idea not found' });
        res.json({ message: 'Idea deleted', idea });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
