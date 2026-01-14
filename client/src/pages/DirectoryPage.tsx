import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchWithAuth } from '../utils/api';
import { Boss } from '../types';
import BossCard from '../components/BossCard';
import { Search, Loader2, Award, Lock } from 'lucide-react';

export default function DirectoryPage() {
  const { user } = useAuth();
  const [bosses, setBosses] = useState<Boss[]>([]);
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadBosses();
  }, [search]);

  const loadBosses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);

      const response = await fetchWithAuth(`/bosses?${params.toString()}`);
      const data = await response.json();

      setBosses(data.bosses);
      setHasAccess(data.hasAccess);
    } catch (err) {
      console.error('Error loading bosses:', err);
    } finally {
      setLoading(false);
    }
  };

  const AccessPrompt = () => (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-white/80 backdrop-blur-sm">
      <div className="max-w-md w-full mx-4 text-center">
        <div className="card border-2 border-blue-100">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Unlock Full Access</h2>
          <p className="text-gray-600 mb-6">
            Just like Glassdoor, to view full boss profiles and reviews, you need to contribute!
            Register and submit an approved nomination to unlock lifetime access.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {user ? (
              <Link to="/nominate" className="btn-primary">
                Nominate a Boss
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary">
                  Create Account
                </Link>
                <Link to="/login" className="btn-secondary">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold gradient-text mb-2">Best Bosses Directory</h1>
          <p className="text-gray-600">
            Discover verified reviews of outstanding leaders
          </p>
        </div>

        {/* Search */}
        <div className="max-w-xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, company, location, industry, or function..."
              className="input-field pl-12"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : bosses.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No bosses found</h3>
            <p className="text-gray-600 mb-6">
              {search
                ? 'Try adjusting your search terms'
                : 'Be the first to nominate a great boss!'}
            </p>
            <Link to="/nominate" className="btn-primary inline-block">
              Nominate a Boss
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bosses.map((boss) => (
              <BossCard key={boss.id} boss={boss} hasAccess={hasAccess} />
            ))}
          </div>
        )}
      </div>

      {!hasAccess && bosses.length > 0 && <AccessPrompt />}
    </div>
  );
}
