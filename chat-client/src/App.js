import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css'; 

function App() {
  const socketRef = useRef(null);
  const [currentMessage, setCurrentMessage] = useState("");
  const [messageList, setMessageList] = useState([]);
  const [username, setUsername] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  
  useEffect(() => {
    socketRef.current = io.connect("http://localhost:3001");
    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("✅ Connected to server! Socket ID:", socket.id);
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected from server");
      setIsConnected(false);
    });

    socket.on("connect_error", (error) => {
      console.error("❌ Connection error:", error);
      setIsConnected(false);
    });

    socket.on("message_history", (history) => {
        console.log("📨 Message history received:", history);
        setMessageList(history);
    });

    socket.on("receive_message", (data) => {
      console.log("💬 New message received from socket:", data);
      setMessageList((list) => [...list, data]);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("connect_error");
      socket.off("message_history");
      socket.off("receive_message");
    };
  }, []); 

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setUsername(user);
    console.log(`👤 User selected: ${user}`);
  };

  const handleLogout = () => {
    console.log(`🚪 User ${username} logging out`);
    socketRef.current.disconnect();
    setSelectedUser(null);
    setUsername(null);
    setMessageList([]);
    setIsConnected(false);
  };

  const sendMessage = () => {
    if (currentMessage.trim() !== "" && socketRef.current) {
      const messageData = {
        author: username,
        message: currentMessage,
        time: new Date(Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      console.log("📤 Sending message:", messageData);
      
      socketRef.current.emit("send_message", messageData, (response) => {
        if (response && response.success) {
          console.log("✅ Message confirmed delivered:", response.status);
        } else {
          console.error("❌ Message delivery failed");
        }
      });

      setCurrentMessage("");
    }
  };

  return (
    <div className="App" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Node.js/MongoDB Real-Time Chat</h1>
      
      {/* CONNECTION STATUS */}
      <div style={{ marginBottom: '15px', padding: '10px', borderRadius: '4px', backgroundColor: isConnected ? '#D4EDDA' : '#F8D7DA', color: isConnected ? '#155724' : '#721C24', fontSize: '14px', fontWeight: 'bold' }}>
        {isConnected ? '🟢 Online' : '🔴 Offline'}
      </div>
      
      {/* USER SELECTION */}
      {!selectedUser ? (
        <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => handleUserSelect('Sriram')}
            style={{ padding: '10px 20px', backgroundColor: '#34B7F1', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}
          >
            Login as Sriram
          </button>
          <button 
            onClick={() => handleUserSelect('Shiva')}
            style={{ padding: '10px 20px', backgroundColor: '#FF6B6B', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}
          >
            Login as Shiva
          </button>
        </div>
      ) : (
        <div style={{marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px'}}>
          <p style={{margin: 0}}>👤 Logged in as: <strong style={{fontSize: '1.2em', color: username === 'Sriram' ? '#34B7F1' : '#FF6B6B'}}>{username}</strong></p>
          <button 
            onClick={handleLogout}
            style={{ padding: '8px 15px', backgroundColor: '#E74C3C', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}
          >
            🚪 Logout
          </button>
        </div>
      )}
      
      {selectedUser && (
        <>
          <div className="chat-body" style={{ width: '400px', height: '400px', border: '1px solid #ccc', borderRadius: '8px', overflowY: 'auto', padding: '10px', marginBottom: '10px', display: 'flex', flexDirection: 'column', backgroundColor: '#f0f0f0' }}>
            {messageList.map((msg, index) => (
              <div 
                key={index} 
                className="message-container" 
                style={{ 
                    alignSelf: msg.author === username ? 'flex-end' : 'flex-start',
                    backgroundColor: msg.author === username ? '#DCF8C6' : '#FFFFFF',
                    padding: '8px 12px',
                    borderRadius: '15px',
                    margin: '5px 0',
                    maxWidth: '80%',
                    boxShadow: '0 1px 1px rgba(0,0,0,0.1)'
                }}
              >
                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '0.8em', color: msg.author === username ? '#34B7F1' : '#777' }}>{msg.author}</p>
                <p style={{ margin: 0, marginTop: '2px', wordWrap: 'break-word' }}>{msg.message}</p>
                <span style={{ fontSize: '0.7em', color: '#666', display: 'block', textAlign: 'right', marginTop: '3px' }}>{msg.time}</span>
              </div>
            ))}
          </div>

          <div className="chat-footer" style={{ display: 'flex', width: '400px' }}>
            <input
              type="text"
              value={currentMessage}
              placeholder="Type your message..."
              onChange={(event) => setCurrentMessage(event.target.value)}
              onKeyPress={(event) => { event.key === "Enter" && sendMessage(); }}
              style={{ flexGrow: 1, padding: '10px', border: '1px solid #ccc', borderRadius: '4px 0 0 4px', fontSize: '16px' }}
            />
            <button onClick={sendMessage} style={{ padding: '10px 15px', backgroundColor: '#34B7F1', color: 'white', border: 'none', borderRadius: '0 4px 4px 0', cursor: 'pointer' }}> 
              Send 
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;