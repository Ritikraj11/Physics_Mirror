const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Attendance = require('../models/Attendance');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'PhysicsMirror_SuperSecret_Jwt_Token_2026_SecureKey',
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );
};

// @desc    Universal Login (Admin, Faculty, Student)
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { identifier, email, studentId, facultyId, mobile, password, role } = req.body;

    // Strict validation to prevent NoSQL query injection
    if (typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials format',
      });
    }

    const rawKey = identifier || email || studentId || facultyId || mobile;
    if (!rawKey || typeof rawKey !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid login identifier (Email/ID/Phone) and password',
      });
    }

    const loginKey = rawKey.trim();

    if (!loginKey || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide login identifier (Email/ID/Phone) and password',
      });
    }

    const criteria = [
      { email: loginKey.toLowerCase() },
      { studentId: loginKey },
      { facultyId: loginKey },
      { phone: loginKey },
    ];

    const query = { $or: criteria };
    if (role && typeof role === 'string') {
      query.role = role.trim();
    }

    const user = await User.findOne(query).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found in database.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password. Please check and try again.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Contact Physics Mirror Admin.',
      });
    }

    // Reset rate limiter on successful authentication
    if (res.locals.resetRateLimit) {
      res.locals.resetRateLimit();
    }

    const token = generateToken(user._id);

    let profileData = null;
    if (user.role === 'student') {
      profileData = await Student.findOne({
        $or: [{ user: user._id }, { studentId: user.studentId }],
      }).populate('enrolledCourses.batch');
    } else if (user.role === 'faculty') {
      profileData = await Faculty.findOne({
        $or: [{ user: user._id }, { facultyId: user.facultyId }],
      }).populate('assignedBatches');
    }

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        facultyId: user.facultyId,
        phone: user.phone,
        avatar: user.avatar,
      },
      profile: profileData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let profile = null;
    if (user.role === 'student') {
      const orConditions = [{ user: user._id }];
      if (user.studentId) orConditions.push({ studentId: user.studentId });
      if (user.mobile) orConditions.push({ mobile: user.mobile });
      profile = await Student.findOne({ $or: orConditions }).populate('enrolledCourses.batch');

      if (profile) {
        // Calculate dynamic real attendance rate from recorded attendance
        const attendances = await Attendance.find({ 'records.student': profile._id });
        if (attendances.length === 0) {
          if (profile.attendanceRate !== 0) {
            profile.attendanceRate = 0;
            await Student.findByIdAndUpdate(profile._id, { attendanceRate: 0 }).catch(() => {});
          }
        } else {
          let presentOrLate = 0;
          let total = 0;
          attendances.forEach((att) => {
            const r = att.records.find((rec) => rec.student && rec.student.toString() === profile._id.toString());
            if (r) {
              total++;
              if (r.status === 'Present' || r.status === 'Late') presentOrLate++;
            }
          });
          const realRate = total > 0 ? Math.round((presentOrLate / total) * 100) : 0;
          if (profile.attendanceRate !== realRate) {
            profile.attendanceRate = realRate;
            await Student.findByIdAndUpdate(profile._id, { attendanceRate: realRate }).catch(() => {});
          }
        }

        // Clean legacy mock test score
        if (profile.testAverage === 82) {
          profile.testAverage = 0;
          await Student.findByIdAndUpdate(profile._id, { testAverage: 0 }).catch(() => {});
        }
      }
    } else if (user.role === 'faculty') {
      profile = await Faculty.findOne({
        $or: [{ user: user._id }, { facultyId: user.facultyId }],
      }).populate('assignedBatches');
    }

    res.status(200).json({
      success: true,
      user,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new admin user (Restricted to authenticated Super Admin)
// @route   POST /api/auth/create-admin
// @access  Private (Admin only)
const createAdminUser = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password for the new admin account.',
      });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Admin password must be at least 6 characters long.',
      });
    }

    if (typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: `An account with email ${cleanEmail} already exists in the system.`,
      });
    }

    const newAdmin = await User.create({
      name: (name && typeof name === 'string' && name.trim()) || 'Institute Administrator',
      email: cleanEmail,
      password,
      role: 'admin',
      phone: (phone && typeof phone === 'string' && phone.trim()) || '',
      isActive: true,
    });

    res.status(201).json({
      success: true,
      data: {
        _id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role,
        phone: newAdmin.phone,
      },
      message: 'New admin account created successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  getMe,
  updatePassword,
  createAdminUser,
};
