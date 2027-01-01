const { Message } = require('../models');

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

        return res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            data: {
                id: savedMessage.id,
                message: savedMessage.message,
                userId: savedMessage.userId,
                createdAt: savedMessage.createdAt
            }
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

module.exports = {
    addMessage
};
