const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new Database(path.join(__dirname, 'bestbosses.db'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  -- Users table (nominators)
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    linkedin_profile TEXT NOT NULL,
    email_confirmed INTEGER DEFAULT 0,
    confirmation_token TEXT,
    reset_token TEXT,
    reset_token_expires INTEGER,
    is_admin INTEGER DEFAULT 0,
    has_approved_nomination INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- Bosses table
  CREATE TABLE IF NOT EXISTS bosses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    industry TEXT NOT NULL,
    function TEXT NOT NULL,
    email TEXT NOT NULL,
    linkedin_profile TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'pending',
    nominator_id INTEGER NOT NULL,
    review TEXT NOT NULL,
    approved_at TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (nominator_id) REFERENCES users(id)
  );

  -- Industries lookup table
  CREATE TABLE IF NOT EXISTS industries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
  );

  -- Functions lookup table
  CREATE TABLE IF NOT EXISTS functions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
  );
`);

// Seed industries
const industries = [
  'Technology', 'Healthcare', 'Finance', 'Education', 'Manufacturing',
  'Retail', 'Media & Entertainment', 'Real Estate', 'Consulting',
  'Non-Profit', 'Government', 'Energy', 'Transportation', 'Hospitality',
  'Agriculture', 'Legal', 'Marketing & Advertising', 'Telecommunications',
  'Pharmaceutical', 'Insurance', 'Construction', 'Automotive', 'Aerospace',
  'Food & Beverage', 'Fashion & Apparel', 'Sports & Recreation', 'Other'
];

const functions = [
  'Engineering', 'Product', 'Design', 'Marketing', 'Sales',
  'Customer Success', 'Operations', 'Finance', 'Human Resources',
  'Legal', 'IT', 'Data & Analytics', 'Research & Development',
  'Supply Chain', 'Quality Assurance', 'Business Development',
  'Strategy', 'Communications', 'Project Management', 'Executive Leadership',
  'Administrative', 'Training & Development', 'Procurement', 'Other'
];

const insertIndustry = db.prepare('INSERT OR IGNORE INTO industries (name) VALUES (?)');
const insertFunction = db.prepare('INSERT OR IGNORE INTO functions (name) VALUES (?)');

industries.forEach(industry => insertIndustry.run(industry));
functions.forEach(func => insertFunction.run(func));

// Create admin user if doesn't exist
const adminExists = db.prepare('SELECT * FROM users WHERE email = ?').get('schifeling@gmail.com');
if (!adminExists) {
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.prepare(`
    INSERT INTO users (first_name, last_name, email, password, linkedin_profile, email_confirmed, is_admin, has_approved_nomination)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run('Admin', 'User', 'schifeling@gmail.com', hashedPassword, 'https://linkedin.com/in/admin', 1, 1, 1);
}

module.exports = db;
