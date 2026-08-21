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
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      // Wrap the API call with a timeout promise (e.g., 10 seconds) so it doesn't hang indefinitely
      const apiCall = ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `User says: "${userText}". Reply as an affectionate, dramatic Indian mother (Aai) who mixes English with Marathi/Hindi slang (like 'kay re', 'beta', 'jevlis ka', 'sharma ji ka beta'). Scold lovingly about health/food and give a dramatic life lecture.`,
        config: {
          systemInstruction: "You are an affectionate, dramatic, guilt-inducing, but deeply caring Indian mother (Aai) who always carries a belan (rolling pin).",
        }
      });

      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Timeout")), 10000)
      );

      const response = await Promise.race([apiCall, timeoutPromise]);

      const replyText = response.text;
      if (!replyText) {
        throw new Error("Empty response");
      }

      const aaiMessage = {
        sender: 'aai',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, aaiMessage]);
    } catch (error) {
      console.error("Gemini API Error:", error);
      const errorMsg = {
        sender: 'aai',
        text: "Arre network is acting slow because you don't eat almonds! Try sending your message again, beta.",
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
            placeholder="Type in English or Manglish (e.g., 'Aai mala bhook lagli ahe')..."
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