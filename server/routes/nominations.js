const express = require('express');
const db = require('../database');
const { auth } = require('../middleware/auth');
const { sendNominationReceivedEmail } = require('../utils/email');

const router = express.Router();

// Helper function to create slug
const createSlug = (firstName, lastName) => {
  const baseSlug = `${firstName}-${lastName}`.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  let slug = baseSlug;
  let counter = 1;

  // Check if slug exists and add number if needed
  while (db.prepare('SELECT id FROM bosses WHERE slug = ?').get(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// Get industries list
router.get('/industries', (req, res) => {
  const industries = db.prepare('SELECT name FROM industries ORDER BY name').all();
  res.json(industries.map(i => i.name));
});

// Get functions list
router.get('/functions', (req, res) => {
  const functions = db.prepare('SELECT name FROM functions ORDER BY name').all();
  res.json(functions.map(f => f.name));
});

// Create nomination
router.post('/', auth, async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      company,
      location,
      industry,
      function: jobFunction,
      email,
      linkedinProfile,
      review
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !company || !location || !industry ||
        !jobFunction || !email || !linkedinProfile || !review) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate review length
    if (review.length < 100) {
      return res.status(400).json({ error: 'Review must be at least 100 characters' });
    }

    // Create slug for the boss
    const slug = createSlug(firstName, lastName);

    // Insert nomination
    const result = db.prepare(`
      INSERT INTO bosses (first_name, last_name, company, location, industry, function, email, linkedin_profile, review, nominator_id, slug)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(firstName, lastName, company, location, industry, jobFunction, email, linkedinProfile, review, req.user.id, slug);

    const boss = {
      id: result.lastInsertRowid,
      first_name: firstName,
      last_name: lastName
    };

    const nominator = {
      first_name: req.user.first_name,
      email: req.user.email
    };

    // Send confirmation email to nominator
    await sendNominationReceivedEmail(nominator, boss);

    res.status(201).json({
      message: 'Nomination submitted successfully. You will be notified once it is approved.',
      nomination: {
        id: boss.id,
        firstName,
        lastName,
        company,
        status: 'pending'
      }
    });
  } catch (error) {
    console.error('Nomination error:', error);
    res.status(500).json({ error: 'Nomination failed' });
  }
});

// Get user's nominations
router.get('/my-nominations', auth, (req, res) => {
  const nominations = db.prepare(`
    SELECT id, first_name, last_name, company, status, created_at
    FROM bosses
    WHERE nominator_id = ?
    ORDER BY created_at DESC
  `).all(req.user.id);

  res.json(nominations.map(n => ({
    id: n.id,
    firstName: n.first_name,
    lastName: n.last_name,
    company: n.company,
    status: n.status,
    createdAt: n.created_at
  })));
});

module.exports = router;
