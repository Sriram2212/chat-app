class ConnectionManager {
    constructor(io) {
        this.io = io;
    }

    handleConnection(socket) {
        console.log(`[ConnectionManager] User Connected: ${socket.id}`);
    }

    handleDisconnect(socket) {
        console.log(`[ConnectionManager] User Disconnected: ${socket.id}`);
    }

    broadcastMessage(socket, event, data) {
        console.log(`[ConnectionManager] Broadcasting message to all connected users`);
        this.io.emit(event, data); 
    }
}

module.exports = ConnectionManager;