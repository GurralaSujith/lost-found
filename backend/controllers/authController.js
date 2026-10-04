const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { JWT_SECRET } = require('../middleware/authMiddleware');

// Helper to generate a sequential-style User ID
const generateUserId = async () => {
  try {
    const totalUsers = await User.countDocuments();
    return 'USR' + String(totalUsers + 1).padStart(4, '0');
  } catch (e) {
    return 'USR' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 10);
  }
};

/**
 * POST /api/auth/login
 * Accepts: Email, Username, or Student/Faculty ID + Password.
 * Backend verifies against MongoDB:
 * - Checks lost_found_admin_db.admins first (role: 'admin')
 * - Checks lost_found_users_db.users second (role: 'user')
 * Returns JWT token and safe user information (never passwordHash).
 */
exports.login = async (req, res) => {
  try {
    const rawIdentifier = req.body.identifier || req.body.email || req.body.username || req.body.studentId;
    const { password } = req.body;

    if (!rawIdentifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Identifier (Email, Username, or Student/Faculty ID) and password are required'
      });
    }

    const identifier = String(rawIdentifier).trim();

    // 1. Check Admin Database First (lost_found_admin_db.admins)
    const escaped = identifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const adminMatch = await Admin.findOne({
      $or: [
        { username: { $regex: new RegExp(`^${escaped}$`, 'i') } },
        { email: { $regex: new RegExp(`^${escaped}$`, 'i') } }
      ]
    });

    if (adminMatch) {
      // Verify admin password
      const isPasswordValid = await bcrypt.compare(password, adminMatch.passwordHash || '');
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Check if admin account is active
      if (adminMatch.status === 'inactive' || adminMatch.isActive === false) {
        return res.status(403).json({
          success: false,
          message: 'Admin account is deactivated'
        });
      }

      // Generate JWT for admin
      const token = jwt.sign(
        {
          id: adminMatch._id,
          role: 'admin',
          username: adminMatch.username || 'admin@123',
          name: adminMatch.name || 'RECLAIM Administrator'
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Record Audit Log for Admin Login
      try {
        await AuditLog.create({
          adminId: adminMatch._id,
          action: 'ADMIN_LOGIN',
          targetType: 'admin',
          targetId: adminMatch._id,
          description: `Admin ${adminMatch.username || adminMatch.name} logged into Command Center`,
          ipAddress: req.ip || req.connection.remoteAddress || '127.0.0.1',
          timestamp: new Date()
        });
      } catch (logErr) {
        console.warn('Audit log write error:', logErr.message);
      }

      // Update admin last login
      await Admin.updateOne(
        { _id: adminMatch._id },
        { $set: { lastLogin: new Date() }, $inc: { loginCount: 1 } }
      );

      return res.json({
        success: true,
        token,
        user: {
          _id: adminMatch._id,
          username: adminMatch.username || 'admin@123',
          name: adminMatch.name,
          role: 'admin'
        }
      });
    }

    // 2. Check Users Database (lost_found_users_db.users)
    const userMatch = await User.findOne({
      $or: [
        { email: { $regex: new RegExp(`^${escaped}$`, 'i') } },
        { studentId: { $regex: new RegExp(`^${escaped}$`, 'i') } },
        { phone: identifier },
        { name: { $regex: new RegExp(`^${escaped}$`, 'i') } }
      ]
    });

    if (userMatch) {
      // Verify user password
      let isPasswordValid = false;
      if (userMatch.passwordHash) {
        isPasswordValid = await bcrypt.compare(password, userMatch.passwordHash);
      } else if (password === 'user@1025' || password === 'password123') {
        // Fallback for legacy user without passwordHash
        isPasswordValid = true;
        const newHash = await bcrypt.hash(password, 10);
        await User.updateOne({ _id: userMatch._id }, { $set: { passwordHash: newHash } });
      }

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      if (userMatch.status === 'inactive' || userMatch.isActive === false) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been deactivated. Please contact campus administration.'
        });
      }

      // Generate JWT for normal user (role is always 'user' for authorization purposes)
      const token = jwt.sign(
        {
          id: userMatch._id,
          role: 'user',
          accountType: userMatch.role || 'student',
          email: userMatch.email,
          name: userMatch.name
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        success: true,
        token,
        user: {
          _id: userMatch._id,
          name: userMatch.name,
          email: userMatch.email,
          role: 'user',
          accountType: userMatch.role || 'student',
          department: userMatch.department,
          phone: userMatch.phone,
          studentId: userMatch.studentId,
          year: userMatch.year
        }
      });
    }

    // Neither admin nor user found
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials. Please verify your identifier and password.'
    });
  } catch (error) {
    console.error('Error in login:', error);
    res.status(500).json({ success: false, message: 'Server error during authentication' });
  }
};

/**
 * POST /api/auth/register
 * Real user registration in lost_found_users_db.users
 * Validates all required fields, ensures email & studentId uniqueness,
 * hashes password with bcrypt, and returns success response.
 */
exports.register = async (req, res) => {
  try {
    const { 
      name, 
      email, 
      studentId, 
      phone, 
      department, 
      year, 
      accountType, 
      password, 
      confirmPassword 
    } = req.body;

    // Validate presence of required fields
    if (!name || !email || !studentId || !phone || !department || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full Name, Email, Student/Faculty ID, Phone Number, Department, and Password are all required.'
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and Confirm Password do not match.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const trimmedEmail = email.toLowerCase().trim();
    const trimmedStudentId = studentId.trim();

    // Check duplicate email in users collection
    const existingEmailUser = await User.findOne({ email: trimmedEmail });
    if (existingEmailUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    // Check duplicate student/faculty ID
    const existingIdUser = await User.findOne({ 
      studentId: { $regex: new RegExp(`^${trimmedStudentId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } 
    });
    if (existingIdUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this Student/Faculty ID already exists.'
      });
    }

    // Hash password with bcrypt
    const passwordHash = await bcrypt.hash(password, 10);
    const newId = await generateUserId();

    const assignedRole = (accountType && accountType.toLowerCase() === 'faculty') ? 'faculty' : 'student';

    const newUser = new User({
      _id: newId,
      name: name.trim(),
      email: trimmedEmail,
      studentId: trimmedStudentId,
      phone: phone.trim(),
      department: department.trim(),
      year: Number(year) || 1,
      role: assignedRole,
      passwordHash,
      isVerified: true,
      isActive: true,
      status: 'active'
    });

    await newUser.save();

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Please sign in with your credentials.',
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        studentId: newUser.studentId,
        department: newUser.department,
        year: newUser.year,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error('Error in register:', error);
    res.status(500).json({ success: false, message: 'Server error during registration: ' + error.message });
  }
};

/**
 * GET /api/auth/me
 * Retrieves current authenticated user or admin details
 */
exports.getCurrentUser = async (req, res) => {
  try {
    const { id, role } = req.user;

    if (role === 'admin') {
      const admin = await Admin.findById(id).select('-passwordHash -password');
      if (!admin) {
        return res.status(404).json({ success: false, message: 'Admin not found' });
      }
      return res.json({
        success: true,
        user: {
          _id: admin._id,
          username: admin.username || 'admin@123',
          name: admin.name,
          role: 'admin',
          department: admin.department
        }
      });
    }

    const user = await User.findById(id).select('-passwordHash -password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: 'user',
        accountType: user.role || 'student',
        department: user.department,
        phone: user.phone,
        studentId: user.studentId,
        year: user.year
      }
    });
  } catch (error) {
    console.error('Error in getCurrentUser:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
