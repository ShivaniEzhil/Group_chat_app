const User = require('./user');
const Message = require('./message');

User.hasMany(Message, {
    foreignKey: 'userId',
    onDelete: 'CASCADE'
});

Message.belongsTo(User, {
    foreignKey: 'userId'
});

module.exports = {
    User,
    Message
};
