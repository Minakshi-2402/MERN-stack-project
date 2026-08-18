import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';
import AiGeneratorModal from '../components/AiGeneratorModal';
import {
  Sparkles,
  Save,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Users,
  Shield,
  HelpCircle,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Check,
} from 'lucide-react';

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: 'Technology',
    date: '',
    time: '',
    venue: '',
    address: '',
    totalSeats: 100,
    ticketPrice: 0,
    description: '',
    faqs: [],
    rules: [],
  });

  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');
  const [newRule, setNewRule] = useState('');

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiMode, setAiMode] = useState('description');

  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await eventService.getMyEvents();
        if (res.data?.success) {
          const current = res.data.events.find((e) => e._id === id);
          if (current) {
            setFormData({
              title: current.title || '',
              category: current.category || 'Technology',
              date: current.date || '',
              time: current.time || '',
              venue: current.venue || '',
              address: current.address || '',
              totalSeats: current.totalSeats || 100,
              ticketPrice: current.ticketPrice || 0,
              description: current.description || '',
              faqs: current.faqs || [],
              rules: current.rules || [],
            });
          } else {
            setError('Event not found or unauthorized to edit');
          }
        }
      } catch (err) {
        setError('Error fetching event data');
      } finally {
        setInitialLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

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
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await eventService.updateEvent(id, formData);
      if (response.data?.success) {
        setSuccess('Event updated successfully!');
        setTimeout(() => navigate('/dashboard'), 1000);
      } else {
        setError(response.data?.message || 'Update failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating event');
    } finally {
      setSaving(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-sm text-gray-400">Loading event editor...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-3xl font-extrabold text-white">Edit Event Details</h1>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/50 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Event Title *
              </label>
              <input
                type="text"
                required
                name="title"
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

          {/* Description */}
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
                <span>Enhance with AI</span>
              </button>
            </div>
            <textarea
              required
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="w-full p-3 text-xs rounded-xl glass-input text-white leading-relaxed"
            />
          </div>
        </div>

        {/* Schedule & Location */}
        <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Date *
              </label>
              <input
                type="text"
                required
                name="date"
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
                value={formData.address}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2 text-xs rounded-xl glass-input text-white"
              />
            </div>
          </div>
        </div>

        {/* Capacity & Price */}
        <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Total Allocated Seats *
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
                value={formData.ticketPrice}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2 text-xs rounded-xl glass-input text-white"
              />
            </div>
          </div>
        </div>

        {/* Action button */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-xl shadow-indigo-600/30 transition-all disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save & Update Event</span>
              </>
            )}
          </button>
        </div>
      </form>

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

export default EditEvent;
