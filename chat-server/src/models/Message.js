const mongoose = require('mongoose');

const MessageSchema = mongoose.Schema({
    author: {
        type: String,
        required: true,
        index: true // Index for fast filtering by author
    },
    message: {
        type: String,
        required: true,
    },
    time: {
        type: String, 
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
        index: true // Index for fast sorting by date
    }
});

// Composite index for efficient sorting and filtering
MessageSchema.index({ author: 1, createdAt: -1 });

// TTL Index (optional): Auto-delete messages after 30 days
MessageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

const Message = mongoose.model('Message', MessageSchema);
module.exports = Message;