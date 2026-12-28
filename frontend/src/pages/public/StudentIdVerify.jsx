import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Phone,
  BookOpen,
  Clock,
  User,
  Calendar,
  MapPin,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import api from '../../services/api';

const StudentIdVerify = () => {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const verify = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/students/verify/${encodeURIComponent(studentId)}?format=json`);
        if (res.data?.success) {
          setStudent(res.data.data);
        } else {
          setError('Student ID not found');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to verify Student ID');
      } finally {
        setLoading(false);
      }
    };

    if (studentId) verify();
  }, [studentId]);

  const avatarFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    student?.name || 'Student'
  )}&background=0c2356&color=ffc700&bold=true&size=256`;

  return (
    <div className="min-h-screen bg-[#f4f7fc] flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-4">
        {/* Top Institute Brand Header */}
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-full bg-white p-1 shadow border border-slate-200 flex items-center justify-center">
              <img
                src="/logo.png?v=3"
                alt="Physics Mirror"
                className="w-full h-full object-contain rounded-full"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/logo.jpg?v=3';
                }}
              />
            </div>
            <div>
              <h1 className="text-base font-black text-[#0c2356] leading-none">
                PHYSICS <span className="text-[#f59e0b]">MIRROR</span>
              </h1>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                Official ID Verification
              </p>
            </div>
          </Link>

          <Link
            to="/"
            className="text-xs font-bold text-[#0c2356] hover:underline flex items-center space-x-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
        </div>

        {/* Verification Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-10 text-center space-y-2">
              <div className="w-8 h-8 border-4 border-[#0c2356] border-t-[#ffc700] rounded-full animate-spin mx-auto" />
              <p className="text-xs font-semibold text-slate-500">Verifying Student ID...</p>
            </div>
          ) : error || !student ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto border border-rose-200">
                <XCircle className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-black text-slate-900">Invalid Student ID</h2>
              <p className="text-xs text-slate-500">{error || 'No student record matched this QR code.'}</p>
            </div>
          ) : (
            <>
              {/* Verified Banner */}
              <div
                className={`px-6 py-4 text-white flex items-center justify-between ${
                  student.status === 'Active' ? 'bg-[#0c2356]' : 'bg-slate-700'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-[#ffc700]" />
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider">
                      {student.status === 'Active' ? 'Verified Active Student' : `Status: ${student.status}`}
                    </p>
                    <p className="text-[10px] text-sky-200 font-mono">{student.studentId}</p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center space-x-1 ${
                    student.status === 'Active'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-amber-500 text-slate-900'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{student.status || 'Active'}</span>
                </span>
              </div>

              {/* Student Profile Details */}
              <div className="p-6 space-y-5">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 rounded-2xl bg-slate-100 border-2 border-[#ffc700] overflow-hidden flex-shrink-0 shadow-sm">
                    <img
                      src={student.photo || avatarFallback}
                      alt={student.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = avatarFallback;
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xl font-black text-slate-900 truncate">{student.name}</h2>
                    <p className="text-xs font-bold text-[#163b96] mt-0.5">
                      Class / Target: {student.targetClass || '12th'}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5 text-[10px] font-bold">
                      {student.rollNo && (
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                          Roll: {student.rollNo}
                        </span>
                      )}
                      {student.seatNumber && (
                        <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-md">
                          Seat: {student.seatNumber}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2.5 text-xs">
                  {student.enrolledCourses?.length > 0 && (
                    <>
                      <div className="flex items-start space-x-2.5">
                        <BookOpen className="w-4 h-4 text-[#0c2356] mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Course</p>
                          <p className="font-bold text-slate-800">
                            {student.enrolledCourses[0].courseName ||
                              student.enrolledCourses[0].course?.name ||
                              'Physics Coaching'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-2.5">
                        <Clock className="w-4 h-4 text-[#163b96] mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Batch & Timing</p>
                          <p className="font-bold text-[#163b96]">
                            {student.enrolledCourses[0].batchName ||
                              student.enrolledCourses[0].batch?.name ||
                              'General Batch'}
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  {student.guardianName && (
                    <div className="flex items-start space-x-2.5">
                      <User className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Guardian</p>
                        <p className="font-semibold text-slate-800">{student.guardianName}</p>
                      </div>
                    </div>
                  )}

                  {student.mobile && (
                    <div className="flex items-start space-x-2.5">
                      <Phone className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Contact</p>
                        <p className="font-semibold text-slate-800">{student.mobile}</p>
                      </div>
                    </div>
                  )}

                  {student.admissionDate && (
                    <div className="flex items-start space-x-2.5">
                      <Calendar className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Admitted On</p>
                        <p className="font-semibold text-slate-800">
                          {new Date(student.admissionDate).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0c2356]" />
                    <span>Opposite Go Bazaar Shopping Mall, Purani Bazar, Jhajha, Bihar 811308</span>
                  </span>
                  <span className="font-bold text-[#0c2356]">Mentored by Arun Sir</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentIdVerify;
