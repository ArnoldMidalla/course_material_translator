
import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { ChatMessage } from '../types';
import { Send, Sparkles, MessageSquare } from 'lucide-react';
import { chatWithDocument } from '../services/gemini';

const ChatSidebar: React.FC = () => {
  const { documents, activeDocumentId } = useStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeDoc = documents.find(d => d.id === activeDocumentId);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || !activeDoc) return;

    const userMsg: ChatMessage = {
      role: 'user',
      text: input,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const responseText = await chatWithDocument(
        input, 
        activeDoc.chunks, 
        messages.map(m => ({ role: m.role, text: m.text }))
      );

      const aiMsg: ChatMessage = {
        role: 'model',
        text: responseText || "I couldn't process that. Please try rephrasing.",
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/30">
      <div className="p-6 border-b border-slate-100 bg-white">
        <h3 className="font-black text-slate-800 text-lg flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-600" />
          Knowledge Assistant
        </h3>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Context: {activeDoc?.filename}</p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-[24px] flex items-center justify-center mb-6">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h4 className="font-bold text-slate-800 mb-2">How can I help you study?</h4>
            <p className="text-sm text-slate-400 leading-relaxed max-w-[200px]">
              Ask me to summarize sections, define terms, or explain logic in simple terms.
            </p>
          </div>
        )}
        
        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`max-w-[90%] rounded-[24px] p-5 text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none shadow-lg shadow-blue-600/20' 
                : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'
            }`}>
              {msg.text}
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-2 px-1 uppercase tracking-tighter">
              {msg.role === 'user' ? 'You' : 'Gemini AI'}
            </span>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-start gap-2">
            <div className="bg-white border border-slate-200 rounded-[24px] rounded-tl-none px-5 py-4 flex gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-blue-300 rounded-full animate-bounce"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-white border-t border-slate-100">
        <div className="relative group">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a question..."
            className="w-full pl-6 pr-14 py-4 bg-slate-50 border border-slate-100 rounded-[24px] focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:bg-white text-sm transition-all font-medium"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 transition-all disabled:opacity-30 shadow-lg shadow-blue-600/20 active:scale-95"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar;
