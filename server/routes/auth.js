const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../database');
const { auth, JWT_SECRET } = require('../middleware/auth');
const { sendConfirmationEmail, sendPasswordResetEmail } = require('../utils/email');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password, linkedinProfile } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password || !linkedinProfile) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user already exists
    const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate confirmation token
    const confirmationToken = uuidv4();

    // Insert user
    const result = db.prepare(`
      INSERT INTO users (first_name, last_name, email, password, linkedin_profile, confirmation_token)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(firstName, lastName, email, hashedPassword, linkedinProfile, confirmationToken);

    const user = {
      id: result.lastInsertRowid,
      first_name: firstName,
      last_name: lastName,
      email
    };

    // Send confirmation email
    await sendConfirmationEmail(user, confirmationToken);

    res.status(201).json({
      message: 'Registration successful. Please check your email to confirm your account.',
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Confirm email
router.get('/confirm/:token', (req, res) => {
  try {
    const { token } = req.params;

    const user = db.prepare('SELECT * FROM users WHERE confirmation_token = ?').get(token);

    if (!user) {
      return res.status(400).json({ error: 'Invalid confirmation token' });
    }

    db.prepare('UPDATE users SET email_confirmed = 1, confirmation_token = NULL WHERE id = ?').run(user.id);

    // Generate JWT token so they're logged in
    const jwtToken = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Email confirmed successfully',
      token: jwtToken,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        isAdmin: user.is_admin === 1,
        hasApprovedNomination: user.has_approved_nomination === 1
      }
    });
  } catch (error) {
    console.error('Confirmation error:', error);
    res.status(500).json({ error: 'Confirmation failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.email_confirmed) {
      return res.status(401).json({ error: 'Please confirm your email before logging in' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        isAdmin: user.is_admin === 1,
        hasApprovedNomination: user.has_approved_nomination === 1
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Forgot password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!user) {
      // Don't reveal if email exists
      return res.json({ message: 'If an account exists with this email, a password reset link has been sent.' });
    }

    const resetToken = uuidv4();
    const expires = Date.now() + 3600000; // 1 hour

    db.prepare('UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?')
      .run(resetToken, expires, user.id);

    await sendPasswordResetEmail(user, resetToken);

    res.json({ message: 'If an account exists with this email, a password reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Request failed' });
  }
});

// Reset password
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = db.prepare('SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > ?')
      .get(token, Date.now());

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    db.prepare('UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?')
      .run(hashedPassword, user.id);

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Password reset failed' });
  }
});

// Get current user
router.get('/me', auth, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      firstName: req.user.first_name,
      lastName: req.user.last_name,
      email: req.user.email,
      linkedinProfile: req.user.linkedin_profile,
      isAdmin: req.user.is_admin === 1,
      hasApprovedNomination: req.user.has_approved_nomination === 1
    }
  });
});

module.exports = router;
