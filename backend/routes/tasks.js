const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// GET all tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST a new task
router.post('/', async (req, res) => {
  const task = new Task({
    title: req.body.title,
    description: req.body.description,
    columnId: req.body.columnId,
    dueDate: req.body.dueDate || null,
    labels: req.body.labels || [],
    subtasks: req.body.subtasks || [],
    assignees: req.body.assignees || []
  });

  try {
    const newTask = await task.save();
    res.status(201).json(newTask);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH update task
router.patch('/:id', async (req, res) => {
  try {
    // Only allow specific fields to update (columnId, title, description, dueDate, labels, subtasks, assignees)
    const updateData = {};
    if (req.body.columnId !== undefined) updateData.columnId = req.body.columnId;
    if (req.body.title !== undefined) updateData.title = req.body.title;
    if (req.body.description !== undefined) updateData.description = req.body.description;
    if (req.body.dueDate !== undefined) updateData.dueDate = req.body.dueDate;
    if (req.body.labels !== undefined) updateData.labels = req.body.labels;
    if (req.body.subtasks !== undefined) updateData.subtasks = req.body.subtasks;
    if (req.body.assignees !== undefined) updateData.assignees = req.body.assignees;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    if (!task) return res.status(404).json({ message: 'Task not found' });
    
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
