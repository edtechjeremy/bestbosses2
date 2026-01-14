# Best Bosses

The world's first site for verified reviews of great bosses.

## Overview

Best Bosses is a platform where job seekers can find verified reviews of outstanding leaders while they're still applying for jobs, and where hiring managers can promote the quality of their leadership to attract better candidates.

## Features

- **User Registration & Authentication**: Register with LinkedIn verification, email confirmation, and password reset
- **Boss Nomination**: Nominate great bosses with detailed reviews
- **Admin Dashboard**: Review and approve nominations
- **Directory**: Search and browse approved boss profiles
- **Certificates**: Download and share Best Boss certificates
- **LinkedIn Integration**: Share recognitions on LinkedIn, add to profiles, and job postings

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js, Express
- **Database**: SQLite (better-sqlite3)
- **Authentication**: JWT

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/bestbosses.git
cd bestbosses
```

2. Install dependencies:
```bash
npm run install-all
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the development servers:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` and the API at `http://localhost:5000`.

### Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `JWT_SECRET` | Secret key for JWT tokens |
| `BASE_URL` | Frontend URL for email links |
| `SMTP_HOST` | SMTP server host |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |

## User Roles

- **Nominator**: Can register, nominate bosses, and view directory (after approval)
- **Boss**: Receives recognition emails and can share their certificate
- **Admin**: Can review and approve nominations (schifeling@gmail.com)

## Project Structure

```
bestbosses/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context providers
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utility functions
│   │   └── types.ts       # TypeScript types
│   └── ...
├── server/                # Express backend
│   ├── routes/           # API routes
│   ├── middleware/       # Express middleware
│   ├── utils/            # Utility functions
│   ├── database.js       # Database setup
│   └── index.js          # Server entry point
└── ...
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/confirm/:token` - Confirm email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password/:token` - Reset password
- `GET /api/auth/me` - Get current user

### Nominations
- `GET /api/nominations/industries` - Get industries list
- `GET /api/nominations/functions` - Get functions list
- `POST /api/nominations` - Create nomination

### Bosses
- `GET /api/bosses` - Get approved bosses (directory)
- `GET /api/bosses/:slug` - Get boss profile

### Admin
- `GET /api/admin/nominations` - Get all nominations
- `GET /api/admin/nominations/:id` - Get single nomination
- `POST /api/admin/nominations/:id/approve` - Approve nomination
- `DELETE /api/admin/nominations/:id` - Delete nomination
- `GET /api/admin/stats` - Get statistics

## License

MIT
