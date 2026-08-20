import React, { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export default function App() {
  const [messages, setMessages] = useState([
    {
      sender: 'aai',
      text: "Arre beta! Finally you opened this app. Whole day roaming around on phone, did you even eat something properly or just living on Chai?",
      time: "Just now"
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input;
    const userMessage = { 
      sender: 'user', 
      text: userText, 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    };
    
    const historyPayload = messages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    historyPayload.push({ role: 'user', parts: [{ text: userText }] });

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    let replyText = null;
    let attempts = 0;
    const maxAttempts = 2;

    // Retry loop to handle temporary 503 high-demand spikes
    while (attempts < maxAttempts && !replyText) {
      try {
        attempts++;
        const response = await ai.models.generateContent({
          model: 'gemini-3.7-flash', // Latest stable high-performance model
          contents: historyPayload,
          config: {
            systemInstruction: "You are an affectionate, dramatic, guilt-inducing, but deeply caring Indian mother (Aai) who always carries a belan (rolling pin). You mix English with classic Indian mom phrases ('beta', 'log kya kahenge', 'pet bhar ke khana khao'). No matter what the user says—whether it's coding, career, or daily life—you must first scold them lovingly for not taking care of health or eating properly, give a dramatic life lecture involving Sharma ji's son, and wrap up with motherly advice.",
          }
        });

        replyText = response.text;
      } catch (error) {
        console.warn(`Attempt ${attempts} failed:`, error);
        if (attempts >= maxAttempts) {
          // If it fails after retries, throw to catch block
          throw error;
        }
        // Wait 1.5 seconds before retrying
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }

    try {
      if (!replyText) {
        throw new Error("Empty response received from Gemini model");
      }

      const aaiMessage = {
        sender: 'aai',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, aaiMessage]);
    } catch (error) {
      console.error("Detailed Gemini API Error:", error);
      const errorMsg = {
        sender: 'aai',
        text: "Arre server is busy taking a chai break because everyone is calling it! Wait two minutes and try talking to me again, and go eat an apple!",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-amber-50 text-slate-800">
      {/* Header */}
      <header className="bg-orange-600 text-white px-6 py-4 shadow-md flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-amber-100 border-2 border-white overflow-hidden flex items-center justify-center shadow">
              <span className="text-2xl">🥻</span>
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide">Chat-Aai Bot</h1>
            <p className="text-xs text-orange-100">Always worried about you & holding a belan 🪵</p>
          </div>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="p-2 hover:bg-orange-700 rounded-full transition cursor-pointer"
          title="Reset Conversation"
        >
          <RotateCcw size={20} />
        </button>
      </header>

      {/* Chat Window */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] sm:max-w-md rounded-2xl px-4 py-3 shadow-sm ${
              msg.sender === 'user' 
                ? 'bg-orange-600 text-white rounded-br-none' 
                : 'bg-white text-slate-800 border border-orange-100 rounded-bl-none'
            }`}>
              <p className="text-sm leading-relaxed">{msg.text}</p>
              <span className={`block text-[10px] mt-1 text-right ${msg.sender === 'user' ? 'text-orange-200' : 'text-slate-400'}`}>
                {msg.time}
              </span>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white text-slate-500 border border-orange-100 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm text-sm italic flex items-center space-x-2">
              <span>Aai is typing with a heavy sigh... 🪵</span>
              <span className="animate-bounce">💭</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <footer className="bg-white border-t border-orange-200 p-4 shadow-lg">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell Aai what you are doing (e.g., 'Mom, I am coding')..."
            className="flex-1 border border-orange-200 rounded-full px-5 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm bg-amber-50/50"
          />
          <button
            type="submit"
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-full font-medium transition flex items-center justify-center shadow-md cursor-pointer"
          >
            <Send size={18} />
          </button>
        </form>
      </footer>
    </div>
  );
}