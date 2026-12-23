const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Board = require('../models/Board');
const redisClient = require('../redisClient');

// GET all boards for a user
router.get('/', auth, async (req, res) => {
  const cacheKey = `user_boards:${req.user.id}`;
  try {
    // 1. Check Redis cache first (Cache HIT)
    if (redisClient.isReady) {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        return res.json(JSON.parse(cached)); // Skip MongoDB entirely!
      }
    }
    // 2. Cache MISS — fetch from MongoDB
    const boards = await Board.find({ owner: req.user.id }).sort({ createdAt: -1 });
    // 3. Save to Redis with a 1-hour TTL for next time
    if (redisClient.isReady) {
      await redisClient.setEx(cacheKey, 3600, JSON.stringify(boards));
    }
    res.json(boards);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// GET a single board by its ID
router.get('/:id', auth, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) {
      return res.status(404).json({ msg: 'Board not found' });
    }
    const isOwner = board.owner.toString() === req.user.id;
    const isCollaborator = board.collaborators.includes(req.user.id);
    const isCoBoard = board.collaborators && board.collaborators.length > 0;

    if (!isOwner && !isCollaborator) {
      if (isCoBoard) {
        // It's a Co-board (shareable). Add this user to collaborators!
        board.collaborators.push(req.user.id);
        await board.save();
      } else {
        // It's a private board. Block them.
        return res.status(401).json({ msg: 'Not authorized' });
      }
    }
    res.json(board);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// POST a new board
router.post('/', auth, async (req, res) => {
  try {
    const { boardName, boardData } = req.body;
    const newBoard = new Board({ boardName, boardData, owner: req.user.id });
    const board = await newBoard.save();
    // Invalidate the user's dashboard cache so the new board appears immediately
    if (redisClient.isReady) {
      await redisClient.del(`user_boards:${req.user.id}`);
    }
    res.json(board);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// PUT (update) an existing board
router.put('/:id', auth, async (req, res) => {
  try {
    const { boardName, boardData } = req.body;
    let board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ msg: 'Board not found' });
    
    const isOwner = board.owner.toString() === req.user.id;
    const isCollaborator = board.collaborators.includes(req.user.id);
    
    if (!isOwner && !isCollaborator) {
      return res.status(401).json({ msg: 'Not authorized' });
    }
    
    board = await Board.findByIdAndUpdate(
      req.params.id,
      { $set: { boardName, boardData, updatedAt: Date.now() } },
      { new: true }
    );
    // Invalidate the owner's dashboard cache so updated board data is fresh
    if (redisClient.isReady) {
      await redisClient.del(`user_boards:${board.owner.toString()}`);
    }
    res.json(board);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// DELETE a board
router.delete('/:id', auth, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) {
      return res.status(404).json({ msg: 'Board not found' });
    }
    if (board.owner.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }
    await Board.findByIdAndDelete(req.params.id);
    // Invalidate the user's dashboard cache so deleted board disappears immediately
    if (redisClient.isReady) {
      await redisClient.del(`user_boards:${req.user.id}`);
    }
    res.json({ msg: 'Board removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;