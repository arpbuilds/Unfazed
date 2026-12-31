const initChatSocket = (io) => {
  // In-memory history per room (swap with a Message model later for persistence)
  const roomMessages = new Map();

  io.on("connection", (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    socket.on("join_room", ({ roomId }) => {
      if (!roomId) return;
      socket.join(roomId);
      const history = roomMessages.get(roomId) || [];
      socket.emit("room_history", history);
    });

    socket.on("send_message", ({ roomId, senderRole, senderName, text }) => {
      if (!roomId || !text || !text.trim()) return;

      const msg = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        roomId,
        senderRole: senderRole || "client",
        senderName: senderName || "User",
        text: text.trim(),
        sentAt: new Date().toISOString(),
      };

      const history = roomMessages.get(roomId) || [];
      history.push(msg);
      if (history.length > 100) history.shift();
      roomMessages.set(roomId, history);

      io.to(roomId).emit("receive_message", msg);
    });

    socket.on("typing", ({ roomId, senderName, isTyping }) => {
      if (!roomId) return;
      socket
        .to(roomId)
        .emit("user_typing", { senderName, isTyping: Boolean(isTyping) });
    });

    socket.on("disconnect", () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });
};

module.exports = { initChatSocket };
