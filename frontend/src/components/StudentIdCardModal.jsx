import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  QrCode,
  SlidersHorizontal,
  RotateCcw,
  ExternalLink,
  CheckCircle,
  Phone,
  User,
  MapPin,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';

const THEMES = {
  navy: {
    name: 'Classic Navy',
    headerBg: 'bg-[#0c2356]',
    accentText: 'text-[#ffc700]',
    accentBg: 'bg-[#ffc700]',
    accentBorder: 'border-[#ffc700]',
    badgeBg: 'bg-[#0c2356] text-[#ffc700]',
    pillBg: 'bg-sky-50 text-[#0c2356] border-sky-200',
    swatch: '#0c2356',
  },
  royal: {
    name: 'Royal Blue',
    headerBg: 'bg-[#163b96]',
    accentText: 'text-sky-300',
    accentBg: 'bg-sky-400',
    accentBorder: 'border-sky-400',
    badgeBg: 'bg-[#163b96] text-white',
    pillBg: 'bg-blue-50 text-[#163b96] border-blue-200',
    swatch: '#163b96',
  },
  emerald: {
    name: 'Emerald',
    headerBg: 'bg-emerald-900',
    accentText: 'text-emerald-300',
    accentBg: 'bg-emerald-400',
    accentBorder: 'border-emerald-400',
    badgeBg: 'bg-emerald-900 text-emerald-200',
    pillBg: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    swatch: '#064e3b',
  },
  slate: {
    name: 'Dark Slate',
    headerBg: 'bg-slate-900',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-400',
    accentBorder: 'border-amber-400',
    badgeBg: 'bg-slate-900 text-amber-400',
    pillBg: 'bg-slate-100 text-slate-900 border-slate-300',
    swatch: '#0f172a',
  },
};

const DEFAULT_PREFS = {
  theme: 'navy',
  orientation: 'portrait', // 'portrait' | 'landscape'
  session: '2026–27',
  cardLabel: 'STUDENT IDENTITY CARD',
  showMobile: true,
  showGuardian: true,
  showBatch: true,
  showRollSeat: true,
  showFooter: true,
};

const PREFS_STORAGE_KEY = 'pm_id_card_prefs';
const PUBLIC_BASE_URL = (import.meta.env.VITE_PUBLIC_URL || 'https://www.physicsmirror.co.in').replace(/\/+$/, '');

