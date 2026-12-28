const Student = require('../models/Student');
const User = require('../models/User');
const Batch = require('../models/Batch');
const Course = require('../models/Course');
const Payment = require('../models/Payment');

const generateNextStudentId = async () => {
  const currentYear = new Date().getFullYear().toString().slice(-2);
  const prefix = `PM${currentYear}`;

  const lastStudent = await Student.findOne({ studentId: { $regex: `^${prefix}` } }).sort({ studentId: -1 });
  if (!lastStudent) return `${prefix}001`;

  const numericPart = parseInt(lastStudent.studentId.replace(prefix, ''), 10);
  const nextNum = isNaN(numericPart) ? 1 : numericPart + 1;
  return `${prefix}${nextNum.toString().padStart(3, '0')}`;
};

// @desc    Get all students with filters
// @route   GET /api/students
// @access  Private
const getStudents = async (req, res, next) => {
  try {
    const { search, course, batch, status, targetClass } = req.query;
    let query = {};

    if (status && status !== 'All') query.status = status;
    if (targetClass && targetClass !== 'All') query.targetClass = targetClass;
    if (course && course !== 'All') query['enrolledCourses.course'] = course;
    if (batch && batch !== 'All') query['enrolledCourses.batch'] = batch;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } },
      ];
    }

    const students = await Student.find(query)
      .populate('enrolledCourses.course', 'name code totalFee')
      .populate('enrolledCourses.batch', 'name timeSlot targetClass facultyName')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: students.length, data: students });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student details
// @route   GET /api/students/:id
// @access  Private
const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('enrolledCourses.course')
      .populate('enrolledCourses.batch')
      .populate('user', 'email role isActive');

    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const payments = await Payment.find({ student: student._id }).sort({ paymentDate: -1 });
    res.status(200).json({ success: true, data: { ...student.toObject(), payments } });
  } catch (error) {
    next(error);
  }
};

const escapeRegex = (str = '') => String(str).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findExistingStudentByIdentity = async ({ name, guardianName, mobile }) => {
  const cleanName = String(name || '').trim();
  const cleanGuardian = String(guardianName || '').trim();
  const cleanMobile = String(mobile || '').trim();

  if (!cleanName || !cleanGuardian || !cleanMobile) return null;

  const digitsOnly = cleanMobile.replace(/\D/g, '');
  const mobileConditions = [{ mobile: cleanMobile }, { guardianMobile: cleanMobile }];
  if (digitsOnly.length >= 10) {
    const last10 = digitsOnly.slice(-10);
    const mobileTailRegex = new RegExp(`${escapeRegex(last10)}$`);
    mobileConditions.push({ mobile: mobileTailRegex }, { guardianMobile: mobileTailRegex });
  }

  return Student.findOne({
    name: { $regex: `^\\s*${escapeRegex(cleanName)}\\s*$`, $options: 'i' },
    guardianName: { $regex: `^\\s*${escapeRegex(cleanGuardian)}\\s*$`, $options: 'i' },
    $or: mobileConditions,
  })
    .populate('enrolledCourses.course', 'name code totalFee')
    .populate('enrolledCourses.batch', 'name timeSlot targetClass facultyName');
};

