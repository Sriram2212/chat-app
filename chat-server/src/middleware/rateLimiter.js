// Rate limiter for Socket.IO connections
class RateLimiter {
    constructor() {
        this.userLimits = new Map(); // Store rate limit data per user
    }

    // Check if user has exceeded rate limit
    checkLimit(socketId, action = 'message', limit = 5, windowMs = 1000) {
        const now = Date.now();
        const key = `${socketId}:${action}`;

        if (!this.userLimits.has(key)) {
            this.userLimits.set(key, { count: 1, resetTime: now + windowMs });
            return true; // Allow
        }

        const userData = this.userLimits.get(key);

        // Reset window if expired
        if (now > userData.resetTime) {
            userData.count = 1;
            userData.resetTime = now + windowMs;
            return true; // Allow
        }

        // Check if limit exceeded
        if (userData.count < limit) {
            userData.count++;
            return true; // Allow
        }

        return false; // Deny - limit exceeded
    }

    // Reset a user's limits
    reset(socketId) {
        for (let key of this.userLimits.keys()) {
            if (key.startsWith(socketId)) {
                this.userLimits.delete(key);
            }
        }
    }

    // Get current rate limit status
    getStatus(socketId, action = 'message') {
        const key = `${socketId}:${action}`;
        return this.userLimits.get(key) || { count: 0, resetTime: 0 };
    }
}

module.exports = RateLimiter;