export const StudentIdCardContent = ({ student, inline = false, onClose, allowCustomize }) => {
  const { user } = useAuth();
  const canCustomize = allowCustomize !== undefined ? allowCustomize : user?.role === 'admin';

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFS_STORAGE_KEY);
      return saved ? { ...DEFAULT_PREFS, ...JSON.parse(saved) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });
  const [showCustomizer, setShowCustomizer] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }, [prefs]);

  if (!student) return null;

  const theme = THEMES[prefs.theme] || THEMES.navy;
  const studentKey = encodeURIComponent(student.studentId || student._id);
  const qrValue = `${PUBLIC_BASE_URL}/api/students/verify/${studentKey}`;
  const verifyPath = `/verify-id/${studentKey}`;

  const firstCourse = student.enrolledCourses?.[0] || {};
  const courseName = firstCourse.courseName || firstCourse.course?.name || 'Physics Coaching';
  const batchName = firstCourse.batchName || firstCourse.batch?.name || 'General Batch';
  const avatarFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    student.name || 'Student'
  )}&background=0c2356&color=ffc700&bold=true&size=256`;

  const togglePref = (key) => setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  const resetPrefs = () => setPrefs(DEFAULT_PREFS);

  return (
    <div className="space-y-4">
      {/* Top Action Bar (Hidden in print) */}
      <div className="bg-slate-100 px-5 py-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 border border-slate-200 print:hidden">
        <div className="flex items-center space-x-2">
          <QrCode className="w-4 h-4 text-[#0c2356]" />
          <span className="text-xs font-extrabold text-slate-800">
            Virtual Student ID Card • {student.studentId}
          </span>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {canCustomize && (
            <button
              type="button"
              onClick={() => setShowCustomizer((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 border transition ${
                showCustomizer
                  ? 'bg-[#0c2356] text-[#ffc700] border-[#0c2356]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showCustomizer ? 'Hide Customizer' : 'Customize Card'}</span>
            </button>
          )}

          <a
            href={verifyPath}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-[#0c2356] border border-slate-300 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Test QR Scan</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-1.5 bg-[#0c2356] text-white hover:bg-[#163b96] rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition"
          >
            <Printer className="w-3.5 h-3.5 text-[#ffc700]" />
            <span>Print / Save PDF</span>
          </button>

          {!inline && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className={`grid gap-6 ${canCustomize && showCustomizer ? 'lg:grid-cols-12 items-start' : 'grid-cols-1'}`}>
        {/* Customizer Sidebar (Admin only, Hidden in print) */}
        {canCustomize && showCustomizer && (
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4 text-xs print:hidden">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                Customize ID Card
              </span>
              <button
                type="button"
                onClick={resetPrefs}
                className="text-[11px] font-semibold text-slate-500 hover:text-[#0c2356] flex items-center space-x-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Theme Swatches */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Card Theme Color</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(THEMES).map(([key, t]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, theme: key }))}
                    className={`px-2.5 py-2 rounded-xl border text-left font-bold flex items-center space-x-2 transition ${
                      prefs.theme === key
                        ? 'border-[#0c2356] bg-white shadow-sm text-slate-900'
                        : 'border-slate-200 bg-white/60 text-slate-600 hover:bg-white'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <span className="truncate">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Orientation */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Card Layout</label>
              <div className="grid grid-cols-2 gap-2">
                {['portrait', 'landscape'].map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, orientation: dir }))}
                    className={`py-2 rounded-xl border font-bold capitalize transition ${
                      prefs.orientation === dir
                        ? 'bg-[#0c2356] text-[#ffc700] border-[#0c2356]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>
            </div>

            {/* Session & Card Label */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Academic Session</label>
                <input
                  type="text"
                  value={prefs.session}
                  onChange={(e) => setPrefs((p) => ({ ...p, session: e.target.value }))}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-[#0c2356]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Card Header Tag</label>
                <input
                  type="text"
                  value={prefs.cardLabel}
                  onChange={(e) => setPrefs((p) => ({ ...p, cardLabel: e.target.value }))}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-[#0c2356]"
                />
              </div>
            </div>

            {/* Visible Fields Toggles */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Visible Fields</label>
              <div className="space-y-1.5">
                {[
                  { key: 'showBatch', label: 'Course & Batch Timing' },
                  { key: 'showRollSeat', label: 'Roll No & Seat No' },
                  { key: 'showMobile', label: 'Student Mobile Number' },
                  { key: 'showGuardian', label: 'Guardian / Parent Name' },
                  { key: 'showFooter', label: 'Institute Address & Signature' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between px-2.5 py-1.5 bg-white rounded-lg border border-slate-200 cursor-pointer"
                  >
                    <span className="font-medium text-slate-700">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={prefs[item.key]}
                      onChange={() => togglePref(item.key)}
                      className="accent-[#0c2356] w-3.5 h-3.5"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Printable ID Card Preview Area */}
        <div
          className={`${
            canCustomize && showCustomizer ? 'lg:col-span-7' : 'col-span-1'
          } flex justify-center items-center py-2`}
        >
          <div id="printable-id-card" className="flex justify-center">
            {prefs.orientation === 'portrait' ? (
              /* ================= PORTRAIT VIRTUAL ID CARD ================= */
              <div className="w-[330px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
                {/* Header */}
                <div className={`${theme.headerBg} text-white px-5 pt-4 pb-6 relative overflow-hidden`}>
                  <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/10" />
                  <div className="flex items-center space-x-2.5 relative z-10">
                    <div className="w-10 h-10 rounded-full bg-white p-1 flex items-center justify-center shadow">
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
                      <h2 className="text-sm font-black tracking-wide leading-tight">
                        PHYSICS <span className={theme.accentText}>MIRROR</span>
                      </h2>
                      <p className="text-[9px] font-bold tracking-widest uppercase text-white/80">
                        {prefs.cardLabel || 'STUDENT IDENTITY CARD'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Photo overlapping header */}
                <div className="-mt-5 flex flex-col items-center px-5 relative z-10">
                  <div
                    className={`w-24 h-24 rounded-2xl bg-white p-1 shadow-lg border-2 ${theme.accentBorder} overflow-hidden`}
                  >
                    <img
                      src={student.photo || avatarFallback}
                      alt={student.name}
                      className="w-full h-full object-cover rounded-xl"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = avatarFallback;
                      }}
                    />
                  </div>

                  <h3 className="mt-2.5 text-lg font-black text-slate-900 text-center leading-tight">
                    {student.name}
                  </h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold font-mono ${theme.badgeBg}`}>
                      {student.studentId}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {student.targetClass || '12th'}
                    </span>
                  </div>
                </div>

                {/* Student Info + QR Code */}
                <div className="px-5 py-4 space-y-3 flex-1">
                  <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80 space-y-1.5 text-[11px]">
                    {prefs.showRollSeat && (
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-semibold">Roll / Seat:</span>
                        <span className="font-bold text-slate-800">
                          {student.rollNo || '—'} {student.seatNumber ? `• Seat ${student.seatNumber}` : ''}
                        </span>
                      </div>
                    )}
                    {prefs.showBatch && (
                      <>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-500 font-semibold flex-shrink-0">Course:</span>
                          <span className="font-bold text-slate-800 text-right truncate">{courseName}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-500 font-semibold flex-shrink-0">Batch:</span>
                          <span className="font-bold text-[#163b96] text-right truncate">{batchName}</span>
                        </div>
                      </>
                    )}
                    {prefs.showMobile && (
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-semibold">Mobile:</span>
                        <span className="font-bold text-slate-800">{student.mobile || '—'}</span>
                      </div>
                    )}
                    {prefs.showGuardian && student.guardianName && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 font-semibold flex-shrink-0">Guardian:</span>
                        <span className="font-bold text-slate-800 text-right truncate">
                          {student.guardianName}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Session:</span>
                      <span className="font-bold text-slate-800">{prefs.session}</span>
                    </div>
                  </div>

                  {/* QR Verification Block */}
                  <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-2.5 shadow-sm">
                    <div className="p-1.5 bg-white rounded-xl border border-slate-100">
                      <QRCodeSVG value={qrValue} size={74} level="M" includeMargin={false} />
                    </div>
                    <div className="flex-1 pl-3 space-y-1">
                      <div className="flex items-center space-x-1 text-emerald-700 text-[10px] font-extrabold uppercase">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Scan to Verify</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-snug">
                        Scan QR code to view live verified student details & batch status.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                {prefs.showFooter && (
                  <div className={`${theme.headerBg} text-white px-4 py-2.5 flex items-center justify-between text-[9px]`}>
                    <div>
                      <p className="font-bold text-white/90">Purani Bazar, Jhajha, Bihar 811308</p>
                      <p className="text-white/70">Helpline: +91 87339 12347</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-extrabold ${theme.accentText}`}>ARUN SIR</p>
                      <p className="text-white/70">Director Signature</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ================= LANDSCAPE VIRTUAL ID CARD ================= */
              <div className="w-[480px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
                {/* Header */}
                <div className={`${theme.headerBg} text-white px-5 py-3 flex items-center justify-between`}>
                  <div className="flex items-center space-x-2.5">
                    <div className="w-9 h-9 rounded-full bg-white p-1 flex items-center justify-center shadow">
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
                      <h2 className="text-sm font-black tracking-wide leading-tight">
                        PHYSICS <span className={theme.accentText}>MIRROR</span>
                      </h2>
                      <p className="text-[9px] font-bold tracking-widest uppercase text-white/80">
                        {prefs.cardLabel || 'STUDENT IDENTITY CARD'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
                    Session {prefs.session}
                  </span>
                </div>

                {/* Body */}
                <div className="p-4 flex items-center space-x-4">
                  {/* Left: Photo */}
                  <div className="flex flex-col items-center space-y-1.5 flex-shrink-0">
                    <div
                      className={`w-24 h-24 rounded-2xl bg-white p-1 shadow border-2 ${theme.accentBorder} overflow-hidden`}
                    >
                      <img
                        src={student.photo || avatarFallback}
                        alt={student.name}
                        className="w-full h-full object-cover rounded-xl"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = avatarFallback;
                        }}
                      />
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold font-mono ${theme.badgeBg}`}>
                      {student.studentId}
                    </span>
                  </div>

                  {/* Middle: Details */}
                  <div className="flex-1 min-w-0 space-y-1 text-[11px]">
                    <h3 className="text-base font-black text-slate-900 truncate">{student.name}</h3>
                    <p className="text-[10px] font-bold text-emerald-700">
                      Target: {student.targetClass || '12th'}
                      {prefs.showRollSeat && student.rollNo ? ` • Roll: ${student.rollNo}` : ''}
                    </p>
                    {prefs.showBatch && (
                      <>
                        <p className="text-slate-600 truncate">
                          <strong className="text-slate-800">Course:</strong> {courseName}
                        </p>
                        <p className="text-[#163b96] font-semibold truncate">
                          <strong className="text-slate-800">Batch:</strong> {batchName}
                        </p>
                      </>
                    )}
                    {prefs.showMobile && (
                      <p className="text-slate-600">
                        <strong className="text-slate-800">Mobile:</strong> {student.mobile || '—'}
                      </p>
                    )}
                    {prefs.showGuardian && student.guardianName && (
                      <p className="text-slate-600 truncate">
                        <strong className="text-slate-800">Guardian:</strong> {student.guardianName}
                      </p>
                    )}
                  </div>

                  {/* Right: QR Code */}
                  <div className="flex flex-col items-center justify-center bg-slate-50 p-2 rounded-2xl border border-slate-200 flex-shrink-0">
                    <QRCodeSVG value={qrValue} size={78} level="M" includeMargin={false} />
                    <span className="text-[8px] font-extrabold text-emerald-700 uppercase mt-1">
                      Scan to Verify
                    </span>
                  </div>
                </div>

                {/* Footer */}
                {prefs.showFooter && (
                  <div className="bg-slate-50 border-t border-slate-200 px-5 py-2 flex items-center justify-between text-[9px] text-slate-600">
                    <span>Opposite Go Bazaar Shopping Mall, DSM College Road, Purani Bazar, Jhajha, Bihar 811308 • +91 87339 12347</span>
                    <span className="font-extrabold text-[#0c2356]">ARUN SIR (Director)</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StudentIdCardModal = ({ isOpen, onClose, student }) => {
  if (!isOpen || !student) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full p-5 border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        <StudentIdCardContent student={student} onClose={onClose} />
      </div>
    </div>
  );
};

export default StudentIdCardModal;