// @desc    Detect existing student by Name + Father/Guardian Name + Mobile combined
// @route   POST /api/students/check-existing
// @access  Private (Admin)
const checkExistingStudent = async (req, res, next) => {
  try {
    const { name, guardianName, mobile } = req.body;
    if (!name || !guardianName || !mobile) {
      return res.status(200).json({ success: true, exists: false, data: null });
    }

    const match = await findExistingStudentByIdentity({ name, guardianName, mobile });
    res.status(200).json({
      success: true,
      exists: Boolean(match),
      data: match || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new student admission (New Admission Modal)
// @route   POST /api/students
// @access  Admin only
const createStudent = async (req, res, next) => {
  try {
    const {
      studentId,
      name,
      dob,
      gender,
      mobile,
      email,
      guardianName,
      guardianMobile,
      address,
      courseId,
      batchId,
      totalFee,
      admissionDate,
      customDuration,
      status,
      password,
      targetClass,
      photo,
      seatNumber,
    } = req.body;

    // Prevent duplicate student when Name + Father/Guardian Name + Mobile combined already exist
    if (name && guardianName && mobile) {
      const existingMatch = await findExistingStudentByIdentity({ name, guardianName, mobile });
      if (existingMatch) {
        return res.status(409).json({
          success: false,
          message: `Existing student detected (${existingMatch.studentId} - ${existingMatch.name}) with matching Name, Father's Name, and Mobile.`,
          existingStudent: existingMatch,
        });
      }
    }

    const generatedId = studentId || (await generateNextStudentId());
    const finalEmail = (email || `${generatedId.toLowerCase()}@physicsmirror.com`).toLowerCase();

    let user = await User.findOne({
      $or: [{ email: finalEmail }, { studentId: generatedId }],
    });

    if (!user) {
      user = await User.create({
        name,
        email: finalEmail,
        password: password || 'student123',
        role: 'student',
        studentId: generatedId,
        phone: mobile,
      });
    }

    let courseObj = null;
    let batchObj = null;
    if (courseId) courseObj = await Course.findById(courseId);
    if (batchId) batchObj = await Batch.findById(batchId);

    const numericTotalFee = totalFee ? Number(totalFee) : (courseObj ? courseObj.totalFee : 20000);

    const enrolledCourses = [];
    if (courseObj || batchObj) {
      enrolledCourses.push({
        course: courseObj ? courseObj._id : undefined,
        courseName: courseObj ? courseObj.name : 'Physics Mastery',
        batch: batchObj ? batchObj._id : undefined,
        batchName: batchObj ? `${batchObj.timeSlot} ${batchObj.name}` : 'Morning Batch',
        admissionDate: admissionDate || new Date(),
        feeAgreed: numericTotalFee,
        customDuration: customDuration || '',
      });
    }

    const student = await Student.create({
      studentId: generatedId,
      user: user._id,
      name,
      dob: dob || '',
      gender: gender || 'Male',
      mobile,
      email: finalEmail,
      guardianName: guardianName || '',
      guardianMobile: guardianMobile || '',
      address: address || '',
      rollNo: `PM-${generatedId.slice(-3)}`,
      seatNumber: seatNumber ? String(seatNumber).trim() : '',
      photo: photo || '',
      targetClass: targetClass || (courseObj ? courseObj.targetClass : '12th'),
      enrolledCourses,
      totalFee: numericTotalFee,
      feePaid: 0,
      pendingFee: numericTotalFee,
      admissionDate: admissionDate || new Date(),
      status: status || 'Active',
      attendanceRate: 0,
      testAverage: 0,
    });

    if (batchObj) {
      await Batch.findByIdAndUpdate(batchObj._id, { $inc: { enrolledCount: 1 } });
    }

    res.status(201).json({
      success: true,
      data: student,
      credentials: {
        studentId: generatedId,
        mobile,
        defaultPassword: password || 'student123',
      },
      message: 'Student admitted successfully!',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student details
// @route   PUT /api/students/:id
// @access  Admin only
const updateStudent = async (req, res, next) => {
  try {
    const existing = await Student.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const {
      name,
      dob,
      gender,
      mobile,
      email,
      guardianName,
      guardianMobile,
      address,
      seatNumber,
      photo,
      targetClass,
      courseId,
      batchId,
      totalFee,
      admissionDate,
      customDuration,
      status,
      password,
    } = req.body;

    if (password !== undefined && String(password).trim() !== '' && String(password).trim().length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Student password must be at least 6 characters long',
      });
    }

    if (name !== undefined) existing.name = name;
    if (dob !== undefined) existing.dob = dob;
    if (gender !== undefined) existing.gender = gender;
    if (mobile !== undefined) existing.mobile = mobile;
    if (email !== undefined) existing.email = email ? email.toLowerCase().trim() : '';
    if (guardianName !== undefined) existing.guardianName = guardianName;
    if (guardianMobile !== undefined) existing.guardianMobile = guardianMobile;
    if (address !== undefined) existing.address = address;
    if (seatNumber !== undefined) existing.seatNumber = seatNumber ? String(seatNumber).trim() : '';
    if (photo !== undefined) existing.photo = photo;
    if (targetClass !== undefined) existing.targetClass = targetClass;
    if (admissionDate !== undefined) existing.admissionDate = admissionDate;
    if (customDuration !== undefined) existing.customDuration = customDuration;
    if (status !== undefined) existing.status = status;

    if (totalFee !== undefined) {
      const numericTotalFee = Number(totalFee);
      if (!isNaN(numericTotalFee)) {
        existing.totalFee = numericTotalFee;
        existing.pendingFee = Math.max(0, numericTotalFee - (existing.feePaid || 0));
      }
    }

    // Handle Course / Batch update if provided
    if (courseId !== undefined || batchId !== undefined) {
      const oldBatchId = existing.enrolledCourses?.[0]?.batch
        ? String(existing.enrolledCourses[0].batch)
        : null;

      let courseObj = null;
      if (courseId) {
        courseObj = await Course.findById(courseId);
      } else if (existing.enrolledCourses?.[0]?.course) {
        courseObj = await Course.findById(existing.enrolledCourses[0].course);
      }

      let batchObj = null;
      if (batchId) {
        batchObj = await Batch.findById(batchId);
      } else if (existing.enrolledCourses?.[0]?.batch) {
        batchObj = await Batch.findById(existing.enrolledCourses[0].batch);
      }

      if (courseObj || batchObj) {
        existing.enrolledCourses = [
          {
            course: courseObj ? courseObj._id : existing.enrolledCourses?.[0]?.course,
            courseName: courseObj ? courseObj.name : existing.enrolledCourses?.[0]?.courseName || '',
            batch: batchObj ? batchObj._id : existing.enrolledCourses?.[0]?.batch,
            batchName: batchObj
              ? `${batchObj.timeSlot} ${batchObj.name}`
              : existing.enrolledCourses?.[0]?.batchName || '',
            admissionDate: existing.admissionDate || new Date(),
            feeAgreed: existing.totalFee || 0,
            customDuration: existing.customDuration || '',
          },
        ];

        const newBatchId = batchObj ? String(batchObj._id) : null;
        if (oldBatchId && newBatchId && oldBatchId !== newBatchId) {
          await Batch.findByIdAndUpdate(oldBatchId, { $inc: { enrolledCount: -1 } });
          await Batch.findByIdAndUpdate(newBatchId, { $inc: { enrolledCount: 1 } });
        } else if (!oldBatchId && newBatchId) {
          await Batch.findByIdAndUpdate(newBatchId, { $inc: { enrolledCount: 1 } });
        }
      }
    }

    await existing.save();

    // Sync User record (including optional password reset by Admin)
    let userDoc = null;
    if (existing.user) {
      userDoc = await User.findById(existing.user);
    } else {
      const userOr = [];
      if (existing.studentId) userOr.push({ studentId: existing.studentId });
      if (existing.mobile) userOr.push({ phone: existing.mobile });
      if (userOr.length > 0) {
        userDoc = await User.findOne({ $or: userOr });
      }
    }

    if (userDoc) {
      if (name !== undefined) userDoc.name = existing.name;
      if (mobile !== undefined) userDoc.phone = existing.mobile;
      if (email !== undefined && existing.email) userDoc.email = existing.email;
      if (status !== undefined) userDoc.isActive = existing.status === 'Active';
      if (password !== undefined && String(password).trim() !== '') {
        userDoc.password = String(password).trim();
      }
      await userDoc.save();

      if (!existing.user) {
        existing.user = userDoc._id;
        await existing.save();
      }
    }

    const updated = await Student.findById(existing._id)
      .populate('enrolledCourses.course', 'name code totalFee')
      .populate('enrolledCourses.batch', 'name timeSlot targetClass facultyName');

    res.status(200).json({ success: true, data: updated, message: 'Student updated successfully' });
  } catch (error) {
    next(error);
  }
};

const escapeHtml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// @desc    Public QR verification for student virtual ID card (returns HTML page on browser scan, JSON for API clients)
// @route   GET /api/students/verify/:studentId
// @access  Public
const verifyStudentById = async (req, res, next) => {
  try {
    const rawId = decodeURIComponent(req.params.studentId || '').trim();
    const wantsHtml =
      req.query.format !== 'json' &&
      typeof req.headers.accept === 'string' &&
      req.headers.accept.includes('text/html');

    if (!rawId) {
      if (wantsHtml) {
        return res.status(400).send('<h2>Invalid QR Code: Student ID is missing.</h2>');
      }
      return res.status(400).json({ success: false, message: 'Student ID is required' });
    }

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(rawId);
    const student = await Student.findOne({
      $or: [
        { studentId: { $regex: `^${rawId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
        ...(isObjectId ? [{ _id: rawId }] : []),
      ],
    })
      .select(
        'studentId name rollNo seatNumber targetClass photo status admissionDate gender guardianName mobile enrolledCourses'
      )
      .populate('enrolledCourses.course', 'name code')
      .populate('enrolledCourses.batch', 'name timeSlot targetClass facultyName');

    if (!student) {
      if (wantsHtml) {
        return res.status(404).send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Invalid ID | Physics Mirror</title></head>
<body style="margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f4f7fc;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:16px;">
  <div style="max-width:400px;width:100%;background:#fff;border-radius:20px;padding:32px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,0.08);border:1px solid #e2e8f0;">
    <div style="font-size:40px;margin-bottom:8px;">❌</div>
    <h2 style="margin:0 0 8px;color:#0f172a;font-size:20px;">Student ID Not Found</h2>
    <p style="margin:0;color:#64748b;font-size:13px;">No student record matched ID <strong>${escapeHtml(rawId)}</strong>.</p>
  </div>
</body>
</html>`);
      }
      return res.status(404).json({ success: false, message: 'Student ID not found or invalid' });
    }

    if (!wantsHtml) {
      return res.status(200).json({ success: true, data: student });
    }

    const firstCourse = student.enrolledCourses?.[0] || {};
    const courseName = firstCourse.courseName || firstCourse.course?.name || 'Physics Coaching';
    const batchName = firstCourse.batchName || firstCourse.batch?.name || 'General Batch';
    const isActive = (student.status || 'Active') === 'Active';
    const admissionStr = student.admissionDate
      ? new Date(student.admissionDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';
    const safeAvatar =
      student.photo && (student.photo.startsWith('data:image/') || student.photo.startsWith('https://'))
        ? student.photo
        : `https://ui-avatars.com/api/?name=${encodeURIComponent(
            student.name || 'Student'
          )}&background=0c2356&color=ffc700&bold=true&size=256`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(student.name)} (${escapeHtml(student.studentId)}) | Physics Mirror ID</title>
</head>
<body style="margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f4f7fc;color:#0f172a;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:16px;">
  <div style="max-width:420px;width:100%;">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
      <div style="display:flex;align-items:center;gap:10px;">
        <img src="https://www.physicsmirror.co.in/logo.png?v=3" alt="Physics Mirror" style="width:40px;height:40px;border-radius:50%;background:#fff;padding:3px;box-shadow:0 2px 6px rgba(0,0,0,0.1);" />
        <div>
          <div style="font-weight:900;font-size:15px;color:#0c2356;">PHYSICS <span style="color:#f59e0b;">MIRROR</span></div>
          <div style="font-size:10px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.06em;">Official QR ID Verification</div>
        </div>
      </div>
      <a href="https://www.physicsmirror.co.in/" style="font-size:12px;font-weight:700;color:#0c2356;text-decoration:none;">Website →</a>
    </div>

    <div style="background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 16px 40px rgba(12,35,86,0.12);border:1px solid #e2e8f0;">
      <div style="background:${isActive ? '#0c2356' : '#334155'};color:#fff;padding:16px 22px;display:flex;align-items:center;justify-content:space-between;">
        <div>
          <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#ffc700;">
            ${isActive ? '✔ Verified Active Student' : `Status: ${escapeHtml(student.status)}`}
          </div>
          <div style="font-size:13px;font-family:monospace;color:#bae6fd;margin-top:2px;">${escapeHtml(student.studentId)}</div>
        </div>
        <span style="padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;background:${isActive ? '#10b981' : '#f59e0b'};color:${isActive ? '#fff' : '#0f172a'};">
          ${escapeHtml(student.status || 'Active')}
        </span>
      </div>

      <div style="padding:22px;">
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:18px;">
          <img src="${escapeHtml(safeAvatar)}" alt="${escapeHtml(student.name)}" style="width:78px;height:78px;border-radius:16px;object-fit:cover;border:2px solid #ffc700;background:#f1f5f9;" />
          <div>
            <h1 style="margin:0;font-size:20px;font-weight:900;color:#0f172a;">${escapeHtml(student.name)}</h1>
            <div style="font-size:12px;font-weight:700;color:#163b96;margin-top:3px;">Target: ${escapeHtml(student.targetClass || '12th')}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
              ${student.rollNo ? `<span style="font-size:10px;font-weight:700;background:#f1f5f9;color:#334155;padding:3px 8px;border-radius:6px;">Roll: ${escapeHtml(student.rollNo)}</span>` : ''}
              ${student.seatNumber ? `<span style="font-size:10px;font-weight:700;background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:6px;">Seat: ${escapeHtml(student.seatNumber)}</span>` : ''}
            </div>
          </div>
        </div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:14px;font-size:12px;display:grid;gap:10px;">
          <div><span style="color:#64748b;font-weight:700;font-size:10px;text-transform:uppercase;display:block;">Course</span><strong>${escapeHtml(courseName)}</strong></div>
          <div><span style="color:#64748b;font-weight:700;font-size:10px;text-transform:uppercase;display:block;">Batch & Timing</span><strong style="color:#163b96;">${escapeHtml(batchName)}</strong></div>
          ${student.guardianName ? `<div><span style="color:#64748b;font-weight:700;font-size:10px;text-transform:uppercase;display:block;">Guardian</span><strong>${escapeHtml(student.guardianName)}</strong></div>` : ''}
          ${student.mobile ? `<div><span style="color:#64748b;font-weight:700;font-size:10px;text-transform:uppercase;display:block;">Mobile</span><strong>${escapeHtml(student.mobile)}</strong></div>` : ''}
          <div><span style="color:#64748b;font-weight:700;font-size:10px;text-transform:uppercase;display:block;">Admitted On</span><strong>${escapeHtml(admissionStr)}</strong></div>
        </div>

        <div style="margin-top:16px;padding-top:12px;border-top:1px solid #f1f5f9;display:flex;justify-content:space-between;font-size:11px;color:#64748b;">
          <span>Opposite Go Bazaar Shopping Mall, Purani Bazar, Jhajha, Bihar 811308</span>
          <strong style="color:#0c2356;">Mentored by Arun Sir</strong>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

    return res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(html);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Admin only
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    if (student.user) await User.findByIdAndDelete(student.user);
    await student.deleteOne();
    res.status(200).json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  generateNextStudentId,
  verifyStudentById,
  checkExistingStudent,
};
