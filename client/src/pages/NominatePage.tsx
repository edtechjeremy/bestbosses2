import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getIndustries, getFunctions, fetchWithAuth } from '../utils/api';
import { Loader2, CheckCircle, Award } from 'lucide-react';

export default function NominatePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    company: '',
    location: '',
    industry: '',
    function: '',
    email: '',
    linkedinProfile: '',
    review: '',
  });
  const [industries, setIndustries] = useState<string[]>([]);
  const [functions, setFunctions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      const [industriesData, functionsData] = await Promise.all([
        getIndustries(),
        getFunctions(),
      ]);
      setIndustries(industriesData);
      setFunctions(functionsData);
    };
    loadData();
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full text-center">
          <div className="card">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Award className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Sign In Required</h2>
            <p className="text-gray-600 mb-6">
              You need to be logged in to nominate a boss. Create a free account to get started!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/register" className="btn-primary">
                Create Account
              </Link>
              <Link to="/login" className="btn-secondary">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.review.length < 100) {
      setError('Review must be at least 100 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await fetchWithAuth('/nominations', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
      } else {
        setError(data.error || 'Nomination failed');
      }
    } catch (err) {
      setError('Nomination failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full text-center">
          <div className="card">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Nomination Submitted!</h2>
            <p className="text-gray-600 mb-6">
              Thank you for nominating <strong>{formData.firstName} {formData.lastName}</strong>.
              Our team will review your submission and notify you once it's approved.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => {
                  setSuccess(false);
                  setFormData({
                    firstName: '',
                    lastName: '',
                    company: '',
                    location: '',
                    industry: '',
                    function: '',
                    email: '',
                    linkedinProfile: '',
                    review: '',
                  });
                }}
                className="btn-primary"
              >
                Nominate Another
              </button>
              <Link to="/directory" className="btn-secondary">
                View Directory
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">Nominate a Best Boss</h1>
          <p className="text-gray-600">
            Recognize a manager who made a real difference in your career
          </p>
        </div>

        <div className="card">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="label">First Name *</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label htmlFor="lastName" className="label">Last Name *</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="company" className="label">Current Company *</label>
              <input
                type="text"
                id="company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Google, Microsoft, Startup Inc."
                required
              />
            </div>

            <div>
              <label htmlFor="location" className="label">Location *</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., San Francisco, CA"
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="industry" className="label">Industry *</label>
                <select
                  id="industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Select Industry</option>
                  {industries.map((industry) => (
                    <option key={industry} value={industry}>
                      {industry}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="function" className="label">Function *</label>
                <select
                  id="function"
                  name="function"
                  value={formData.function}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Select Function</option>
                  {functions.map((func) => (
                    <option key={func} value={func}>
                      {func}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label">Boss's Email Address *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input-field"
                placeholder="boss@company.com"
                required
              />
            </div>

            <div>
              <label htmlFor="linkedinProfile" className="label">Boss's LinkedIn Profile *</label>
              <input
                type="url"
                id="linkedinProfile"
                name="linkedinProfile"
                value={formData.linkedinProfile}
                onChange={handleChange}
                className="input-field"
                placeholder="https://linkedin.com/in/theirbossprofile"
                required
              />
            </div>

            <div>
              <label htmlFor="review" className="label">
                Why would you recommend this person as a Best Boss? *
              </label>
              <textarea
                id="review"
                name="review"
                value={formData.review}
                onChange={handleChange}
                className="input-field min-h-[150px]"
                placeholder="Share specific examples of what makes this person an exceptional leader. What did they do that made a difference in your career?"
                required
              />
              <p className={`text-sm mt-1 ${formData.review.length < 100 ? 'text-red-500' : 'text-green-600'}`}>
                {formData.review.length}/100 characters minimum
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Nomination'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
