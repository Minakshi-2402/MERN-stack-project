import React, { useState } from 'react';
import { aiService } from '../services/api';
import {
  Sparkles,
  X,
  Loader2,
  Check,
  RefreshCw,
  HelpCircle,
  FileText,
} from 'lucide-react';

const AiGeneratorModal = ({ isOpen, onClose, mode, eventData, onApply }) => {
  const [loading, setLoading] = useState(false);
  const [keywords, setKeywords] = useState('');
  const [tone, setTone] = useState('exciting and professional');
  const [generatedResult, setGeneratedResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const isDescriptionMode = mode === 'description';

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);

    try {
      if (isDescriptionMode) {
        const response = await aiService.generateDescription({
          title: eventData.title,
          category: eventData.category,
          keywords,
          tone,
        });
        if (response.data?.success) {
          setGeneratedResult(response.data.description);
        }
      } else {
        const response = await aiService.generateFaq({
          title: eventData.title,
          date: eventData.date,
          time: eventData.time,
          venue: eventData.venue,
          address: eventData.address,
          ticketPrice: eventData.ticketPrice,
          rules: eventData.rules,
          category: eventData.category,
        });
        if (response.data?.success) {
          setGeneratedResult(response.data.faqs);
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to generate content with AI. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (generatedResult) {
      onApply(generatedResult);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-lg glass-panel rounded-2xl border border-indigo-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-indigo-900/80 to-purple-900/80 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {isDescriptionMode ? 'AI Event Description Studio' : 'AI Event FAQ Generator'}
              </h3>
              <p className="text-[11px] text-indigo-200">
                Supercharge your event with smart copy
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          {/* Context Banner */}
          <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-gray-300">
            <p className="font-semibold text-white mb-0.5">
              Event Context: <span className="text-indigo-300">{eventData.title || 'Untitled Event'}</span>
            </p>
            <p className="text-[11px] text-gray-400">
              {eventData.category || 'General'} • {eventData.venue || 'Venue TBA'}
            </p>
          </div>

          {/* Form Controls for Description Mode */}
          {isDescriptionMode && (
            <div className="space-y-3">
              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Key Highlights / Keywords (Comma separated)
                </label>
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="e.g. Coding competition, robotics battle, networking, free lunch"
                  className="w-full px-3.5 py-2 rounded-xl glass-input text-gray-100 placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">
                  Tone of Voice
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl glass-input text-gray-100 bg-gray-900"
                >
                  <option value="exciting and professional">Exciting & Professional</option>
                  <option value="exclusive and prestigious">Exclusive & VIP</option>
                  <option value="fun, energetic, and youth-focused">Energetic & Fun</option>
                  <option value="concise and direct">Concise & Direct</option>
                </select>
              </div>
            </div>
          )}

          {/* Form Controls for FAQ Mode */}
          {!isDescriptionMode && (
            <div className="text-gray-300 space-y-2 text-[11px]">
              <p>
                The AI will use your event's Date ({eventData.date || 'TBA'}), Time ({eventData.time || 'TBA'}), Venue ({eventData.venue || 'TBA'}), and Ticket Price (₹{eventData.ticketPrice || 0}) to construct 4-5 relevant FAQs for your attendees.
              </p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs">
              {error}
            </div>
          )}

          {/* Output Preview */}
          {generatedResult && (
            <div className="mt-4 p-4 rounded-xl bg-gray-900/90 border border-indigo-500/30 space-y-2">
              <div className="flex items-center justify-between text-indigo-300 font-semibold mb-1">
                <span>AI Generated Preview:</span>
                <span className="text-[10px] text-gray-400">Ready to apply</span>
              </div>

              {isDescriptionMode ? (
                <textarea
                  value={generatedResult}
                  onChange={(e) => setGeneratedResult(e.target.value)}
                  rows={6}
                  className="w-full p-2.5 rounded-lg bg-black/40 border border-white/10 text-gray-200 text-xs leading-relaxed focus:outline-none focus:border-indigo-500"
                />
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {generatedResult.map((faq, idx) => (
                    <div key={idx} className="p-2 rounded-lg bg-white/5 border border-white/5">
                      <p className="font-semibold text-white">Q: {faq.question}</p>
                      <p className="text-gray-400 mt-0.5">A: {faq.answer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-gray-950 border-t border-white/10 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-indigo-300 bg-indigo-950/60 hover:bg-indigo-900/80 border border-indigo-500/30 rounded-xl transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{generatedResult ? 'Regenerate' : 'Generate with AI'}</span>
                </>
              )}
            </button>

            {generatedResult && (
              <button
                onClick={handleApply}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Apply to Event</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiGeneratorModal;
