import React, { useState, useRef, useEffect } from 'react';
import { aiService } from '../services/api';
import {
  Bot,
  Sparkles,
  Send,
  X,
  MessageSquare,
  Loader2,
  HelpCircle,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';

const AiAssistantModal = ({ event }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: `Hello! I'm the official AI Assistant for "${event.title}". Ask me anything regarding the schedule, venue, admission price, or event guidelines!`,
    },
  ]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    'What time does the event start?',
    'How much does a ticket cost?',
    'Where is the venue located?',
    'What are the event rules?',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (questionText) => {
    const textToSend = questionText || query;
    if (!textToSend.trim() || loading) return;

    const userMessage = { sender: 'user', text: textToSend.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setQuery('');
    setLoading(true);

    try {
      const response = await aiService.askEventAssistant({
        question: textToSend.trim(),
        event: {
          title: event.title,
          category: event.category,
          date: event.date,
          time: event.time,
          venue: event.venue,
          address: event.address,
          ticketPrice: event.ticketPrice,
          totalSeats: event.totalSeats,
          availableSeats: event.availableSeats,
          description: event.description,
          rules: event.rules,
          faqs: event.faqs,
          organiser: event.organiser,
        },
      });

      if (response.data?.success) {
        setMessages((prev) => [
          ...prev,
          { sender: 'ai', text: response.data.answer },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: 'I could not process that question. Please try again.',
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text:
            'Unable to connect with the assistant right now. Please refer to the event details on the page.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-full shadow-2xl shadow-indigo-600/40 glow-primary transition-all transform hover:scale-105"
          >
            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white animate-bounce" />
            </div>
            <span className="text-xs font-bold tracking-wide">Ask AI Assistant</span>
          </button>
        )}
      </div>

      {/* Chat Drawer / Modal */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm sm:max-w-md glass-panel rounded-2xl shadow-2xl border border-indigo-500/30 overflow-hidden flex flex-col h-[520px] transition-all animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="p-3.5 bg-gradient-to-r from-indigo-900/90 to-purple-900/90 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-md">
                <Sparkles className="w-4 h-4 text-indigo-200" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  AI Event Assistant
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-normal">
                    Grounded
                  </span>
                </h4>
                <p className="text-[10px] text-gray-300 truncate max-w-[200px]">
                  {event.title}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-6 h-6 rounded-full bg-indigo-600/40 flex items-center justify-center flex-shrink-0 mt-0.5 border border-indigo-500/30">
                    <Bot className="w-3.5 h-3.5 text-indigo-300" />
                  </div>
                )}

                <div
                  className={`p-3 rounded-2xl max-w-[82%] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-none shadow-md'
                      : 'bg-gray-800/90 text-gray-200 rounded-bl-none border border-white/5'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5 items-center text-xs text-gray-400">
                <div className="w-6 h-6 rounded-full bg-indigo-600/40 flex items-center justify-center flex-shrink-0 border border-indigo-500/30">
                  <Bot className="w-3.5 h-3.5 text-indigo-300" />
                </div>
                <div className="p-3 rounded-2xl bg-gray-800/90 text-gray-300 border border-white/5 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  <span>Checking event data...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions pills */}
          <div className="px-3 py-2 bg-black/40 border-t border-white/5 flex gap-1.5 overflow-x-auto no-scrollbar">
            {suggestedQuestions.map((sq, i) => (
              <button
                key={i}
                onClick={() => handleSend(sq)}
                className="text-[11px] whitespace-nowrap px-2.5 py-1 rounded-full bg-white/5 hover:bg-indigo-600/30 text-gray-300 hover:text-indigo-200 border border-white/10 transition-colors flex-shrink-0"
              >
                {sq}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-gray-900/90 border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about this event..."
              className="flex-1 px-3.5 py-2 text-xs rounded-xl glass-input text-gray-100 placeholder-gray-500"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!query.trim() || loading}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default AiAssistantModal;
