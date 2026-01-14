const express = require('express');
const db = require('../database');
const { adminAuth } = require('../middleware/auth');
const { sendApprovalEmailToNominator, sendApprovalEmailToBoss } = require('../utils/email');

const router = express.Router();

// Get all nominations (pending and approved)
router.get('/nominations', adminAuth, (req, res) => {
  const { status } = req.query;

  let query = `
    SELECT b.*, u.first_name as nominator_first_name, u.last_name as nominator_last_name, u.email as nominator_email, u.linkedin_profile as nominator_linkedin
    FROM bosses b
    JOIN users u ON b.nominator_id = u.id
  `;

  if (status) {
    query += ` WHERE b.status = ?`;
  }

  query += ` ORDER BY b.created_at DESC`;

  const nominations = status
    ? db.prepare(query).all(status)
    : db.prepare(query).all();

  res.json(nominations.map(n => ({
    id: n.id,
    firstName: n.first_name,
    lastName: n.last_name,
    company: n.company,
    location: n.location,
    industry: n.industry,
    function: n.function,
    email: n.email,
    linkedinProfile: n.linkedin_profile,
    review: n.review,
    slug: n.slug,
    status: n.status,
    createdAt: n.created_at,
    approvedAt: n.approved_at,
    nominator: {
      firstName: n.nominator_first_name,
      lastName: n.nominator_last_name,
      email: n.nominator_email,
      linkedinProfile: n.nominator_linkedin
    }
  })));
});

// Get single nomination
router.get('/nominations/:id', adminAuth, (req, res) => {
  const { id } = req.params;

  const nomination = db.prepare(`
    SELECT b.*, u.first_name as nominator_first_name, u.last_name as nominator_last_name, u.email as nominator_email, u.linkedin_profile as nominator_linkedin
    FROM bosses b
    JOIN users u ON b.nominator_id = u.id
    WHERE b.id = ?
  `).get(id);

  if (!nomination) {
    return res.status(404).json({ error: 'Nomination not found' });
  }

  res.json({
    id: nomination.id,
    firstName: nomination.first_name,
    lastName: nomination.last_name,
    company: nomination.company,
    location: nomination.location,
    industry: nomination.industry,
    function: nomination.function,
    email: nomination.email,
    linkedinProfile: nomination.linkedin_profile,
    review: nomination.review,
    slug: nomination.slug,
    status: nomination.status,
    createdAt: nomination.created_at,
    approvedAt: nomination.approved_at,
    nominator: {
      firstName: nomination.nominator_first_name,
      lastName: nomination.nominator_last_name,
      email: nomination.nominator_email,
      linkedinProfile: nomination.nominator_linkedin
    }
  });
});

// Approve nomination
router.post('/nominations/:id/approve', adminAuth, async (req, res) => {
  const { id } = req.params;

  const nomination = db.prepare(`
    SELECT b.*, u.id as nominator_id, u.first_name as nominator_first_name, u.last_name as nominator_last_name, u.email as nominator_email, u.linkedin_profile as nominator_linkedin
    FROM bosses b
    JOIN users u ON b.nominator_id = u.id
    WHERE b.id = ?
  `).get(id);

  if (!nomination) {
    return res.status(404).json({ error: 'Nomination not found' });
  }

  if (nomination.status === 'approved') {
    return res.status(400).json({ error: 'Nomination already approved' });
  }

  // Update nomination status
  db.prepare('UPDATE bosses SET status = ?, approved_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run('approved', id);

  // Update nominator's has_approved_nomination flag
  db.prepare('UPDATE users SET has_approved_nomination = 1 WHERE id = ?')
    .run(nomination.nominator_id);

  const boss = {
    first_name: nomination.first_name,
    last_name: nomination.last_name,
    email: nomination.email,
    review: nomination.review,
    slug: nomination.slug
  };

  const nominator = {
    first_name: nomination.nominator_first_name,
    last_name: nomination.nominator_last_name,
    email: nomination.nominator_email,
    linkedin_profile: nomination.nominator_linkedin
  };

  // Send emails
  await sendApprovalEmailToNominator(nominator, boss);
  await sendApprovalEmailToBoss(boss, nominator);

  res.json({ message: 'Nomination approved successfully' });
});

// Delete nomination
router.delete('/nominations/:id', adminAuth, (req, res) => {
  const { id } = req.params;

  const nomination = db.prepare('SELECT * FROM bosses WHERE id = ?').get(id);

  if (!nomination) {
    return res.status(404).json({ error: 'Nomination not found' });
  }

  db.prepare('DELETE FROM bosses WHERE id = ?').run(id);

  res.json({ message: 'Nomination deleted successfully' });
});

// Get stats
router.get('/stats', adminAuth, (req, res) => {
  const totalNominations = db.prepare('SELECT COUNT(*) as count FROM bosses').get().count;
  const pendingNominations = db.prepare('SELECT COUNT(*) as count FROM bosses WHERE status = ?').get('pending').count;
  const approvedNominations = db.prepare('SELECT COUNT(*) as count FROM bosses WHERE status = ?').get('approved').count;
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users WHERE is_admin = 0').get().count;

  res.json({
    totalNominations,
    pendingNominations,
    approvedNominations,
    totalUsers
  });
});

module.exports = router;
