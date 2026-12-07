import React, { useState, useEffect, useCallback } from 'react';
import {
  AlertCircle,
  Search,
  Phone,
  CreditCard,
  RefreshCw,
  CheckCircle2,
  IndianRupee,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import CollectFeeModal from '../../components/CollectFeeModal';

const FacultyDuePayments = () => {
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [collectModalOpen, setCollectModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const loadDueStudents = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, bRes] = await Promise.all([
        api.get('/faculties/me/students', { params: { _t: Date.now() } }),
        api.get('/faculties/me/batches', { params: { _t: Date.now() } }),
      ]);
      setStudents(sRes.data?.data || []);
      setBatches(bRes.data?.data || []);
    } catch (err) {
      console.error('Failed to load due payment students:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDueStudents();
  }, [loadDueStudents]);

  const dueStudents = students
    .filter((s) => (s.pendingFee || 0) > 0)
    .filter((s) => {
      if (selectedBatch !== 'All') {
        const matchesBatch = s.enrolledCourses?.some(
          (ec) => (ec.batch?._id || ec.batch) === selectedBatch
        );
        if (!matchesBatch) return false;
      }
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        s.name?.toLowerCase().includes(term) ||
        s.studentId?.toLowerCase().includes(term) ||
        s.mobile?.toLowerCase().includes(term) ||
        s.rollNo?.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => (b.pendingFee || 0) - (a.pendingFee || 0));

  const totalPendingAmount = dueStudents.reduce((sum, s) => sum + (s.pendingFee || 0), 0);
  const totalPaidAmount = dueStudents.reduce((sum, s) => sum + (s.feePaid || 0), 0);

  const handleOpenCollect = (student) => {
    setSelectedStudent(student);
    setCollectModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <AlertCircle className="w-7 h-7 text-rose-600" />
            <span>Students with Due Payment</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track students with pending fee balances and collect payments directly
          </p>
        </div>

        <button
          onClick={loadDueStudents}
          className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              STUDENTS WITH DUE
            </p>
            <h3 className="text-2xl font-black text-[#0c2356] mt-1">{dueStudents.length}</h3>
          </div>
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-[#0c2356] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-500">
              TOTAL PENDING DUE
            </p>
            <h3 className="text-2xl font-black text-rose-600 mt-1">
              ₹{totalPendingAmount.toLocaleString('en-IN')}
            </h3>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              PAID SO FAR (DUE LIST)
            </p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">
              ₹{totalPaidAmount.toLocaleString('en-IN')}
            </h3>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Batch Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name, ID, roll no, or mobile..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:bg-white focus:ring-2 focus:ring-[#0c2356]"
          />
        </div>

        <select
          value={selectedBatch}
          onChange={(e) => setSelectedBatch(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
        >
          <option value="All">All Batches</option>
          {batches.map((b) => (
            <option key={b._id} value={b._id}>
              {b.timeSlot} {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* Due Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">STUDENT</th>
                <th className="py-3 px-4">STUDENT ID</th>
                <th className="py-3 px-4">BATCH</th>
                <th className="py-3 px-4">MOBILE</th>
                <th className="py-3 px-4">TOTAL FEE</th>
                <th className="py-3 px-4">PAID</th>
                <th className="py-3 px-4">PENDING DUE</th>
                <th className="py-3 px-4 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    Loading students with due payments...
                  </td>
                </tr>
              ) : dueStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-emerald-700 font-semibold">
                    All students have cleared their dues!
                  </td>
                </tr>
              ) : (
                dueStudents.map((stu) => {
                  const avatarFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    stu.name || 'Student'
                  )}&background=0c2356&color=ffc700&bold=true`;

                  return (
                    <tr key={stu._id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2.5">
                          <img
                            src={stu.photo || avatarFallback}
                            alt={stu.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200 flex-shrink-0"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = avatarFallback;
                            }}
                          />
                          <div>
                            <p className="font-bold text-slate-900">{stu.name}</p>
                            <p className="text-[10px] text-slate-500">{stu.targetClass || '12th'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#1967d2]">
                        {stu.studentId}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {stu.enrolledCourses?.[0]?.batchName || 'General Batch'}
                      </td>
                      <td className="py-3 px-4">
                        <a
                          href={`tel:${stu.mobile}`}
                          className="font-mono font-semibold text-[#163b96] hover:underline flex items-center space-x-1"
                        >
                          <Phone className="w-3 h-3 text-emerald-600" />
                          <span>{stu.mobile}</span>
                        </a>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">
                        ₹{(stu.totalFee || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-bold text-emerald-700">
                        ₹{(stu.feePaid || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-black">
                          ₹{(stu.pendingFee || 0).toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleOpenCollect(stu)}
                          className="px-3 py-1.5 bg-[#10b981] hover:bg-[#059669] text-white font-bold rounded-lg shadow-sm transition inline-flex items-center space-x-1"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Collect</span>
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

      {/* Collect Fee Modal */}
      <CollectFeeModal
        isOpen={collectModalOpen}
        onClose={() => {
          setCollectModalOpen(false);
          setSelectedStudent(null);
        }}
        onSuccess={() => loadDueStudents()}
        preselectedStudent={selectedStudent}
      />
    </div>
  );
};

export default FacultyDuePayments;
