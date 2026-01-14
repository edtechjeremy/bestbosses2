import { Link } from 'react-router-dom';
import { Award, Search, Users, Share2, CheckCircle, Star, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20 lg:py-32">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100 mb-8">
              <Star className="w-5 h-5 text-yellow-500" />
              <span className="text-sm font-medium text-gray-600">The world's first verified boss review site</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold mb-6">
              Find the <span className="gradient-text">Best Bosses</span>
              <br />Before You Apply
            </h1>

            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Stop gambling on your next manager. Discover verified reviews of great leaders
              and find your perfect workplace match.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <>
                  <Link to="/nominate" className="btn-primary flex items-center justify-center gap-2">
                    Nominate a Boss <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link to="/directory" className="btn-secondary flex items-center justify-center gap-2">
                    Browse Directory <Search className="w-5 h-5" />
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn-primary flex items-center justify-center gap-2">
                    Get Started Free <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link to="/directory" className="btn-secondary flex items-center justify-center gap-2">
                    Browse Directory <Search className="w-5 h-5" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Pain Points Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">The Problem We're Solving</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Finding a great boss shouldn't be a matter of luck
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="card bg-gradient-to-br from-blue-50 to-white border-blue-100">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">For Job Seekers</h3>
              <p className="text-gray-600">
                You want to work for the best bosses - but can't find out who's a good boss
                until you start a job. By then, it's too late!
              </p>
            </div>

            <div className="card bg-gradient-to-br from-purple-50 to-white border-purple-100">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">For Hiring Managers</h3>
              <p className="text-gray-600">
                You want to leverage the quality of your leadership to attract better candidates,
                but traditional job descriptions can't convey this.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              A simple, viral loop that celebrates great leadership
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3">1. Nominate</h3>
              <p className="text-gray-600">
                Register and nominate a boss who made a real difference in your career.
                Share why they're exceptional.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3">2. Get Verified</h3>
              <p className="text-gray-600">
                Our team reviews nominations to ensure quality. Once approved,
                you get full access to the directory.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Share2 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3">3. Share & Discover</h3>
              <p className="text-gray-600">
                Share your boss's recognition on LinkedIn. Browse the directory
                to find great leaders at companies you're considering.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Recognize Great Leadership?
          </h2>
          <p className="text-blue-100 mb-10 max-w-2xl mx-auto text-lg">
            Join the movement to celebrate the best bosses and help others find
            workplaces with exceptional leaders.
          </p>
          {user ? (
            <Link
              to="/nominate"
              className="inline-flex items-center gap-2 bg-white text-blue-600 font-semibold py-4 px-8 rounded-lg transition-all duration-200 hover:shadow-xl hover:-translate-y-1"
            >
              Nominate a Boss Now <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-white text-blue-600 font-semibold py-4 px-8 rounded-lg transition-all duration-200 hover:shadow-xl hover:-translate-y-1"
            >
              Get Started Free <ArrowRight className="w-5 h-5" />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
