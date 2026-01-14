const express = require('express');
const db = require('../database');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get all approved bosses (directory)
router.get('/', optionalAuth, (req, res) => {
  const { search, industry, function: jobFunction, location } = req.query;

  let query = `
    SELECT b.id, b.first_name, b.last_name, b.company, b.location, b.industry, b.function, b.review, b.slug, b.linkedin_profile,
           u.first_name as nominator_first_name, u.last_name as nominator_last_name, u.linkedin_profile as nominator_linkedin
    FROM bosses b
    JOIN users u ON b.nominator_id = u.id
    WHERE b.status = 'approved'
  `;

  const params = [];

  if (search) {
    query += ` AND (
      b.first_name LIKE ? OR
      b.last_name LIKE ? OR
      b.company LIKE ? OR
      b.location LIKE ? OR
      b.industry LIKE ? OR
      b.function LIKE ?
    )`;
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
  }

  if (industry) {
    query += ` AND b.industry = ?`;
    params.push(industry);
  }

  if (jobFunction) {
    query += ` AND b.function = ?`;
    params.push(jobFunction);
  }

  if (location) {
    query += ` AND b.location LIKE ?`;
    params.push(`%${location}%`);
  }

  query += ` ORDER BY b.approved_at DESC`;

  const bosses = db.prepare(query).all(...params);

  // Check if user has access (logged in with approved nomination or is admin)
  const hasAccess = req.user && (req.user.has_approved_nomination === 1 || req.user.is_admin === 1);

  res.json({
    hasAccess,
    bosses: bosses.map(b => ({
      id: b.id,
      firstName: b.first_name,
      lastName: b.last_name,
      company: b.company,
      location: b.location,
      industry: b.industry,
      function: b.function,
      reviewSnippet: hasAccess ? b.review.substring(0, 150) + (b.review.length > 150 ? '...' : '') : null,
      slug: b.slug
    }))
  });
});

// Get single boss by slug
router.get('/:slug', optionalAuth, (req, res) => {
  const { slug } = req.params;

  const boss = db.prepare(`
    SELECT b.*, u.first_name as nominator_first_name, u.last_name as nominator_last_name, u.linkedin_profile as nominator_linkedin
    FROM bosses b
    JOIN users u ON b.nominator_id = u.id
    WHERE b.slug = ? AND b.status = 'approved'
  `).get(slug);

  if (!boss) {
    return res.status(404).json({ error: 'Boss not found' });
  }

  // Check if user has access (logged in with approved nomination or is admin)
  const hasAccess = req.user && (req.user.has_approved_nomination === 1 || req.user.is_admin === 1);

  res.json({
    hasAccess,
    boss: {
      id: boss.id,
      firstName: boss.first_name,
      lastName: boss.last_name,
      company: boss.company,
      location: boss.location,
      industry: boss.industry,
      function: boss.function,
      linkedinProfile: hasAccess ? boss.linkedin_profile : null,
      review: hasAccess ? boss.review : null,
      slug: boss.slug,
      approvedAt: boss.approved_at,
      nominator: hasAccess ? {
        firstName: boss.nominator_first_name,
        lastName: boss.nominator_last_name,
        linkedinProfile: boss.nominator_linkedin
      } : null
    }
  });
});

module.exports = router;
