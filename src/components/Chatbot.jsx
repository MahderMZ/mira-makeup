import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Sparkles, Calendar } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, type: 'bot', text: 'Hi there! 👋 I am Mira’s virtual assistant. How can I help you today?' },
    { 
      id: 2, 
      type: 'bot', 
      text: 'You can ask me about:',
      options: ['Beauty Tips', 'Book Appointment', 'Services & Prices']
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [chatSession, setChatSession] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  useEffect(() => {
    if (import.meta.env.VITE_GEMINI_API_KEY) {
      try {
        const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
        const md = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const session = md.startChat({
          history: [
            {
              role: "user",
              parts: [{ text: "You are Mira's virtual assistant. You help clients book luxury makeup appointments and provide beauty tips. Be polite, cheerful, concise, and helpful." }],
            },
            {
              role: "model",
              parts: [{ text: "Hi! I'm Mira's virtual assistant. How can I help you today? I'd love to share beauty tips or help you book an appointment!" }],
            },
          ]
        });
        setChatSession(session);
      } catch(e) {
        console.error("Gemini init failed", e);
      }
    }
  }, []);

  const handleSend = async (text = inputVal) => {
    if (!text.trim()) return;

    // Add user message
    const userMsg = { id: Date.now(), type: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputVal('');

    if (!import.meta.env.VITE_GEMINI_API_KEY || !chatSession) {
      setTimeout(() => {
        setMessages(prev => [...prev, { id: Date.now(), type: 'bot', text: 'AI is resting right now. (API Key missing in .env)' }]);
      }, 500);
      return;
    }

    try {
      const result = await chatSession.sendMessage(text);
      const response = await result.response;
      setMessages(prev => [...prev, { id: Date.now(), type: 'bot', text: response.text() }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { id: Date.now(), type: 'bot', text: 'Sorry, I am having trouble connecting to the AI.' }]);
    }
  };

  const OptionBadge = ({ text }) => (
    <button 
      onClick={() => handleSend(text)}
      className="text-xs bg-primary-100 hover:bg-primary-200 text-primary-700 dark:bg-primary-900/50 dark:hover:bg-primary-800/50 dark:text-primary-300 py-1.5 px-3 rounded-full transition-colors mb-2 mr-2"
    >
      {text}
    </button>
  );

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        initial={{ scale: 0 }}
        animate={{ scale: isOpen ? 0 : 1 }}
        whileHover={{ scale: 1.1 }}
        className="fixed bottom-6 right-6 w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-primary-700 hover:shadow-primary-500/50 transition-all z-50 cursor-pointer border-4 border-white dark:border-gray-900"
      >
        <MessageCircle size={28} />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 w-80 sm:w-96 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col border border-gray-200 dark:border-gray-800"
            style={{ maxHeight: '70vh', height: '500px' }}
          >
            {/* Header */}
            <div className="bg-primary-600 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg leading-tight">Mira Bot</h3>
                  <span className="text-white/80 text-xs flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-400"></span> Online
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-950 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.type === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] px-4 py-3 rounded-2xl ${
                    msg.type === 'user' 
                      ? 'bg-primary-600 text-white rounded-tr-sm' 
                      : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 shadow-sm rounded-tl-sm border border-gray-100 dark:border-gray-700'
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                  </div>
                  {msg.options && (
                    <div className="flex flex-wrap mt-2 max-w-[85%] gap-1">
                      {msg.options.map(opt => <OptionBadge key={opt} text={opt} />)}
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2 relative">
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type your message..."
                  className="flex-1 bg-gray-100 dark:bg-gray-800 border-none rounded-full py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
                <button 
                  onClick={() => handleSend()}
                  className="absolute right-2 w-8 h-8 flex items-center justify-center bg-primary-600 hover:bg-primary-700 text-white rounded-full transition-colors"
                >
                  <Send size={16} className="-ml-0.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
