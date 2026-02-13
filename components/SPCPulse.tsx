
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Part, SPCStats, Measurement } from '../types';
import { getGeminiResponse } from '../services/geminiService';
import { MessageSquare, Send, X, Bot, Loader2 } from 'lucide-react';

interface SPCPulseProps {
  currentPart: Part | null;
  stats: SPCStats;
  recentMeasurements: Measurement[];
}

const SPCPulse: React.FC<SPCPulseProps> = ({ currentPart, stats, recentMeasurements }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello! I am SPC-Pulse. I am monitoring your process in real-time. Ask me about your Cpk or current trends.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || !currentPart) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const responseText = await getGeminiResponse([...messages, userMsg], stats, currentPart, recentMeasurements);
    
    setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    setIsLoading(false);
  };

  return (
    <div className={`fixed bottom-0 right-0 z-50 transition-all duration-300 ${isOpen ? 'w-96 h-[600px]' : 'w-auto h-auto'}`} id="ai-assistant">
      
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="m-6 flex items-center gap-2 bg-industrial-accent hover:bg-blue-600 text-white px-5 py-3 rounded-full shadow-2xl transition-transform hover:scale-105 border border-blue-400"
        >
          <Bot className="w-6 h-6" />
          <span className="font-bold">SPC Pulse</span>
          {stats.cpk < 1.0 && <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>}
        </button>
      )}

      {isOpen && (
        <div className="flex flex-col h-full bg-industrial-800 border-t border-l border-industrial-600 shadow-2xl rounded-tl-xl overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center p-4 bg-industrial-900 border-b border-industrial-700 cursor-pointer" onClick={() => setIsOpen(false)}>
             <div className="flex items-center gap-3">
               <div className="p-1.5 bg-industrial-accent rounded-lg">
                 <Bot className="w-5 h-5 text-white" />
               </div>
               <div>
                 <h3 className="font-bold text-white text-sm">SPC-Pulse Assistant</h3>
                 <p className="text-[10px] text-green-400 flex items-center gap-1">
                   <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> ONLINE
                 </p>
               </div>
             </div>
             <button className="text-industrial-500 hover:text-white">
               <X className="w-5 h-5" />
             </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-industrial-900/50">
             {messages.map((m, i) => (
               <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                 <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                   m.role === 'user' 
                     ? 'bg-industrial-600 text-white rounded-br-none' 
                     : 'bg-industrial-800 border border-industrial-700 text-gray-200 rounded-bl-none'
                 }`}>
                   {m.text}
                 </div>
               </div>
             ))}
             {isLoading && (
               <div className="flex justify-start">
                 <div className="bg-industrial-800 border border-industrial-700 px-4 py-3 rounded-2xl rounded-bl-none">
                   <Loader2 className="w-4 h-4 text-industrial-accent animate-spin" />
                 </div>
               </div>
             )}
             <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-industrial-900 border-t border-industrial-700">
             <div className="flex items-center gap-2">
               <input 
                 type="text" 
                 value={input}
                 onChange={e => setInput(e.target.value)}
                 onKeyDown={e => e.key === 'Enter' && handleSend()}
                 placeholder={currentPart ? "Ask about your process..." : "Select a part first"}
                 disabled={!currentPart || isLoading}
                 className="flex-1 bg-industrial-800 border border-industrial-600 rounded-lg px-3 py-2 text-white text-sm focus:border-industrial-accent outline-none disabled:opacity-50"
               />
               <button 
                 onClick={handleSend}
                 disabled={!input.trim() || isLoading}
                 className="p-2 bg-industrial-accent hover:bg-blue-600 text-white rounded-lg disabled:opacity-50 transition-colors"
               >
                 <Send className="w-4 h-4" />
               </button>
             </div>
             <div className="flex gap-2 mt-2 overflow-x-auto pb-1 scrollbar-hide">
                <button onClick={() => setInput("Why is Cpk dropping?")} className="whitespace-nowrap px-3 py-1 bg-industrial-800 border border-industrial-700 rounded-full text-xs text-industrial-400 hover:text-white transition-colors">Why is Cpk dropping?</button>
                <button onClick={() => setInput("Show summary")} className="whitespace-nowrap px-3 py-1 bg-industrial-800 border border-industrial-700 rounded-full text-xs text-industrial-400 hover:text-white transition-colors">Show summary</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SPCPulse;
