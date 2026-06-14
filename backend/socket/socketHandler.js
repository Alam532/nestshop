const onlineUsers = new Map();

const setupSocket = (io) => {
  io.on('connection', (socket) => {
    const userId = socket.handshake.query.userId;
    if (userId) {
      onlineUsers.set(userId, socket.id);
      io.emit('onlineUsers', Array.from(onlineUsers.keys()));
    }

    socket.on('joinChat', (chatId) => {
      socket.join(chatId);
    });

    socket.on('sendMessage', ({ chatId, message, receiverId }) => {
      socket.to(chatId).emit('newMessage', message);
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('notification', {
          type: 'new_message',
          title: 'New Message',
          message: `${message.sender?.name}: ${message.text?.slice(0, 60)}`,
        });
      }
    });

    socket.on('orderUpdate', ({ buyerId, notification }) => {
      const buyerSocketId = onlineUsers.get(buyerId);
      if (buyerSocketId) {
        io.to(buyerSocketId).emit('notification', notification);
      }
    });

    socket.on('disconnect', () => {
      onlineUsers.forEach((socketId, uid) => {
        if (socketId === socket.id) onlineUsers.delete(uid);
      });
      io.emit('onlineUsers', Array.from(onlineUsers.keys()));
    });
  });
};

module.exports = setupSocket;
