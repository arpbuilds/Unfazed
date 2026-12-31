import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const ChatWindow = ({ roomId, senderRole, senderName, title = "Messages" }) => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typingUser, setTypingUser] = useState("");
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!roomId) return;

    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.emit("join_room", { roomId });

    socket.on("room_history", (history) => {
      setMessages(history || []);
    });

    socket.on("receive_message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("user_typing", ({ senderName: name, isTyping }) => {
      setTypingUser(isTyping ? name : "");
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  const handleInputChange = (e) => {
    setText(e.target.value);
    if (!socketRef.current) return;

    socketRef.current.emit("typing", {
      roomId,
      senderName,
      isTyping: true,
    });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit("typing", {
        roomId,
        senderName,
        isTyping: false,
      });
    }, 1000);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socketRef.current) return;

    socketRef.current.emit("send_message", {
      roomId,
      senderRole,
      senderName,
      text: text.trim(),
    });
    socketRef.current.emit("typing", {
      roomId,
      senderName,
      isTyping: false,
    });
    setText("");
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          Live
        </span>
      </div>

      <div className="p-4 space-y-3 h-72 overflow-y-auto bg-slate-50">
        {messages.length === 0 ? (
          <p className="text-xs text-slate-500 text-center mt-10">
            No messages yet. Say hello!
          </p>
        ) : (
          messages.map((m) => {
            const isMine = m.senderRole === senderRole;
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
              >
                <span className="text-[10px] text-slate-500 mb-0.5 px-1">
                  {m.senderName}
                </span>
                <div
                  className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${
                    isMine
                      ? "bg-slate-900 text-white rounded-br-sm"
                      : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            );
          })
        )}
        {typingUser && (
          <p className="text-[11px] italic text-slate-500">
            {typingUser} is typing...
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="p-3 border-t border-slate-200 flex gap-2 bg-white"
      >
        <input
          type="text"
          value={text}
          onChange={handleInputChange}
          placeholder="Type a message..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 cursor-pointer"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;