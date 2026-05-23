import { useState, useRef, useEffect } from "react";
import { chatApi } from "../api/client";
import { useLanguage } from "../context/LanguageContext";

export default function Chatbot() {
  const { lang, t } = useLanguage();
  const [messages, setMessages] = useState([
    { sender: "assistant", text: t("chat.welcome") }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeConnection, setActiveConnection] = useState({
    provider: "Auto-detecting",
    model: "AI Engine"
  });
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const suggestions = {
    en: [
      { text: "How to cure tomato leaf spot?", label: "🍅 Tomato care" },
      { text: "What is the best fertilizer for rice?", label: "🌾 Rice fertilizer" },
      { text: "Organic pest control for corn", label: "🌽 Corn pest control" },
      { text: "Tips for water conservation in farming", label: "💧 Water tips" }
    ],
    kn: [
      { text: "ಟೊಮೆಟೊ ಎಲೆ ಚುಕ್ಕೆ ರೋಗಕ್ಕೆ ಮದ್ದು ಏನು?", label: "🍅 ಟೊಮೆಟೊ ರೋಗ" },
      { text: "ಭತ್ತದ ಬೆಳೆಗೆ ಅತ್ಯುತ್ತಮ ಗೊಬ್ಬರ ಯಾವುದು?", label: "🌾 ಭತ್ತದ ಗೊಬ್ಬರ" },
      { text: "ಮೆಕ್ಕೆಜೋಳದ ಕೀಟಗಳನ್ನು ಸಾವಯವವಾಗಿ ತಡೆಯುವುದು ಹೇಗೆ?", label: "🌽 ಜೋಳದ ಕೀಟ" },
      { text: "ಕೃಷಿಯಲ್ಲಿ ನೀರಿನ ಸಂರಕ್ಷಣೆಗೆ ಇರುವ ಸಲಹೆಗಳು", label: "💧 ನೀರಿನ ಉಳಿತಾಯ" }
    ]
  };

  const handleSend = async (e, textOverride = "") => {
    if (e) e.preventDefault();
    const userMessage = (textOverride || input).trim();
    if (!userMessage) return;

    setInput("");
    setError("");
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setLoading(true);

    try {
      const res = await chatApi.send(userMessage);
      const { response, provider, model } = res.data;
      setMessages((prev) => [
        ...prev,
        { sender: "assistant", text: response }
      ]);
      if (provider && model) {
        setActiveConnection({ provider, model });
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || 
        "Something went wrong. Please check backend config or try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  const currentSuggestions = suggestions[lang] || suggestions["en"];

  return (
    <div style={{ paddingBottom: "2rem" }}>
      <style>{`
        .chat-container {
          display: flex;
          flex-direction: column;
          height: calc(100vh - 12rem);
          max-width: 900px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(107, 68, 35, 0.08);
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(61, 41, 20, 0.06);
          overflow: hidden;
          animation: fadeIn 0.4s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .chat-header {
          padding: 1.25rem 2rem;
          background: linear-gradient(135deg, var(--green-dark) 0%, var(--green-mid) 100%);
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }
        .chat-header-info h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0;
          color: #fff;
        }
        .chat-header-info p {
          font-size: 0.85rem;
          opacity: 0.9;
          margin: 2px 0 0 0;
        }
        .connection-status {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.15);
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 500;
          backdrop-filter: blur(4px);
        }
        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #c8e6c9;
          box-shadow: 0 0 8px #c8e6c9;
          animation: pulseGreen 2s infinite;
        }
        @keyframes pulseGreen {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(200, 230, 201, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(200, 230, 201, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(200, 230, 201, 0); }
        }
        .chat-messages {
          flex: 1;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          overflow-y: auto;
          background: linear-gradient(180deg, rgba(250, 246, 240, 0.4) 0%, rgba(255, 255, 255, 0.8) 100%);
        }
        .message-bubble {
          max-width: 75%;
          padding: 0.9rem 1.25rem;
          border-radius: 16px;
          line-height: 1.5;
          font-size: 0.975rem;
          position: relative;
          box-shadow: 0 4px 12px rgba(61, 41, 20, 0.03);
          transition: all 0.25s ease;
          white-space: pre-wrap;
        }
        .message-bubble.assistant {
          align-self: flex-start;
          background: white;
          color: var(--text);
          border-bottom-left-radius: 4px;
          border: 1px solid rgba(107, 68, 35, 0.05);
        }
        .message-bubble.user {
          align-self: flex-end;
          background: linear-gradient(135deg, var(--green-mid) 0%, var(--green-dark) 100%);
          color: white;
          border-bottom-right-radius: 4px;
        }
        .suggestions-container {
          padding: 0.75rem 1.5rem;
          background: rgba(255, 255, 255, 0.5);
          border-top: 1px solid rgba(107, 68, 35, 0.04);
          display: flex;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .suggestions-container::-webkit-scrollbar {
          display: none;
        }
        .suggestion-chip {
          background: white;
          border: 1px solid rgba(107, 68, 35, 0.1);
          color: var(--earth-brown);
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .suggestion-chip:hover {
          background: var(--green-pale);
          border-color: var(--green-light);
          color: var(--green-dark);
          transform: translateY(-1px);
          box-shadow: 0 4px 10px rgba(46, 125, 50, 0.08);
        }
        .chat-input-area {
          padding: 1.25rem 2rem;
          background: white;
          border-top: 1px solid rgba(107, 68, 35, 0.06);
        }
        .chat-form {
          display: flex;
          gap: 0.75rem;
        }
        .chat-input {
          flex: 1;
          padding: 0.85rem 1.25rem;
          border: 1.5px solid rgba(107, 68, 35, 0.12);
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.2s ease;
          background: var(--cream);
        }
        .chat-input:focus {
          border-color: var(--green-mid);
          background: white;
          box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
        }
        .send-btn {
          padding: 0.85rem 1.75rem;
          border-radius: 12px;
          font-weight: 600;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .send-btn svg {
          transition: transform 0.2s ease;
        }
        .send-btn:hover:not(:disabled) svg {
          transform: translate(2px, -2px);
        }
        .typing-indicator {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 0.5rem 0.75rem;
          background: white;
          border-radius: 12px;
          border: 1px solid rgba(107, 68, 35, 0.03);
          align-self: flex-start;
          box-shadow: 0 2px 6px rgba(0,0,0,0.02);
        }
        .typing-dot {
          width: 6px;
          height: 6px;
          background: var(--green-light);
          border-radius: 50%;
          animation: typingPulse 1.2s infinite ease-in-out;
        }
        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes typingPulse {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>

      <h1 className="page-title">{t("chat.title")}</h1>
      <p className="page-sub" style={{ marginBottom: "1.5rem" }}>
        Your intelligent agronomy consultant, fluent in English and Kannada.
      </p>

      {error && (
        <div className="alert alert-error" style={{ maxWidth: "900px", margin: "0 auto 1.5rem auto" }}>
          {error}
        </div>
      )}

      <div className="chat-container">
        <div className="chat-header">
          <div className="chat-header-info">
            <h2>AgroIntel AI Assistant</h2>
            <p>Ready to answer cultivation, soil & weather queries</p>
          </div>
          <div className="connection-status">
            <span className="status-dot"></span>
            <span>
              {activeConnection.provider} • {activeConnection.model}
            </span>
          </div>
        </div>

        <div className="chat-messages">
          {messages.map((msg, index) => (
            <div key={index} className={`message-bubble ${msg.sender}`}>
              {msg.text}
            </div>
          ))}
          {loading && (
            <div className="typing-indicator">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span style={{ fontSize: "0.85rem", color: "var(--muted)", marginLeft: "4px" }}>
                {t("chat.loading")}
              </span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {currentSuggestions.length > 0 && (
          <div className="suggestions-container">
            {currentSuggestions.map((item, idx) => (
              <button
                key={idx}
                className="suggestion-chip"
                onClick={() => handleSend(null, item.text)}
                disabled={loading}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        <div className="chat-input-area">
          <form onSubmit={(e) => handleSend(e)} className="chat-form">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("chat.placeholder")}
              disabled={loading}
              className="chat-input"
            />
            <button
              type="submit"
              className="btn btn-primary send-btn"
              disabled={loading || !input.trim()}
            >
              <span>{t("chat.send")}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

