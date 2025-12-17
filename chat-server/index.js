// chat-server/index.js (Composition Root)

const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

// OOP Imports
const connectDB = require('./src/config/db');
const MessageRepository = require('./src/repositories/MessageRepository');
const ConnectionManager = require('./src/managers/ConnectionManager');
const ChatService = require('./src/services/ChatService');
const RateLimiter = require('./src/middleware/rateLimiter');

const PORT = 3001;
const CLIENT_URL = "http://localhost:3000"; // Default React port

// Initialize server
const initServer = async () => {
    // --- 1. Connect to Database ---
    await connectDB(); // Establishes connection to MongoDB Compass

    // --- 2. Setup Server ---
    const app = express();
    app.use(cors({ origin: CLIENT_URL }));
    const server = http.createServer(app);

    const io = new Server(server, {
        cors: {
            origin: CLIENT_URL,
            methods: ["GET", "POST"]
        }
    });

    // --- 3. Instantiate OOP Components (Dependency Injection) ---
    const messageRepository = new MessageRepository();
    const connectionManager = new ConnectionManager(io);
    const chatService = new ChatService(messageRepository, connectionManager);
    const rateLimiter = new RateLimiter(); // Initialize rate limiter

    // --- 4. Handle Socket Connections and Events ---
    io.on('connection', (socket) => {
        // A. Connection Management
        connectionManager.handleConnection(socket); 

        // B. Initial Data Load (Fetching History from MongoDB)
        messageRepository.getHistory().then(history => {
            console.log(`[ChatService] Sending ${history.length} messages from history to ${socket.id}`);
            socket.emit('message_history', history); // Send history only to the connecting user
        });

        // C. Message Handling with Rate Limiting
        socket.on('send_message', async (data, callback) => {
            // Apply rate limiting: Max 5 messages per second per user
            if (!rateLimiter.checkLimit(socket.id, 'message', 5, 1000)) {
                console.log(`[RateLimiter] User ${socket.id} exceeded message limit`);
                if (typeof callback === 'function') {
                    callback({ 
                        success: false, 
                        status: 'Too many messages. Please wait before sending another.',
                        error: 'RATE_LIMIT_EXCEEDED'
                    });
                }
                return;
            }

            console.log(`[ChatService] Message received from ${data.author}: "${data.message}"`);
            
            // Delegate to the service to save and broadcast
            await chatService.processMessage(socket, data);
            
            // Send acknowledgment back to sender
            if (typeof callback === 'function') {
                callback({ success: true, status: 'Message delivered to all users' });
            }
        });

        // D. Disconnect Management
        socket.on('disconnect', () => {
            rateLimiter.reset(socket.id); // Clean up rate limit data
            connectionManager.handleDisconnect(socket);
        });
    });

    // --- 5. Start Server ---
    server.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

initServer().catch(err => {
    console.error('Failed to initialize server:', err);
    process.exit(1);
});