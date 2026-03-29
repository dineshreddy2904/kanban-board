const express = require('express');
const router = express.Router();
const Board = require('../models/Board');
const Task = require('../models/Task');

// Get the global board (or create one if it doesn't exist)
router.get('/', async (req, res) => {
  try {
    let board = await Board.findOne();
    if (!board) {
      board = new Board({
        name: 'My Workspace',
        columns: [
          { name: 'To Do', color: 'bg-sky-400' },
          { name: 'In Progress', color: 'bg-amber-400' },
          { name: 'Done', color: 'bg-emerald-400' }
        ]
      });
      await board.save();
    }
    res.json(board);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update the entire board state (used to reorder columns)
router.patch('/', async (req, res) => {
  try {
    let board = await Board.findOne();
    if (req.body.columns) {
      board.columns = req.body.columns;
    }
    await board.save();
    res.json(board);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Add a new column
router.post('/columns', async (req, res) => {
  try {
    let board = await Board.findOne();
    board.columns.push({
      name: req.body.name || 'New Column',
      color: req.body.color || 'bg-slate-500'
    });
    await board.save();
    res.status(201).json(board);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Rename a specific column
router.patch('/columns/:colId', async (req, res) => {
  try {
    let board = await Board.findOne();
    const col = board.columns.id(req.params.colId);
    if (!col) return res.status(404).json({ message: 'Column not found' });
    
    if (req.body.name) col.name = req.body.name;
    if (req.body.color) col.color = req.body.color;
    
    await board.save();
    res.json(board);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a column (and optionally all tasks inside it)
router.delete('/columns/:colId', async (req, res) => {
  try {
    let board = await Board.findOne();
    board.columns.pull({ _id: req.params.colId });
    await board.save();
    
    // forcefully delete all tasks mapped to this column to avoid orphaned tasks
    await Task.deleteMany({ columnId: req.params.colId });
    
    res.json({ message: 'Column and subsequent tasks deleted', board });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
