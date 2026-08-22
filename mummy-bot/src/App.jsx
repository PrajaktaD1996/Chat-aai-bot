import React, { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw, ShieldAlert } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export default function App() {
  const [messages, setMessages] = useState([
    {
      sender: 'aai',
      text: "👩Arre beta! Finally you opened this app. Whole day roaming around on phone, did you even eat something properly or just living on Chai?",
      time: "Just now"
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const [floatingElements, setFloatingElements] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const triggerPopVisual = () => {
    const id = Date.now();
    const items = ['⚠️ BELAN OUT!', '☕ CHAI TIME', '😡 JUDA TIGHT!', '🔥 GUILT TRIP!'];
    const randomItem = items[Math.floor(Math.random() * items.length)];
    const randomLeft = Math.floor(Math.random() * 80) + 10; 

    setFloatingElements(prev => [...prev, { id, content: randomItem, left: randomLeft }]);

    setTimeout(() => {
      setFloatingElements(prev => prev.filter(el => el.id !== id));
    }, 1500);
  };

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

    triggerPopVisual();

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: userText,
        config: {
          systemInstruction: "You are an affectionate, dramatic, guilt-inducing, but deeply caring Indian mother (Aai) who always carries a belan. Mix English with Marathi/Hindi slang (like 'kay re', 'beta', 'jevlis ka'). Scold lovingly about health and food.",
        }
      });

      const replyText = response?.text || "👩Arre, why are you keeping quiet? Go eat something!";

      const aaiMessage = {
        sender: 'aai',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, aaiMessage]);
      triggerPopVisual();
    } catch (error) {
      console.error("Gemini API Error:", error);
      const errorMsg = {
        sender: 'aai',
        text: "👩Arre beta, network connection is acting weird. Go drink some water while it fixes itself!",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-amber-50 text-slate-800 relative overflow-hidden">
      
      {/* Floating Pop Visual Animations Layer */}
      {floatingElements.map(el => (
        <div
          key={el.id}
          style={{ left: `${el.left}%` }}
          className="absolute bottom-20 text-xs sm:text-sm bg-orange-600 text-white font-bold px-3 py-1.5 rounded-full shadow-lg animate-bounce pointer-events-none transition-all duration-1000 transform -translate-y-32 opacity-0 z-50"
        >
          {el.content}
        </div>
      ))}

      {/* Header */}
      <header className="bg-orange-600 text-white px-6 py-4 shadow-md flex items-center justify-between z-10">
        <div className="flex items-center space-x-4">
          <div className="relative">
            {/* Custom SVG Avatar featuring Aai with her classic hair bun (Juda) */}
            <div className="w-12 h-12 rounded-full bg-amber-100 border-2 border-white overflow-hidden flex items-center justify-center shadow" title="Aai...">
              👩‍🦰
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide flex items-center gap-2">
              Chat-Aai Bot 
              <span className="text-xs bg-orange-700 text-orange-100 px-2 py-0.5 rounded-full font-normal">Aai Avatar</span>
            </h1>
            <p className="text-xs text-orange-100">Doko Maza, Viaitaag nustaa!!!🤦‍♀️</p>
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
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 z-10">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] sm:max-w-md rounded-2xl px-4 py-3 shadow-sm transform transition-all duration-300 hover:scale-[1.01] ${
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
            <div className="bg-white text-slate-500 border border-orange-100 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm text-sm italic flex items-center space-x-2 animate-pulse">
              <span>Aai typing.....</span>
              <span className="animate-bounce">💭</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <footer className="bg-white border-t border-orange-200 p-4 shadow-lg z-10">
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
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-full font-medium transition flex items-center justify-center shadow-md cursor-pointer transform active:scale-95"
          >
            <Send size={18} />
          </button>
        </form>
      </footer>
    </div>
  );
}