function registerChatHandlers(io, socket) {
    console.log(`Socket.IO connected: ${socket.user.name} (user ${socket.user.id}, socket ${socket.id})`);

    socket.on('disconnect', (reason) => {
        console.log(`Socket.IO disconnected: ${socket.user.name} (user ${socket.user.id}, socket ${socket.id}) - ${reason}`);
    });
}

module.exports = registerChatHandlers;
