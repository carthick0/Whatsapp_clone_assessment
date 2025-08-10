import React from "react";

const DEFAULT_AVATAR =
  "https://static.vecteezy.com/system/resources/previews/008/442/086/original/illustration-of-human-icon-user-symbol-icon-modern-design-on-blank-background-free-vector.jpg";

function ChatList({ chats, onSelectChat }) {
  return (
    <div className="w-1/3 border-r flex flex-col">
      {/* Dummy Navbar / Header for spacing */}
      <div className="h-16 flex items-center px-4 border-b bg-gray-200 font-semibold text-lg text-black">
        Chats
      </div>

      {/* Chat items container */}
      <div className="flex-1 overflow-y-auto">
        {chats.map((chat) => {
          let previewText = chat.lastMessageText || "";
          if (chat.lastMessageDirection === "outbound") {
            previewText = `You: ${previewText}`;
          }
          return (
            <div
              key={chat.chat_wa_id}
              className="cursor-pointer p-4 hover:bg-gray-100 border-b flex items-center space-x-3"
              onClick={() => onSelectChat(chat.chat_wa_id, chat.name)}
            >
              {/* User Icon */}
              <img
                src={DEFAULT_AVATAR}
                alt={chat.name}
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              />
              {/* Chat details */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <span className="font-semibold truncate">{chat.name}</span>
                  <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                    {chat.lastMessageTime
                      ? new Date(chat.lastMessageTime).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </span>
                </div>
                <div className="text-sm text-gray-600 truncate">{previewText}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ChatList;
