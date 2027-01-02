const { Server } = require('socket.io');
const socketAuthMiddleware = require('../middleware/socketAuthMiddleware');

let io = null;

function initSocket(server) {
    io = new Server(server, {
        cors: {
            origin: '*'
        }
    });

    io.use(socketAuthMiddleware);

    io.on('connection', (socket) => {
        console.log(`Socket.IO connected: ${socket.user.name} (user ${socket.user.id}, socket ${socket.id})`);

        socket.on('disconnect', (reason) => {
            console.log(`Socket.IO disconnected: ${socket.user.name} (user ${socket.user.id}, socket ${socket.id}) - ${reason}`);
        });
    });

    return io;
}

function getIO() {
    if (!io) {
        throw new Error('Socket.IO is not initialized');
    }
    return io;
}

function broadcastMessage(payload) {
    if (!io) return;
    io.emit('newMessage', payload);
}

module.exports = {
    initSocket,
    getIO,
    broadcastMessage
};
