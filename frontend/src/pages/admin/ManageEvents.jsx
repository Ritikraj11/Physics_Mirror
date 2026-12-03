import React, { useState, useEffect } from 'react';
import {
  Image as ImageIcon,
  Video,
  Youtube,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  X,
  AlertCircle,
  CheckCircle2,
  UploadCloud,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const extractYouTubeId = (url = '') => {
  const trimmed = String(url).trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) return match[1];
  }
  return '';
};

const DEFAULT_FORM = {
  title: '',
  description: '',
  mediaType: 'image', // 'image' | 'video' | 'youtube'
  mediaData: '',
  youtubeUrl: '',
  category: 'Campus Event',
  eventDate: new Date().toISOString().slice(0, 10),
};

const ManageEvents = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/events', { params: { _t: Date.now() } });
      setItems(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load event media:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError('Image size exceeds 8MB limit.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 1200;
        let { width, height } = img;
        if (width > height && width > MAX_DIM) {
          height = Math.round((height * MAX_DIM) / width);
          width = MAX_DIM;
        } else if (height >= width && height > MAX_DIM) {
          width = Math.round((width * MAX_DIM) / height);
          height = MAX_DIM;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        setFormData((prev) => ({ ...prev, mediaData: compressed }));
      };
      img.onerror = () => {
        setFormData((prev) => ({ ...prev, mediaData: reader.result }));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Direct video upload is limited to 4MB. For larger videos, paste a YouTube link or direct MP4 URL.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, mediaData: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const openEditModal = (item) => {
    setError('');
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      description: item.description || '',
      mediaType: item.mediaType || 'image',
      mediaData: item.mediaData || '',
      youtubeUrl: item.youtubeUrl || '',
      category: item.category || 'Campus Event',
      eventDate: item.eventDate
        ? new Date(item.eventDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (editingItem) {
        const res = await api.put(`/events/${editingItem._id}`, formData);
        if (res.data?.success) {
          setItems((prev) =>
            prev.map((item) => (item._id === editingItem._id ? res.data.data : item))
          );
          setSuccessMsg('Event post updated successfully!');
          setModalOpen(false);
          setEditingItem(null);
          setFormData(DEFAULT_FORM);
          setTimeout(() => setSuccessMsg(''), 4000);
        }
      } else {
        const res = await api.post('/events', formData);
        if (res.data?.success) {
          setItems((prev) => [res.data.data, ...prev]);
          setSuccessMsg('Posted to main website successfully!');
          setModalOpen(false);
          setFormData(DEFAULT_FORM);
          setTimeout(() => setSuccessMsg(''), 4000);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${editingItem ? 'update' : 'post'} event media`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (!isAdmin) return;
    if (!window.confirm(`Delete "${item.title}" from the main website?`)) return;

    try {
      const res = await api.delete(`/events/${item._id}`);
      if (res.data?.success) {
        setItems((prev) => prev.filter((i) => i._id !== item._id));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete event post');
    }
  };

  const filteredItems =
    filterType === 'All' ? items : items.filter((item) => item.mediaType === filterType);

  const previewYtId =
    formData.mediaType === 'youtube' ? extractYouTubeId(formData.youtubeUrl) : '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Events, Gallery & YouTube Videos
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Post event photos, short videos, and YouTube lecture links directly to the main Physics Mirror website
          </p>
        </div>

        <button
          onClick={() => {
            setError('');
            setEditingItem(null);
            setFormData(DEFAULT_FORM);
            setModalOpen(true);
          }}
          className="px-5 py-2.5 bg-[#0c2356] hover:bg-[#163b96] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center space-x-2 active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#ffc700]" />
          <span>+ Post Event / Video</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-bold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 flex-wrap gap-y-2">
          {[
            { id: 'All', label: `All (${items.length})` },
            { id: 'image', label: `Pictures (${items.filter((i) => i.mediaType === 'image').length})` },
            { id: 'video', label: `Videos (${items.filter((i) => i.mediaType === 'video').length})` },
            { id: 'youtube', label: `YouTube (${items.filter((i) => i.mediaType === 'youtube').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                filterType === tab.id
                  ? 'bg-[#0c2356] text-[#ffc700] shadow'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {!isAdmin && (
          <span className="text-[11px] text-slate-400 font-medium">
            Only Admin can delete published posts
          </span>
        )}
      </div>

      {/* Posts Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
          Loading event gallery...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No events or videos posted yet</p>
          <p className="text-xs text-slate-400">
            Click "+ Post Event / Video" to publish photos, videos, or YouTube links on the main website.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition"
            >
              <div>
                {/* Media Preview */}
                <div className="aspect-video bg-slate-900 relative overflow-hidden">
                  {item.mediaType === 'image' && (
                    <img
                      src={item.mediaData}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  {item.mediaType === 'video' && (
                    <video
                      src={item.mediaData}
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  )}
                  {item.mediaType === 'youtube' && (
                    <iframe
                      src={`https://www.youtube.com/embed/${item.youtubeEmbedId}`}
                      title={item.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )}

                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#0c2356]/90 text-[#ffc700] shadow">
                    {item.category || 'Event'}
                  </span>
                </div>

                {/* Details */}
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {new Date(item.eventDate || item.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </span>
                    <span className="uppercase font-bold text-[#163b96]">{item.mediaType}</span>
                  </div>

                  <h3 className="text-sm font-black text-slate-900 line-clamp-1">{item.title}</h3>
                  {item.description && (
                    <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">
                  Posted by <strong className="text-slate-800">{item.postedByName || 'Admin'}</strong>
                </span>

                {isAdmin && (
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => openEditModal(item)}
                      title="Edit Post"
                      className="p-1.5 bg-sky-50 hover:bg-[#0c2356] text-[#0c2356] hover:text-white border border-sky-200 rounded-lg transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      title="Delete Post"
                      className="p-1.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 rounded-lg transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Post Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[#0c2356] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold">
                {editingItem ? 'Update Event / Video Post' : 'Post to Main Website'}
              </h3>
              <button
                onClick={() => {
                  setModalOpen(false);
                  setEditingItem(null);
                }}
                className="p-1 rounded-lg hover:bg-white/10 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Media Type Selector */}
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">Media Type *</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'image', label: 'Event Picture', icon: ImageIcon },
                    { id: 'video', label: 'Upload Video', icon: Video },
                    { id: 'youtube', label: 'YouTube Link', icon: Youtube },
                  ].map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => {
                          setError('');
                          setFormData((prev) => ({
                            ...prev,
                            mediaType: type.id,
                            mediaData: '',
                            youtubeUrl: '',
                          }));
                        }}
                        className={`py-2.5 px-2 rounded-xl border font-bold flex flex-col items-center justify-center space-y-1 transition ${
                          formData.mediaType === type.id
                            ? 'bg-[#0c2356] text-[#ffc700] border-[#0c2356] shadow'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[11px]">{type.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Annual Felicitation Ceremony 2026 / Optics One-Shot"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                  >
                    <option value="Campus Event">Campus Event</option>
                    <option value="Class Lecture">Class Lecture</option>
                    <option value="Result Celebration">Result Celebration</option>
                    <option value="Physics Lab">Physics Lab</option>
                    <option value="Seminar">Seminar / Workshop</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Event Date</label>
                  <input
                    type="date"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                  />
                </div>
              </div>

              {/* Media Input */}
              {formData.mediaType === 'image' && (
                <div className="space-y-2">
                  <label className="block text-slate-700 font-bold">Upload Event Picture *</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#0c2356] file:text-[#ffc700] cursor-pointer"
                  />
                  {formData.mediaData && (
                    <img
                      src={formData.mediaData}
                      alt="Preview"
                      className="w-full h-36 object-cover rounded-xl border border-slate-200"
                    />
                  )}
                </div>
              )}

              {formData.mediaType === 'video' && (
                <div className="space-y-2">
                  <label className="block text-slate-700 font-bold">
                    Upload Video (MP4/WebM, max 4MB) or Paste Video URL *
                  </label>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/*"
                    onChange={handleVideoFileChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#0c2356] file:text-[#ffc700] cursor-pointer"
                  />
                  <input
                    type="url"
                    value={formData.mediaData.startsWith('data:') ? '' : formData.mediaData}
                    onChange={(e) => setFormData({ ...formData, mediaData: e.target.value })}
                    placeholder="Or paste direct MP4 video URL (https://...)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                  />
                  {formData.mediaData && (
                    <video
                      src={formData.mediaData}
                      controls
                      className="w-full h-36 rounded-xl border border-slate-200 bg-black"
                    />
                  )}
                </div>
              )}

              {formData.mediaType === 'youtube' && (
                <div className="space-y-2">
                  <label className="block text-slate-700 font-bold">YouTube Video Link *</label>
                  <input
                    type="url"
                    required
                    value={formData.youtubeUrl}
                    onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                  />
                  {previewYtId && (
                    <div className="aspect-video rounded-xl overflow-hidden border border-slate-200 bg-black">
                      <iframe
                        src={`https://www.youtube.com/embed/${previewYtId}`}
                        title="YouTube Preview"
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-slate-700 font-bold mb-1">Description / Caption</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief note about this event or lecture..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditingItem(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#0c2356] hover:bg-[#163b96] text-white font-bold rounded-xl shadow flex items-center space-x-1.5 disabled:opacity-60"
                >
                  <UploadCloud className="w-4 h-4 text-[#ffc700]" />
                  <span>
                    {submitting
                      ? editingItem
                        ? 'Updating...'
                        : 'Publishing...'
                      : editingItem
                      ? 'Update Post'
                      : 'Publish to Website'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageEvents;
