const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware
app.use(cors());
app.use(express.json());

// In-Memory Database (for demo purposes)
const users = [];

// Nodemailer Transporter Setup
let transporter;
const useRealEmail = process.env.EMAIL_USER && process.env.EMAIL_PASS && 
                     !process.env.EMAIL_USER.includes('your_email') && 
                     !process.env.EMAIL_PASS.includes('your_app_password');

if (useRealEmail) {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
} else {
  console.log('⚠️ Email credentials not fully configured. Server will run in MOCK EMAIL mode (emails logged to console).');
}

// Helper function to send email
async function sendMailHelper(to, subject, text, html) {
  if (useRealEmail) {
    try {
      await transporter.sendMail({
        from: `"Security Demo App" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html
      });
      console.log(`✉️ Email sent to ${to} (Subject: ${subject})`);
      return { sent: true, mode: 'real' };
    } catch (error) {
      console.error('❌ Failed to send real email:', error);
      return { sent: false, error: error.message };
    }
  } else {
    // Mock Mode: Print clearly to console
    const mockEmailBox = `
========================================
MOCK EMAIL SENT TO: ${to}
SUBJECT: ${subject}
----------------------------------------
${text}
========================================
`;
    console.log(mockEmailBox);
    return { sent: true, mode: 'mock', emailContent: text };
  }
}

// --- Routes ---

// Get Users (Educational Debug Endpoint to display on dashboard)
app.get('/api/debug/users', (req, res) => {
  res.json(users);
});

// Registration
app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const userExists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (userExists) {
    return res.status(400).json({ error: 'User already exists' });
  }

  try {
    // Generate salt and hash the password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUser = {
      email: email.toLowerCase(),
      // EDUCATIONAL DEMO ONLY - NEVER STORE PLAINTEXT PASSWORDS IN REAL APPLICATIONS
      password_plain: password,
      password_hash: password_hash,
      resetToken: null,
      resetTokenExpiry: null
    };

    users.push(newUser);

    res.status(201).json({ 
      message: 'User registered successfully', 
      user: { email: newUser.email }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server registration error' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(400).json({ error: 'Invalid email or password' });
  }

  try {
    // Verify using bcrypt against password_hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    res.json({ message: 'Login successful', email: user.email });
  } catch (error) {
    res.status(500).json({ error: 'Server login error' });
  }
});

// --- INSECURE RESET FLOW ---
// EDUCATIONAL DEMO ONLY - NEVER DO THIS IN REAL APPLICATIONS
app.post('/api/forgot-password-insecure', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const subject = 'Your Password';
  const text = `Your password is:\n${user.password_plain}`;
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ff4444; border-radius: 8px; max-width: 500px;">
      <h2 style="color: #ff4444; margin-top: 0;">⚠️ INSECURE PASSWORD RECOVERY</h2>
      <p>Hi there,</p>
      <p>You requested your password. Here it is:</p>
      <div style="background-color: #f8d7da; color: #721c24; padding: 15px; border-radius: 4px; font-family: monospace; font-size: 16px; margin: 15px 0;">
        <strong>${user.password_plain}</strong>
      </div>
      <p style="color: #555; font-size: 12px; border-top: 1px solid #eee; padding-top: 10px; margin-top: 20px;">
        <strong>EDUCATIONAL WARNING:</strong> This email contains your password in plaintext. This is highly insecure and should never be done in production.
      </p>
    </div>
  `;

  const mailResult = await sendMailHelper(user.email, subject, text, html);

  res.json({
    message: 'Plaintext password has been sent to your email (Insecure Flow Demo)',
    mockMode: !useRealEmail,
    emailContent: mailResult.emailContent || null
  });
});

// --- PRODUCTION RESET FLOW ---
app.post('/api/forgot-password-secure', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    // For production security, standard practice is often to return a success message 
    // even if email doesn't exist to prevent account enumeration. For educational demo,
    // we'll return a helpful response, but note the security implication.
    return res.status(404).json({ error: 'User not found' });
  }

  // Generate secure random token
  const token = crypto.randomBytes(32).toString('hex');
  
  // Set token and expiry (15 minutes from now)
  user.resetToken = token;
  user.resetTokenExpiry = Date.now() + 15 * 60 * 1000; // 15 mins

  const resetLink = `${FRONTEND_URL}/reset-password?token=${token}`;
  
  const subject = 'Reset Your Password';
  const text = `Please use the following link to reset your password:\n${resetLink}\n\nThis link will expire in 15 minutes.`;
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #28a745; border-radius: 8px; max-width: 500px;">
      <h2 style="color: #28a745; margin-top: 0;">🔒 Secure Password Reset</h2>
      <p>Hi there,</p>
      <p>We received a request to reset your password. Click the button below to choose a new password:</p>
      <div style="margin: 20px 0;">
        <a href="${resetLink}" style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
          Reset Password
        </a>
      </div>
      <p style="color: #777; font-size: 13px;">
        Or copy and paste this link into your browser: <br/>
        <a href="${resetLink}" style="color: #007bff; word-break: break-all;">${resetLink}</a>
      </p>
      <p style="color: #555; font-size: 12px; border-top: 1px solid #eee; padding-top: 10px; margin-top: 20px;">
        This link is valid for 15 minutes. If you did not request this, please ignore this email.
      </p>
    </div>
  `;

  const mailResult = await sendMailHelper(user.email, subject, text, html);

  res.json({
    message: 'Secure password reset link has been sent to your email (Production Flow Demo)',
    mockMode: !useRealEmail,
    emailContent: mailResult.emailContent || null
  });
});

// --- RESET PASSWORD ACTION ---
app.post('/api/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Token and new password are required' });
  }

  // Find user with token and valid expiry
  const user = users.find(u => u.resetToken === token && u.resetTokenExpiry > Date.now());
  
  if (!user) {
    return res.status(400).json({ error: 'Password reset token is invalid or has expired' });
  }

  try {
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);

    // Update
    user.password_hash = password_hash;
    // Update plain password ONLY for educational demo comparison
    user.password_plain = newPassword;
    
    // Remove token and expiry
    user.resetToken = null;
    user.resetTokenExpiry = null;

    res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error resetting password' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
