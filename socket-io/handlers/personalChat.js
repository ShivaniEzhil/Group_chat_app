const { User } = require('../../models');

function getPersonalRoomId(userId1, userId2) {
    const [first, second] = [Number(userId1), Number(userId2)].sort((a, b) => a - b);
    return `personal_${first}_${second}`;
}

function parseTargetUserId(rawId) {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function registerPersonalChatHandlers(io, socket) {
    socket.on('join_room', async (data) => {
        try {
            const rawEmail = typeof data?.targetEmail === 'string'
                ? data.targetEmail.trim().toLowerCase()
                : '';
            const targetId = parseTargetUserId(data?.targetUserId);

            if (!rawEmail && !targetId) {
                socket.emit('personal_error', { message: 'Valid email or targetUserId is required' });
                return;
            }

            const targetUser = rawEmail
                ? await User.findOne({
                      where: { email: rawEmail },
                      attributes: ['id', 'name', 'email']
                  })
                : await User.findByPk(targetId, {
                      attributes: ['id', 'name', 'email']
                  });

            if (!targetUser) {
                socket.emit('personal_error', { message: 'Target user not found' });
                return;
            }

            if (targetUser.id === socket.user.id) {
                socket.emit('personal_error', { message: 'You cannot start a personal chat with yourself' });
                return;
            }

            const roomId = getPersonalRoomId(socket.user.id, targetUser.id);
            socket.join(roomId);

            console.log(`${socket.user.name} (user ${socket.user.id}) joined room ${roomId}`);

            socket.emit('room_joined', {
                roomId,
                targetUserId: targetUser.id,
                targetUserName: targetUser.name,
                targetUserEmail: targetUser.email
            });
        } catch (error) {
            console.log('JOIN ROOM ERROR:', error.message);
            socket.emit('personal_error', { message: 'Failed to join personal room' });
        }
    });

    socket.on('leave_room', (data) => {
        const roomId = typeof data?.roomId === 'string' ? data.roomId.trim() : '';

        if (!roomId || !roomId.startsWith('personal_')) {
            return;
        }

        if (socket.rooms.has(roomId)) {
            socket.leave(roomId);
            console.log(`${socket.user.name} (user ${socket.user.id}) left room ${roomId}`);
        }
    });

    socket.on('new_message', async (data) => {
        try {
            const targetId = parseTargetUserId(data?.targetUserId);
            const text = typeof data?.message === 'string' ? data.message.trim() : '';

            if (!targetId) {
                socket.emit('personal_error', { message: 'Valid targetUserId is required' });
                return;
            }

            if (targetId === socket.user.id) {
                socket.emit('personal_error', { message: 'You cannot send a personal message to yourself' });
                return;
            }

            if (!text) {
                socket.emit('personal_error', { message: 'Message cannot be empty' });
                return;
            }

            const targetUser = await User.findByPk(targetId, {
                attributes: ['id']
            });

            if (!targetUser) {
                socket.emit('personal_error', { message: 'Target user not found' });
                return;
            }

            const roomId = getPersonalRoomId(socket.user.id, targetId);
            if (!socket.rooms.has(roomId)) {
                socket.join(roomId);
            }

            const payload = {
                roomId,
                message: text,
                userId: socket.user.id,
                senderName: socket.user.name,
                targetUserId: targetId,
                createdAt: new Date().toISOString()
            };

            io.to(roomId).emit('new_message', payload);
        } catch (error) {
            console.log('PERSONAL MESSAGE ERROR:', error.message);
            socket.emit('personal_error', { message: 'Failed to send personal message' });
        }
    });
}

module.exports = registerPersonalChatHandlers;
