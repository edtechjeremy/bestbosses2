import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Award, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">Best Bosses</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/nominate" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              Nominate
            </Link>
            <Link to="/directory" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              Directory
            </Link>
            {user?.isAdmin && (
              <Link to="/admin" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
                Admin
              </Link>
            )}
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500">Hi, {user.firstName}</span>
                <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-4">
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm py-2 px-4">
                Login
              </Link>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <nav className="flex flex-col gap-4">
              <Link
                to="/nominate"
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                Nominate
              </Link>
              <Link
                to="/directory"
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                Directory
              </Link>
              {user?.isAdmin && (
                <Link
                  to="/admin"
                  className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  Admin
                </Link>
              )}
              {user ? (
                <>
                  <span className="text-sm text-gray-500">Hi, {user.firstName}</span>
                  <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-4 w-fit">
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className="btn-primary text-sm py-2 px-4 w-fit" onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
