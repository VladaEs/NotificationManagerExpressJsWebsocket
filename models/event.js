const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'company',
    required: true
  },
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  read_at: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// индексы для производительности
eventSchema.index({ company: 1 });
eventSchema.index({ created_by: 1 });
eventSchema.index({ priority: 1 });

module.exports = mongoose.model('event', eventSchema);