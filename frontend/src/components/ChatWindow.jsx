import React, { useState, useEffect, useRef } from "react";
import SendMessageBox from "./SendMessageBox";

const DEFAULT_AVATAR =
  "https://static.vecteezy.com/system/resources/previews/008/442/086/original/illustration-of-human-icon-user-symbol-icon-modern-design-on-blank-background-free-vector.jpg";

function ChatWindow({ wa_id, chatName }) {
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  const loadMessages = () => {
    fetch(`http://localhost:5000/api/chats/${wa_id}/messages`)
      .then((res) => res.json())
      .then(setMessages)
      .catch(console.error);
  };

  useEffect(() => {
    loadMessages();
  }, [wa_id]);

  // Auto-scroll to the last message on update
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="flex flex-col flex-1">
      {/* 🔹 Chat Header / Navbar */}
      <div className="flex items-center p-3 bg-gray-200 border-b">
        <img
          src={DEFAULT_AVATAR}
          alt={chatName}
          className="w-10 h-10 rounded-full mr-3 object-cover"
        />
        <h2 className="text-lg font-semibold text-black">{chatName}</h2> {/* text-black added */}
      </div>

      {/* 🔹 Messages Area */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-2"
        style={{
          backgroundImage:
            "url('https://cdn.wallpapersafari.com/98/39/9My6KE.jpg')",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
        }}
      >
        {messages.map((msg) => {
          const isOutbound = msg.direction === "outbound";
          return (
            <div
              key={msg._id}
              className={`flex ${isOutbound ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[60%] p-3 rounded-lg shadow break-words ${
                  isOutbound ? "bg-green-200" : "bg-white"
                } text-black`}
              >
                <div>{msg.text}</div>
                <small className="text-xs text-black block mt-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  | {msg.status}
                </small>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* 🔹 Input Box */}
      <SendMessageBox
        wa_id={wa_id}
        name={chatName}
        onMessageSent={loadMessages}
      />
    </div>
  );
}

export default ChatWindow;
