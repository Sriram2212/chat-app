const Message = require('../models/Message');

class MessageRepository {
    async save(messageData) {
        try {
            const message = new Message(messageData);
            await message.save();
            console.log('[Repository] Message saved successfully');
            return true;
        } catch (error) {
            console.error('[Repository ERROR] Failed to save message:', error.message);
            return false;
        }
    }

    // Optimized query with pagination
    async getHistory(limit = 50, skip = 0) {
        try {
            // Uses indexes on createdAt for efficient sorting
            const history = await Message.find()
                .sort({ createdAt: -1 }) 
                .skip(skip)
                .limit(limit)
                .lean(); // Use lean() for read-only queries (faster)

            console.log(`[Repository] Fetched ${history.length} messages (limit: ${limit}, skip: ${skip})`);
            return history.reverse(); 
        } catch (error) {
            console.error('[Repository ERROR] Failed to fetch history:', error.message);
            return [];
        }
    }

    // Get messages by author (uses author index)
    async getMessagesByAuthor(author, limit = 20) {
        try {
            const messages = await Message.find({ author })
                .sort({ createdAt: -1 })
                .limit(limit)
                .lean();
            
            console.log(`[Repository] Fetched ${messages.length} messages from author: ${author}`);
            return messages;
        } catch (error) {
            console.error('[Repository ERROR] Failed to fetch messages by author:', error.message);
            return [];
        }
    }

    // Get total message count (useful for pagination)
    async getMessageCount() {
        try {
            const count = await Message.countDocuments();
            console.log(`[Repository] Total messages in database: ${count}`);
            return count;
        } catch (error) {
            console.error('[Repository ERROR] Failed to count messages:', error.message);
            return 0;
        }
    }

    // Delete messages older than X days (for maintenance)
    async deleteOldMessages(daysOld = 30) {
        try {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - daysOld);

            const result = await Message.deleteMany({ createdAt: { $lt: cutoffDate } });
            console.log(`[Repository] Deleted ${result.deletedCount} messages older than ${daysOld} days`);
            return result.deletedCount;
        } catch (error) {
            console.error('[Repository ERROR] Failed to delete old messages:', error.message);
            return 0;
        }
    }
}

module.exports = MessageRepository;