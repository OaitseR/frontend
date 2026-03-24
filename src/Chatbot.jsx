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
  const fileInputRef = useRef(null);

  // 🎤 Speech Recognition
  const recognitionRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });

    // Setup speech recognition
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
      };
    }
  }, [messages]);

  // 📤 Send Message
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

  // 📎 File Upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setMessages(prev => [
      ...prev,
      { sender: "user", text: `📎 Uploaded: ${file.name}` }
    ]);

    // (Later: send file to backend for processing)
  };

  // 🎤 Start Voice Input
  const startListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
    } else {
      alert("Speech recognition not supported in this browser.");
    }
  };

  return (
    <div>
      {/* 💬 Floating Button */}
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
          fontSize: "24px"
        }}
      >
        💬
      </div>

      {/* 💬 Chat Window */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "90px",
            right: "20px",
            width: "350px",
            height: "500px",
            borderRadius: "20px",
            boxShadow: "0 6px 20px rgba(0,0,0,0.3)",
            backgroundColor: "#002366", // 🔵 MATCH HOME PAGE
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            color: "white"
          }}
        >
          {/* 🔶 Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#f97316",
              padding: "10px",
              fontWeight: "bold"
            }}
          >
            <img
              src={bocraLogo}
              alt="BOCRA Logo"
              style={{ width: "30px", marginRight: "10px" }}
            />
            BOCRA Assistant
          </div>

          {/* 💬 Messages */}
          <div style={{ flex: 1, padding: "10px", overflowY: "auto" }}>
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  textAlign: msg.sender === "user" ? "right" : "left",
                  marginBottom: "10px"
                }}
              >
                <span
                  style={{
                    background: msg.sender === "user" ? "#00bfff" : "#ffffff",
                    color: msg.sender === "user" ? "white" : "#002366",
                    padding: "10px 15px",
                    borderRadius: "20px",
                    display: "inline-block",
                    maxWidth: "75%"
                  }}
                >
                  {msg.text}
                </span>
              </div>
            ))}
            <div ref={chatEndRef}></div>
          </div>

          {/* ✉️ Input Area */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px",
              backgroundColor: "#001a4d"
            }}
          >
            {/* ➕ Upload Button */}
            <button
              onClick={() => fileInputRef.current.click()}
              style={{
                background: "transparent",
                border: "none",
                color: "white",
                fontSize: "20px",
                cursor: "pointer",
                marginRight: "5px"
              }}
            >
              ➕
            </button>

            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileUpload}
            />

            {/* Input */}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type a message..."
              style={{
                flex: 1,
                padding: "10px",
                borderRadius: "20px",
                border: "none",
                outline: "none",
                margin: "0 5px"
              }}
            />

            {/* 🎤 Mic */}
            <button
              onClick={startListening}
              style={{
                background: "transparent",
                border: "none",
                color: "white",
                fontSize: "18px",
                cursor: "pointer"
              }}
            >
              🎤
            </button>

            {/* Send */}
            <button
              onClick={handleSend}
              style={{
                backgroundColor: "#00bfff",
                border: "none",
                borderRadius: "50%",
                padding: "8px",
                marginLeft: "5px",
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