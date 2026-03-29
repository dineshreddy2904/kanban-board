const mongoose = require('mongoose');

const LabelSchema = new mongoose.Schema({
  text: String,
  color: String
}, { _id: false });

const SubtaskSchema = new mongoose.Schema({
  title: String,
  isCompleted: {
    type: Boolean,
    default: false
  }
});

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  columnId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Board.columns',
    required: true
  },
  dueDate: {
    type: Date,
    default: null
  },
  labels: {
    type: [LabelSchema],
    default: []
  },
  subtasks: {
    type: [SubtaskSchema],
    default: []
  },
  assignees: {
    type: [String],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Task', TaskSchema);
