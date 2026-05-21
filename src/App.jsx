import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(false);

  const chatRef = useRef(null);
  const API_KEY = import.meta.env.VITE_GROQ_API_KEY;

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  async function sendMessage() {
    if (!input.trim()) return;

    const userMsg = {
      role: "user",
      text: input,
      time: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);

    const userText = input;
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`,
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            messages: [{ role: "user", content: userText }],
          }),
        }
      );

      const data = await res.json();

      const aiMsg = {
        role: "ai",
        text: data.choices[0].message.content,
        time: new Date().toLocaleTimeString(),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Error occurred ❌", time: "" },
      ]);
    }

    setLoading(false);
  }

  function clearChat() {
    setMessages([]);
  }

  return (
    <div className={dark ? "app dark" : "app light"}>
      {/* HEADER */}
      <div className="header">
        <h2 className="appname">AI Chatbot</h2>

        <div className="actions">
          <button onClick={() => setDark(!dark)}>
            {dark ? "Light" : "Dark"}
          </button>

          <button onClick={clearChat}>Clear</button>
        </div>
      </div>

      {/* CHAT */}
      <div className="chat" ref={chatRef}>
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`bubble ${msg.role === "user" ? "user" : "ai"}`}
          >
            <div>{msg.text}</div>
            <small>{msg.time}</small>
          </div>
        ))}

        {loading && <div className="typing">AI is typing...</div>}
      </div>

      {/* INPUT */}
      <div className="inputBox">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything..."
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default App;