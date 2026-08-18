import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';
import AiGeneratorModal from '../components/AiGeneratorModal';
import {
  Sparkles,
  PlusCircle,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Users,
  Shield,
  HelpCircle,
  ArrowRight,
  Loader2,
  AlertCircle,
  Eye,
} from 'lucide-react';

const CreateEvent = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: 'Technology',
    date: '25 September 2026',
    time: '10:00 AM',
    venue: 'College Auditorium',
    address: 'Aligarh, Uttar Pradesh',
    totalSeats: 200,
    ticketPrice: 500,
    description: '',
    faqs: [
      {
        question: 'When and where is the event taking place?',
        answer: 'The event is held on 25 September 2026 at College Auditorium.',
      },
      {
        question: 'How do I access the venue?',
        answer: 'Please show your digital pass with QR code at the entrance.',
      },
    ],
    rules: ['Please bring a valid ID along with your digital ticket.'],
  });

  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');
  const [newRule, setNewRule] = useState('');

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiMode, setAiMode] = useState('description'); // 'description' or 'faq'

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddFaq = () => {
    if (newFaqQ.trim() && newFaqA.trim()) {
      setFormData((prev) => ({
        ...prev,
        faqs: [...prev.faqs, { question: newFaqQ.trim(), answer: newFaqA.trim() }],
      }));
      setNewFaqQ('');
      setNewFaqA('');
    }
  };

  const handleRemoveFaq = (index) => {
    setFormData((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== index),
    }));
  };

  const handleAddRule = () => {
    if (newRule.trim()) {
      setFormData((prev) => ({
        ...prev,
        rules: [...prev.rules, newRule.trim()],
      }));
      setNewRule('');
    }
  };

  const handleRemoveRule = (index) => {
    setFormData((prev) => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== index),
    }));
  };

  const openAiGenerator = (mode) => {
    setAiMode(mode);
    setAiModalOpen(true);
  };

  const handleAiApply = (result) => {
    if (aiMode === 'description') {
      setFormData((prev) => ({ ...prev, description: result }));
    } else if (aiMode === 'faq') {
      setFormData((prev) => ({
        ...prev,
        faqs: Array.isArray(result) ? result : prev.faqs,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      setError('Please provide an event title and description');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await eventService.createEvent(formData);
      if (response.data?.success) {
        const createdEvent = response.data.event;
        navigate(`/dashboard`, {
          state: { newlyCreatedCode: createdEvent.eventCode },
        });
      } else {
        setError(response.data?.message || 'Failed to create event');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Server error creating event. Please check required fields.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Create Private Event</h1>
        <p className="text-xs text-gray-400 mt-1">
          Configure details, leverage AI tools, and generate your isolated private invite link.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Form Builder */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Basic Information */}
            <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-indigo-300">
                1. Event Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    name="title"
                    placeholder="e.g. College Tech Fest 2026"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs rounded-xl glass-input text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-xs rounded-xl glass-input text-white bg-gray-900"
                  >
                    <option value="Technology">Technology</option>
                    <option value="Conference">Conference</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Meetup">Private Meetup</option>
                    <option value="Music & Arts">Music & Arts</option>
                    <option value="Exclusive Party">Exclusive Party</option>
                  </select>
                </div>
              </div>

              {/* Description with AI Assistant button */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-gray-300">
                    Event Description *
                  </label>
                  <button
                    type="button"
                    onClick={() => openAiGenerator('description')}
                    className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 hover:underline"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Description with AI</span>
                  </button>
                </div>
                <textarea
                  required
                  rows={4}
                  name="description"
                  placeholder="Describe your event, keynote speakers, agendas..."
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full p-3 text-xs rounded-xl glass-input text-white leading-relaxed"
                />
              </div>
            </div>

            {/* Logistics & Timing */}
            <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-purple-300">
                2. Schedule & Venue
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="text"
                    required
                    name="date"
                    placeholder="e.g. 25 September 2026"
                    value={formData.date}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs rounded-xl glass-input text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Time *
                  </label>
                  <input
                    type="text"
                    required
                    name="time"
                    placeholder="e.g. 10:00 AM"
                    value={formData.time}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs rounded-xl glass-input text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Venue Name *
                  </label>
                  <input
                    type="text"
                    required
                    name="venue"
                    placeholder="e.g. College Auditorium"
                    value={formData.venue}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs rounded-xl glass-input text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Full Address *
                  </label>
                  <input
                    type="text"
                    required
                    name="address"
                    placeholder="e.g. Aligarh, Uttar Pradesh"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs rounded-xl glass-input text-white"
                  />
                </div>
              </div>
            </div>

            {/* Ticketing & Capacity */}
            <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-emerald-300">
                3. Seats & Pricing
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Total Available Seats *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    name="totalSeats"
                    value={formData.totalSeats}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs rounded-xl glass-input text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Ticket Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    name="ticketPrice"
                    placeholder="0 for free admission"
                    value={formData.ticketPrice}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs rounded-xl glass-input text-white"
                  />
                </div>
              </div>
            </div>

            {/* FAQs Builder */}
            <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider text-indigo-300">
                  4. Frequently Asked Questions (FAQs)
                </h3>
                <button
                  type="button"
                  onClick={() => openAiGenerator('faq')}
                  className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 hover:underline"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate FAQs with AI</span>
                </button>
              </div>

              {/* FAQ items list */}
              <div className="space-y-2">
                {formData.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">Q: {faq.question}</p>
                      <p className="text-gray-400 mt-1">A: {faq.answer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFaq(idx)}
                      className="p-1 text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add FAQ inputs */}
              <div className="p-3 rounded-xl bg-gray-900/60 border border-white/5 space-y-2">
                <input
                  type="text"
                  placeholder="Question (e.g. Is parking available?)"
                  value={newFaqQ}
                  onChange={(e) => setNewFaqQ(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg glass-input text-white"
                />
                <input
                  type="text"
                  placeholder="Answer"
                  value={newFaqA}
                  onChange={(e) => setNewFaqA(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg glass-input text-white"
                />
                <button
                  type="button"
                  onClick={handleAddFaq}
                  className="px-3 py-1 text-xs font-medium text-indigo-300 bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-500/20 rounded-lg transition-colors"
                >
                  + Add Custom FAQ
                </button>
              </div>
            </div>

            {/* Rules & Guidelines */}
            <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider text-pink-300">
                5. Guidelines & Rules
              </h3>

              <div className="space-y-2">
                {formData.rules.map((rule, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-xl bg-white/5 text-xs text-gray-200"
                  >
                    <span>• {rule}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveRule(idx)}
                      className="p-1 text-gray-500 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a guideline (e.g. Outside food not allowed)"
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg glass-input text-white"
                />
                <button
                  type="button"
                  onClick={handleAddRule}
                  className="px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/15 text-white rounded-lg"
                >
                  Add Rule
                </button>
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-8 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-xl shadow-indigo-600/30 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Publishing Private Event...</span>
                  </>
                ) : (
                  <>
                    <span>Publish Private Event</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Live Preview */}
        <div className="lg:col-span-4">
          <div className="sticky top-20">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
              <Eye className="w-4 h-4 text-indigo-400" />
              <span>Live Invitation Preview</span>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-indigo-500/20 shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                  {formData.category || 'Category'}
                </span>
                <span className="text-[10px] font-mono text-gray-400 bg-gray-900 px-2 py-0.5 rounded">
                  EVT-PREVIEW
                </span>
              </div>

              <h4 className="text-lg font-bold text-white mb-2">
                {formData.title || 'Your Event Title'}
              </h4>

              <div className="space-y-1 text-xs text-gray-300 mb-4">
                <p className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{formData.date || 'Event Date'} • {formData.time || 'Time'}</span>
                </p>
                <p className="flex items-center gap-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-pink-400 flex-shrink-0" />
                  <span>{formData.venue || 'Venue'}, {formData.address || 'Address'}</span>
                </p>
              </div>

              <p className="text-xs text-gray-400 line-clamp-3 mb-4 leading-relaxed">
                {formData.description || 'Event description preview will appear here as you type or generate using AI...'}
              </p>

              <div className="p-3 rounded-xl bg-white/5 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase block">Pass Price</span>
                  <span className="font-bold text-emerald-400 text-sm">
                    {formData.ticketPrice == 0 ? 'Free' : `₹${formData.ticketPrice}`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 uppercase block">Available Seats</span>
                  <span className="font-bold text-white text-sm">
                    {formData.totalSeats} seats
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Generator Modal */}
      <AiGeneratorModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        mode={aiMode}
        eventData={formData}
        onApply={handleAiApply}
      />
    </div>
  );
};

export default CreateEvent;
