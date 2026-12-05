import React, { useState, useEffect } from 'react';
import {
  Award,
  Plus,
  Edit2,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  Trophy,
  UploadCloud,
} from 'lucide-react';
import api from '../../services/api';

const DEFAULT_FORM = {
  name: '',
  rollNumber: '',
  photo: '',
  rankOrScore: '',
  examOrBatch: 'Class 12th Board',
  year: new Date().getFullYear().toString(),
};

const AdminToppers = () => {
  const [toppers, setToppers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTopper, setEditingTopper] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchToppers();
  }, []);

  const fetchToppers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/toppers', { params: { _t: Date.now() } });
      setToppers(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load toppers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo size exceeds 5MB limit.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 500;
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
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        setFormData((prev) => ({ ...prev, photo: compressed }));
      };
      img.onerror = () => {
        setFormData((prev) => ({ ...prev, photo: reader.result }));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const openCreateModal = () => {
    setError('');
    setEditingTopper(null);
    setFormData(DEFAULT_FORM);
    setModalOpen(true);
  };

  const openEditModal = (topper) => {
    setError('');
    setEditingTopper(topper);
    setFormData({
      name: topper.name || '',
      rollNumber: topper.rollNumber || '',
      photo: topper.photo || '',
      rankOrScore: topper.rankOrScore || '',
      examOrBatch: topper.examOrBatch || '',
      year: topper.year || new Date().getFullYear().toString(),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (editingTopper) {
        const res = await api.put(`/toppers/${editingTopper._id}`, formData);
        if (res.data?.success) {
          setToppers((prev) =>
            prev.map((t) => (t._id === editingTopper._id ? res.data.data : t))
          );
          setSuccessMsg('Topper details updated on landing page!');
          setModalOpen(false);
          setEditingTopper(null);
          setFormData(DEFAULT_FORM);
          setTimeout(() => setSuccessMsg(''), 4000);
        }
      } else {
        const res = await api.post('/toppers', formData);
        if (res.data?.success) {
          setToppers((prev) => [res.data.data, ...prev]);
          setSuccessMsg('Topper added to landing page carousel!');
          setModalOpen(false);
          setFormData(DEFAULT_FORM);
          setTimeout(() => setSuccessMsg(''), 4000);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${editingTopper ? 'update' : 'add'} topper`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (topper) => {
    if (!window.confirm(`Remove topper "${topper.name}" (Roll: ${topper.rollNumber})?`)) return;
    try {
      const res = await api.delete(`/toppers/${topper._id}`);
      if (res.data?.success) {
        setToppers((prev) => prev.filter((t) => t._id !== topper._id));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete topper');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <Trophy className="w-7 h-7 text-[#ffc700]" />
            <span>Topper Students & Hall of Fame</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload, update, or remove topper students displayed in the Landing Page carousel
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 bg-[#0c2356] hover:bg-[#163b96] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center space-x-2 active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#ffc700]" />
          <span>+ Add Topper Student</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-bold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Toppers Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
          Loading toppers...
        </div>
      ) : toppers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
          <Award className="w-10 h-10 text-[#ffc700] mx-auto" />
          <p className="text-sm font-bold text-slate-800">No topper students added yet</p>
          <p className="text-xs text-slate-500">
            Click "+ Add Topper Student" to showcase your top performers on the main website.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {toppers.map((topper) => {
            const avatarFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
              topper.name || 'Topper'
            )}&background=0c2356&color=ffc700&bold=true&size=256`;

            return (
              <div
                key={topper._id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between p-5 text-center"
              >
                <div className="space-y-3">
                  <div className="relative w-24 h-24 mx-auto">
                    <div className="w-24 h-24 rounded-full border-3 border-[#ffc700] overflow-hidden shadow-md bg-slate-100">
                      <img
                        src={topper.photo || avatarFallback}
                        alt={topper.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = avatarFallback;
                        }}
                      />
                    </div>
                    <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#0c2356] text-[#ffc700] flex items-center justify-center shadow border-2 border-white">
                      <Trophy className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-black text-slate-900">{topper.name}</h3>
                    <p className="text-xs font-mono font-bold text-[#1967d2] mt-0.5">
                      Roll No: {topper.rollNumber}
                    </p>
                    {topper.rankOrScore && (
                      <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-extrabold">
                        {topper.rankOrScore}
                      </span>
                    )}
                    {(topper.examOrBatch || topper.year) && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        {[topper.examOrBatch, topper.year].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center space-x-2">
                  <button
                    onClick={() => openEditModal(topper)}
                    className="flex-1 py-1.5 px-3 bg-sky-50 hover:bg-[#0c2356] text-[#0c2356] hover:text-white border border-sky-200 rounded-lg text-xs font-bold flex items-center justify-center space-x-1 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(topper)}
                    className="py-1.5 px-3 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 rounded-lg text-xs font-bold flex items-center justify-center space-x-1 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Topper Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[#0c2356] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-[#ffc700]" />
                <h3 className="text-base font-bold">
                  {editingTopper ? 'Update Topper Student' : 'Add Topper Student'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setModalOpen(false);
                  setEditingTopper(null);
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

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Student Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Aarav Kumar"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Roll Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.rollNumber}
                  onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                  placeholder="e.g. PM-001 or Board Roll No"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356] font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Student Photo</label>
                <div className="flex items-center space-x-3">
                  {formData.photo && (
                    <div className="relative w-14 h-14 rounded-full border-2 border-[#ffc700] overflow-hidden flex-shrink-0 group">
                      <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, photo: '' }))}
                        className="absolute inset-0 bg-black/60 text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-[#0c2356] file:text-[#ffc700] cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Score / Rank (Optional)</label>
                  <input
                    type="text"
                    value={formData.rankOrScore}
                    onChange={(e) => setFormData({ ...formData, rankOrScore: e.target.value })}
                    placeholder="e.g. 98.4% / AIR 512"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Year (Optional)</label>
                  <input
                    type="text"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    placeholder="e.g. 2026"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Exam / Class (Optional)</label>
                <input
                  type="text"
                  value={formData.examOrBatch}
                  onChange={(e) => setFormData({ ...formData, examOrBatch: e.target.value })}
                  placeholder="e.g. Class 12th Board / JEE Mains / NEET"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#0c2356]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditingTopper(null);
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
                      ? editingTopper
                        ? 'Updating...'
                        : 'Saving...'
                      : editingTopper
                      ? 'Update Topper'
                      : 'Save Topper'}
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

export default AdminToppers;
