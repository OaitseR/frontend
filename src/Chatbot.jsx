import React, { useState, useRef, useEffect } from "react";
import bocraLogo from "./bocraLogo.png";

function ChatBot() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! I am BOCRA Assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

 
  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userInput = input;
    setInput("");

    
    setMessages(prev => [...prev, { sender: "user", text: userInput }]);

    
    setIsLoading(true);
    setMessages(prev => [...prev, { sender: "bot", text: "Typing..." }]);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: userInput })
      });

      const data = await response.json();

      
      setMessages(prev => {
        const updated = [...prev];
        updated.pop(); 
        return [...updated, { sender: "bot", text: data.reply }];
      });

    } catch (error) {
      setMessages(prev => {
        const updated = [...prev];
        updated.pop(); 
        return [...updated, { sender: "bot", text: "Sorry, something went wrong." }];
      });
    }

    setIsLoading(false);
  };

  return (
    <div>
      
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          backgroundColor: "#0072CE",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          cursor: "pointer",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          zIndex: 1000,
          fontSize: "24px"
        }}
      >
        💬
      </div>

      
      {isOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "90px",
            right: "20px",
            width: "350px",
            height: "450px",
            borderRadius: "20px",
            boxShadow: "0 6px 20px rgba(0,0,0,0.3)",
            backgroundColor: "#fefefe",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            fontFamily: "Arial, sans-serif",
            zIndex: 1000
          }}
        >
          
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#f97316",
              color: "#fff",
              padding: "10px",
              fontWeight: "bold"
            }}
          >
            <img
              src={bocraLogo}
              alt="BOCRA Logo"
              style={{ width: "30px", height: "30px", marginRight: "10px" }}
            />
            BOCRA Assistant
          </div>

          
          <div
            style={{
              flex: 1,
              padding: "10px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column"
            }}
          >
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  justifyContent: msg.sender === "bot" ? "flex-start" : "flex-end",
                  marginBottom: "10px"
                }}
              >
                <div
                  style={{
                    backgroundColor: msg.sender === "bot" ? "#e6f0fa" : "#dcf8c6",
                    padding: "10px 15px",
                    borderRadius: "20px",
                    maxWidth: "75%",
                    wordBreak: "break-word"
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef}></div>
          </div>

          
          <div
            style={{
              display: "flex",
              padding: "10px",
              borderTop: "1px solid #ddd"
            }}
          >
            <input
              type="text"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={isLoading}
              style={{
                flex: 1,
                padding: "10px 15px",
                borderRadius: "20px",
                border: "1px solid #ccc",
                outline: "none",
                marginRight: "10px"
              }}
            />
            <button
              onClick={handleSend}
              disabled={isLoading}
              style={{
                padding: "10px 15px",
                borderRadius: "50%",
                border: "none",
                backgroundColor: "#0072CE",
                color: "#fff",
                cursor: "pointer"
              }}
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatBot;