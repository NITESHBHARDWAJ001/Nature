const mongoose = require('mongoose');

const directMessageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: true
  },
  imageURL: {
    type: String,
    default: ''
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Indexes for performance - compound index for conversation queries
directMessageSchema.index({ senderId: 1, receiverId: 1, timestamp: -1 });
directMessageSchema.index({ receiverId: 1, senderId: 1, timestamp: -1 });
directMessageSchema.index({ timestamp: -1 });

module.exports = mongoose.model('DirectMessage', directMessageSchema);
