const { Server } = require('socket.io');
const socketAuthMiddleware = require('./middleware');
const registerChatHandlers = require('./handlers/chat');
const registerPersonalChatHandlers = require('./handlers/personalChat');

let io = null;

function initSocket(server) {
    io = new Server(server, {
        cors: {
            origin: '*'
        }
    });

    io.use(socketAuthMiddleware);

    io.on('connection', (socket) => {
        registerChatHandlers(io, socket);
        registerPersonalChatHandlers(io, socket);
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
