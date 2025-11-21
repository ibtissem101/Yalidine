import React, { useState, useRef, useEffect } from "react";
import { processChatQuery } from "../services/geminiService";
import {
  Send,
  X,
  Bot,
  User,
  Sparkles,
  Database,
  ChevronDown,
  Zap,
  Trash2,
  Maximize2,
  Minimize2,
} from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  isThinking?: boolean;
  timestamp: Date;
}

interface ChatBotProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChatBot: React.FC<ChatBotProps> = ({ isOpen, onClose }) => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      sender: "bot",
      text: "Hello! I'm the Yalidine AI. I can query live database records for you. Try asking about parcel status, active couriers, or anomalies.",
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent, textOverride?: string) => {
    if (e) e.preventDefault();
    const textToSend = textOverride || input;

    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    // Process via Backend (Gemini Service)
    try {
      const responseText = await processChatQuery(userMsg.text);

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: "bot",
        text: responseText,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: "bot",
        text: "I encountered a connection error. Please check your API key configuration.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: "bot",
        text: "Chat cleared. Ready for new queries.",
        timestamp: new Date(),
      },
    ]);
  };

  if (!isOpen) return null;

  const suggestions = [
    "Show active anomalies",
    "Where is parcel YL-123456789DZ?",
    "List idle couriers",
    "Total COD collected today",
  ];

  return (
    <div
      className={`fixed bottom-4 right-4 md:bottom-6 md:right-6 bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-10 fade-in duration-300 transition-all ease-in-out max-h-[calc(100vh-2rem)] shadow-slate-200/50 ${
        isExpanded
          ? "w-[calc(100vw-2rem)] md:w-[600px] h-[80vh]"
          : "w-[calc(100vw-2rem)] md:w-[380px] h-[600px]"
      }`}
    >
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-xl p-4 border-b border-slate-100 flex justify-between items-center shrink-0 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm leading-tight">
              Chat with YALIDINE AI
            </h3>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-slate-400 text-[10px] font-medium uppercase tracking-wide">
                Operational
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={clearChat}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Clear History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            title={isExpanded ? "Minimize" : "Expand"}
          >
            {isExpanded ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/50 custom-scrollbar scroll-smooth">
        {messages.map((msg, idx) => (
          <div
            key={msg.id}
            className={`flex gap-4 ${
              msg.sender === "user" ? "flex-row-reverse" : ""
            } animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                msg.sender === "user"
                  ? "bg-white border-slate-200 shadow-sm"
                  : "bg-indigo-100 border-indigo-200"
              }`}
            >
              {msg.sender === "user" ? (
                <User className="w-4 h-4 text-slate-600" />
              ) : (
                <Sparkles className="w-4 h-4 text-indigo-600" />
              )}
            </div>

            {/* Message Content */}
            <div
              className={`flex flex-col max-w-[80%] ${
                msg.sender === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`rounded-2xl px-4 py-3 text-sm shadow-sm ${
                  msg.sender === "user"
                    ? "bg-slate-900 text-white rounded-tr-none"
                    : "bg-white border border-slate-200 text-slate-600 rounded-tl-none"
                }`}
              >
                <p className="whitespace-pre-wrap leading-relaxed">
                  {msg.text}
                </p>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1">
                {msg.timestamp.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center shrink-0">
              <Database className="w-4 h-4 text-indigo-600 animate-pulse" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center gap-1">
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions / Quick Chips */}
      {messages.length < 3 && !isLoading && (
        <div className="px-4 pb-2 flex gap-2 overflow-x-auto custom-scrollbar">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={(e) => handleSend(e, s)}
              className="whitespace-nowrap px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 text-slate-500 text-xs font-medium rounded-full transition-all shadow-sm flex items-center gap-1.5"
            >
              <Zap className="w-3 h-3" /> {s}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100 shrink-0">
        <form
          onSubmit={(e) => handleSend(e)}
          className="relative flex items-center"
        >
          <input
            type="text"
            placeholder="Ask about shipments, drivers, or status..."
            className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-slate-400"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:bg-slate-200 disabled:text-slate-400 transition-colors shadow-md disabled:shadow-none"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-[10px] text-slate-400 text-center mt-2 flex items-center justify-center gap-1">
          Powered by Gemini 2.5 Flash • Accessing Mock Logistics DB
        </p>
      </div>
    </div>
  );
};

export default ChatBot;
