import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, GraduationCap, Shield, UserCheck, Phone, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handlePortalRedirect = () => {
    if (user.role === 'admin') navigate('/admin');
    else if (user.role === 'faculty') navigate('/faculty');
    else navigate('/student');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0c2356] text-white shadow-md border-b border-[#163b96]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">

          {/* Brand Logo & Title */}
          <Link to="/" className="flex items-center space-x-3 group flex-shrink-0">
            <div className="relative w-11 h-11 rounded-full bg-white p-1 shadow-md flex items-center justify-center transition-transform group-hover:scale-105 overflow-hidden border border-slate-100">
              <img
                src="/logo.png?v=3"
                alt="Physics Mirror Logo"
                className="w-full h-full object-contain rounded-full"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/logo.jpg?v=3';
                }}
              />
            </div>
            <div className="whitespace-nowrap">
              <div className="flex items-center text-lg sm:text-xl font-black tracking-tight leading-none">
                <span className="text-white">PHYSICS</span>
                <span className="text-[#ffc700] ml-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">MIRROR</span>
              </div>
              <p className="text-[10px] sm:text-[11px] font-semibold tracking-widest text-sky-200 uppercase mt-0.5">
                PREMIER INSTITUTE
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-4 xl:space-x-6 text-xs xl:text-sm font-medium whitespace-nowrap">
            <Link to="/" className="text-white hover:text-[#ffc700] transition">
              Home
            </Link>
            <a href="#about" className="text-sky-100 hover:text-[#ffc700] transition">
              About Us
            </a>
            <a href="#courses" className="text-sky-100 hover:text-[#ffc700] transition">
              Courses
            </a>
            <a href="#batches" className="text-sky-100 hover:text-[#ffc700] transition">
              Batches
            </a>
            <a href="#faculty" className="text-sky-100 hover:text-[#ffc700] transition">
              Arun Sir
            </a>
            <a href="#events" className="text-sky-100 hover:text-[#ffc700] transition">
              Events
            </a>
            <a href="#visit" className="text-[#ffc700] font-semibold hover:text-white transition">
              Visit
            </a>
            <a href="#contact" className="text-sky-100 hover:text-[#ffc700] transition">
              Contact
            </a>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden lg:flex items-center space-x-2 flex-shrink-0 whitespace-nowrap">
            {user ? (
              <div className="flex items-center space-x-2.5">
                <button
                  onClick={handlePortalRedirect}
                  className="px-4 py-2 bg-[#ffc700] hover:bg-[#eeb900] text-[#0c2356] font-bold text-xs xl:text-sm rounded-full shadow-md transition flex items-center space-x-1.5"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>My Portal ({user.role})</span>
                </button>
                <button
                  onClick={logout}
                  className="px-3 py-2 text-xs font-semibold text-sky-200 hover:text-white border border-sky-400/30 hover:border-white rounded-full transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login?role=student"
                  className="px-3.5 py-2 bg-[#ffc700] hover:bg-[#eeb900] text-[#0c2356] font-bold text-xs rounded-full shadow transition flex items-center space-x-1.5 active:scale-95"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Student Login</span>
                </Link>
                <Link
                  to="/login?role=faculty"
                  className="px-3 py-2 bg-[#163b96] hover:bg-[#1f4ebb] text-white font-medium text-xs rounded-full border border-sky-400/30 transition flex items-center space-x-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5 text-[#ffc700]" />
                  <span>Faculty</span>
                </Link>
                <Link
                  to="/login?role=admin"
                  className="px-3 py-2 bg-[#081738] hover:bg-[#0c2356] text-white font-medium text-xs rounded-full border border-sky-400/30 transition flex items-center space-x-1.5"
                >
                  <Shield className="w-3.5 h-3.5 text-[#ffc700]" />
                  <span>Admin</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-[#143888] text-white hover:bg-[#1a47ac] focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer (Matches WhatsApp Image 2026-11-08 at 9.13.20 AM.jpeg exactly!) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] h-[100dvh] bg-[#0c2356]/98 backdrop-blur-md flex flex-col p-5 pb-8 overflow-y-auto overscroll-contain animate-in slide-in-from-right duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-sky-800/60 flex-shrink-0">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full bg-white p-1 overflow-hidden shadow-md flex items-center justify-center">
                <img
                  src="/logo.png?v=3"
                  alt="PM"
                  className="w-full h-full object-contain rounded-full"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/logo.jpg?v=3';
                  }}
                />
              </div>
              <div>
                <div className="text-xl font-black text-white">
                  PHYSICS <span className="text-[#ffc700]">MIRROR</span>
                </div>
                <div className="text-xs font-semibold text-sky-200">PREMIER INSTITUTE</div>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-full bg-sky-950/60 text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex flex-col space-y-1.5 py-4 text-base font-medium flex-shrink-0">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[#ffc700] py-2 px-3 rounded-lg bg-sky-900/40"
            >
              Home
            </Link>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="text-white hover:text-[#ffc700] py-2 px-3"
            >
              About Us
            </a>
            <a
              href="#courses"
              onClick={() => setMobileMenuOpen(false)}
              className="text-white hover:text-[#ffc700] py-2 px-3"
            >
              Courses
            </a>
            <a
              href="#batches"
              onClick={() => setMobileMenuOpen(false)}
              className="text-white hover:text-[#ffc700] py-2 px-3"
            >
              Batches (6 Timings)
            </a>
            <a
              href="#faculty"
              onClick={() => setMobileMenuOpen(false)}
              className="text-white hover:text-[#ffc700] py-2 px-3"
            >
              Arun Sir (Faculty)
            </a>
            <a
              href="#events"
              onClick={() => setMobileMenuOpen(false)}
              className="text-white hover:text-[#ffc700] py-2 px-3"
            >
              Events & Videos
            </a>
            <a
              href="#visit"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[#ffc700] font-bold hover:text-white py-2 px-3 bg-white/5 rounded-lg"
            >
              Visit Institute (Jhajha)
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="text-white hover:text-[#ffc700] py-2 px-3"
            >
              Contact Us
            </a>
          </nav>

          <div className="mt-auto space-y-2.5 pt-4 border-t border-sky-800/60 flex-shrink-0">
            {user ? (
              <>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handlePortalRedirect();
                  }}
                  className="w-full py-3.5 bg-[#ffc700] text-[#0c2356] font-bold rounded-2xl flex items-center justify-center space-x-2 shadow-lg"
                >
                  <GraduationCap className="w-5 h-5" />
                  <span>Go to My Dashboard ({user.role})</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full py-3 bg-red-600/80 text-white font-semibold rounded-2xl"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login?role=student"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 bg-[#ffc700] text-[#0c2356] font-bold rounded-2xl flex items-center justify-center space-x-2 shadow-lg"
                >
                  <GraduationCap className="w-5 h-5" />
                  <span>Student Login</span>
                </Link>
                <Link
                  to="/login?role=faculty"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 bg-[#163b96] border border-sky-400/40 text-white font-semibold rounded-2xl flex items-center justify-center space-x-2"
                >
                  <UserCheck className="w-5 h-5 text-[#ffc700]" />
                  <span>Faculty Login</span>
                </Link>
                <Link
                  to="/login?role=admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 bg-[#081738] border border-sky-400/30 text-white font-semibold rounded-2xl flex items-center justify-center space-x-2"
                >
                  <Shield className="w-5 h-5 text-[#ffc700]" />
                  <span>Admin Login</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

