import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageSquare,
  Search,
  Phone,
  Mail,
  Clock,
  Trash2,
  RefreshCw,
  CheckCircle2,
  UserPlus,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';

const STATUS_STYLES = {
  New: 'bg-sky-100 text-[#0c2356] border-sky-200',
  Contacted: 'bg-amber-100 text-amber-900 border-amber-200',
  Admitted: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Closed: 'bg-slate-200 text-slate-700 border-slate-300',
};

const AdminEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/enquiries', { params: { _t: Date.now() } });
      setEnquiries(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch enquiries:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await api.put(`/enquiries/${id}`, { status: newStatus });
      if (res.data?.success) {
        setEnquiries((prev) =>
          prev.map((item) => (item._id === id ? { ...item, status: newStatus } : item))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update enquiry status');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete enquiry from "${item.name}" (${item.mobile})?`)) return;
    try {
      const res = await api.delete(`/enquiries/${item._id}`);
      if (res.data?.success) {
        setEnquiries((prev) => prev.filter((e) => e._id !== item._id));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete enquiry');
    }
  };

  const filtered = enquiries.filter((item) => {
    const matchesStatus = statusFilter === 'All' || (item.status || 'New') === statusFilter;
    if (!matchesStatus) return false;
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      item.name?.toLowerCase().includes(term) ||
      item.mobile?.toLowerCase().includes(term) ||
      item.email?.toLowerCase().includes(term) ||
      item.targetClass?.toLowerCase().includes(term) ||
      item.message?.toLowerCase().includes(term)
    );
  });

  const countByStatus = (st) => enquiries.filter((e) => (e.status || 'New') === st).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <MessageSquare className="w-7 h-7 text-[#0c2356]" />
            <span>Admission Enquiries</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track and follow up on prospective student enquiries submitted from the landing page
          </p>
        </div>

        <button
          onClick={fetchEnquiries}
          className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">TOTAL ENQUIRIES</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{enquiries.length}</h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-600">NEW LEADS</p>
          <h3 className="text-2xl font-black text-[#0c2356] mt-1">{countByStatus('New')}</h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600">CONTACTED</p>
          <h3 className="text-2xl font-black text-amber-700 mt-1">{countByStatus('Contacted')}</h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">ADMITTED</p>
          <h3 className="text-2xl font-black text-emerald-700 mt-1">{countByStatus('Admitted')}</h3>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name, mobile, class, or message..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#0c2356] outline-none transition"
          />
        </div>

        <div className="flex items-center space-x-1.5 flex-wrap gap-y-1.5">
          {['All', 'New', 'Contacted', 'Admitted', 'Closed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                statusFilter === st
                  ? 'bg-[#0c2356] text-[#ffc700] shadow'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">DATE</th>
                <th className="py-3 px-4">STUDENT / PARENT</th>
                <th className="py-3 px-4">CONTACT</th>
                <th className="py-3 px-4">CLASS & BATCH</th>
                <th className="py-3 px-4">MESSAGE</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading enquiries...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No enquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const status = item.status || 'New';
                  return (
                    <tr key={item._id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">{item.name}</td>
                      <td className="py-3 px-4 space-y-1">
                        <a
                          href={`tel:${item.mobile}`}
                          className="font-mono font-bold text-[#163b96] hover:underline flex items-center space-x-1"
                        >
                          <Phone className="w-3 h-3 text-emerald-600" />
                          <span>{item.mobile}</span>
                        </a>
                        {item.email && (
                          <p className="text-[11px] text-slate-500 flex items-center space-x-1">
                            <Mail className="w-3 h-3" />
                            <span>{item.email}</span>
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-sky-100 text-[#0c2356] font-bold text-[10px]">
                          {item.targetClass || '12th'}
                        </span>
                        <p className="text-[11px] text-slate-500 mt-1 flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{item.preferredBatchTime || 'Any'}</span>
                        </p>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs">
                        {item.message || <span className="text-slate-400 italic">No message</span>}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={status}
                          onChange={(e) => handleStatusChange(item._id, e.target.value)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold outline-none cursor-pointer ${
                            STATUS_STYLES[status] || STATUS_STYLES.New
                          }`}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Admitted">Admitted</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleDelete(item)}
                          title="Delete Enquiry"
                          className="p-1.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 rounded-lg transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminEnquiries;
