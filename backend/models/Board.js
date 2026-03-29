const mongoose = require('mongoose');

const ColumnSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    default: 'bg-slate-700',
  }
});

const BoardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    default: 'Global Kanban Board'
  },
  columns: [ColumnSchema]
}, { timestamps: true });

module.exports = mongoose.model('Board', BoardSchema);
