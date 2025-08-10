import React, { useState } from "react";
function SendMessageBox({ wa_id, onMessageSent }) {
  const [text, setText] = useState("");
  const sendMsg = async () => {
    if (!text.trim()) return;
    const res = await fetch(`http://localhost:5000/api/chats/${wa_id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      setText("");
      onMessageSent();
    }
  };
  return (
    <div className="flex p-4 border-t">
      <input
        className="flex-1 border rounded p-2 focus:outline-none focus:ring focus:border-blue-300"
        type="text"
        placeholder="Type your message..."
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => e.key === "Enter" && sendMsg()}
      />
      <button
        onClick={sendMsg}
        className="ml-4 bg-blue-500 text-white px-4 rounded hover:bg-blue-600"
      >Send</button>
    </div>
  );
}
export default SendMessageBox;
