const jwt = require('jsonwebtoken');
const { User } = require('../models');

function extractToken(socket) {
    const authToken = socket.handshake.auth?.token;
    if (authToken && typeof authToken === 'string') {
        return authToken;
    }

    const authHeader = socket.handshake.headers?.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.split(' ')[1];
    }

    return null;
}

const socketAuthMiddleware = async (socket, next) => {
    try {
        const token = extractToken(socket);

        if (!token) {
            return next(new Error('Token is required'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findByPk(decoded.id, {
            attributes: ['id', 'name', 'email']
        });

        if (!user) {
            return next(new Error('User not found'));
        }

        socket.user = {
            id: user.id,
            name: user.name,
            email: user.email
        };
        socket.userId = user.id;

        return next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return next(new Error('Invalid or expired token'));
        }

        console.log('SOCKET AUTH ERROR:', error.message);
        return next(new Error('Authentication failed'));
    }
};

module.exports = socketAuthMiddleware;
