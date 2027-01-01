const { User, Message } = require('../models');
const { broadcastMessage } = require('../websocket');

const addMessage = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Message cannot be empty'
            });
        }

        const savedMessage = await Message.create({
            message: message.trim(),
            userId: req.user.id
        });

        const sender = await User.findByPk(req.user.id, {
            attributes: ['name']
        });

        const payload = {
            id: savedMessage.id,
            message: savedMessage.message,
            userId: savedMessage.userId,
            createdAt: savedMessage.createdAt,
            senderName: sender?.name || null
        };

        broadcastMessage({
            type: 'newMessage',
            data: payload
        });

        return res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            data: payload
        });
    } catch (error) {
        console.log('MESSAGE ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to store message',
            error: error.message
        });
    }
};

const getMessages = async (req, res) => {
    try {
        const messages = await Message.findAll({
            attributes: ['id', 'message', 'userId', 'createdAt'],
            include: [
                {
                    model: User,
                    attributes: ['id', 'name']
                }
            ],
            order: [['createdAt', 'ASC']]
        });

        const formattedMessages = messages.map((msg) => ({
            id: msg.id,
            message: msg.message,
            userId: msg.userId,
            createdAt: msg.createdAt,
            senderName: msg.userTable?.name || null
        }));

        return res.status(200).json({
            success: true,
            data: formattedMessages
        });
    } catch (error) {
        console.log('GET MESSAGES ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch messages',
            error: error.message
        });
    }
};

module.exports = {
    addMessage,
    getMessages
};
