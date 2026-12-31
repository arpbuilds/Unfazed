import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const ChatWindow = ({
  roomId,
  senderRole,
  senderName,
  title = "Messages",
  subtitle,
  heightClass = "h-80",
  className = "",
}) => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typingUser, setTypingUser] = useState("");
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!roomId) return;

    setMessages([]);
    setTypingUser("");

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
      clearTimeout(typingTimeoutRef.current);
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
    <div
      className={`rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] overflow-hidden flex flex-col ${className}`}
    >
      <div className="px-5 py-3.5 border-b border-[#E5E7E2] flex items-center justify-between gap-3 bg-white">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[#1E2421] truncate">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-[#5C6660] truncate mt-0.5">{subtitle}</p>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#176044] bg-[#E6F4EE] px-2.5 py-1 rounded-full shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#176044]" />
          Live
        </span>
      </div>

      <div
        className={`p-4 sm:p-5 space-y-3 overflow-y-auto bg-[#F7F7F4]/70 unfazed-scroll flex-1 ${heightClass}`}
      >
        {messages.length === 0 ? (
          <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-center px-4">
            <div className="w-10 h-10 rounded-full bg-[#EBF1EE] text-[#1E3A34] flex items-center justify-center mb-2.5">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-[#1E2421]">
              No messages yet
            </p>
            <p className="text-xs text-[#5C6660] mt-0.5">
              Start a calm, secure conversation below.
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const isMine = m.senderRole === senderRole;
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
              >
                <span className="text-[11px] text-[#5C6660] mb-1 px-1">
                  {m.senderName}
                </span>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed break-words ${
                    isMine
                      ? "bg-[#1E3A34] text-white rounded-br-sm"
                      : "bg-white text-[#1E2421] border border-[#E5E7E2] rounded-bl-sm shadow-[0_1px_2px_rgba(30,36,33,0.03)]"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            );
          })
        )}
        {typingUser && (
          <p className="text-xs italic text-[#5C6660] px-1">
            {typingUser} is typing...
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="p-3.5 border-t border-[#E5E7E2] flex gap-2 bg-white"
      >
        <input
          type="text"
          value={text}
          onChange={handleInputChange}
          placeholder="Type a message..."
          className="flex-1 rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] placeholder:text-[#5C6660]/70 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
        />
        <button
          type="submit"
          className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer shrink-0"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
