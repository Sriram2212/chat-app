class ChatService {
    constructor(repository, connectionManager) {
        this.repository = repository;
        this.connectionManager = connectionManager;
    }

    async processMessage(socket, data) {
        if (!data.message || data.message.trim().length === 0) {
            console.error('[ChatService] Received empty message.');
            return;
        }
        const saved = await this.repository.save(data);

        if (saved) {
            this.connectionManager.broadcastMessage(socket, 'receive_message', data);
            console.log(`[ChatService] Message processed, saved, and broadcasted.`);
        }
    }
}

module.exports = ChatService;