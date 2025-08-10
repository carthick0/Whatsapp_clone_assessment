import React, { useState, useEffect } from "react";
import ChatList from "./components/ChatList";
import ChatWindow from "./components/ChatWindow";

function App() {
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [selectedChatName, setSelectedChatName] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/chats")
      .then((res) => res.json())
      .then((data) => setChats(data))
      .catch((err) => console.error("Error fetching chats:", err));
  }, []);

  const handleSelectChat = (wa_id, name) => {
    setSelectedChatId(wa_id);
    setSelectedChatName(name);
  };

  return (
    <div className="flex h-screen">
      <ChatList chats={chats} onSelectChat={handleSelectChat} />
      {selectedChatId ? (
        <ChatWindow wa_id={selectedChatId} chatName={selectedChatName} />
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-500">
          Select a chat to start messaging
        </div>
      )}
    </div>
  );
}

export default App;
