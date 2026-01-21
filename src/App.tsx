import { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([{
    id: 1,
    text: "Welcome to the chat!",
    sender: "system"
  }]);

  const [socket, setSocket] = useState();

  const sendMessage = () => {
    if (socket && message.trim() !== "") {
      const chatPayload = {
        type: "chat",
        payload: {
          message: message.trim()
        }
      };
      socket.send(JSON.stringify(chatPayload));

      const newMessage = {
        id: Date.now(),
        text: message.trim(),
        sender: "me"
      };
      setMessages((prev) => [...prev, newMessage]);
      setMessage("");
    }
  };

  useEffect(()=>{
    const ws = new WebSocket("ws://localhost:8080");
    setSocket(ws);

    ws.onopen = ()=>{
      // join a room
      const joinPayload = {
        type: "join",
        payload: {
          roomId: "room1"
        }
      };
      ws.send(JSON.stringify(joinPayload));
    };

    ws.onmessage = (ev)=>{
      const newMessage = {
        id: Date.now(),
        text: ev.data,
        sender: "other"
      };
      setMessages((prev)=> [...prev, newMessage]);
    }

    return () => {
      ws.close();
    };
  }, []);



  return (
    <div className="h-screen bg-gray-100 flex items-center justify-center">
      <div className="w-full max-w-md h-[600px] bg-white shadow-lg rounded-lg flex flex-col">
        
        {/* Header */}
        <div className="px-4 py-3 border-b font-semibold text-lg">
          Chat App
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`max-w-[75%] px-4 py-2 rounded-lg text-sm ${
                msg.sender === "me"
                  ? "ml-auto bg-blue-500 text-white"
                  : "mr-auto bg-gray-200 text-gray-800"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-3 border-t flex gap-2">
          <input
            type="text"
            placeholder="Type a message..."
            className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            onClick={sendMessage}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
