import React, { useState, useEffect } from 'react';
import { QrCode } from 'lucide-react';
import api from '../../services/api';
import { StudentIdCardContent } from '../../components/StudentIdCardModal';

const StudentIdCard = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await api.get('/auth/me');
        if (res.data?.success && res.data?.profile) {
          setProfile(res.data.profile);
        }
      } catch (err) {
        console.error('Failed to load student profile for ID card:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="print:hidden">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
          <QrCode className="w-7 h-7 text-[#0c2356]" />
          <span>My Virtual ID Card</span>
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Customize, print, or scan your official Physics Mirror QR Identity Card
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-400">
          Loading your Virtual ID Card...
        </div>
      ) : !profile ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-rose-500">
          Unable to load student profile. Please contact Admin Desk.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5">
          <StudentIdCardContent student={profile} inline />
        </div>
      )}
    </div>
  );
};

export default StudentIdCard;
