const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io = null;

function initSocket(server) {
    io = new Server(server, {
        cors: {
            origin: '*'
        }
    });

    io.use((socket, next) => {
        const token = socket.handshake.auth?.token;

        if (!token) {
            return next(new Error('Token is required'));
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.userId = decoded.id;
            return next();
        } catch (error) {
            return next(new Error('Invalid or expired token'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`Socket.IO connected: ${socket.id} (user ${socket.userId})`);

        socket.on('disconnect', (reason) => {
            console.log(`Socket.IO disconnected: ${socket.id} (user ${socket.userId}) - ${reason}`);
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
