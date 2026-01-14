import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchWithAuth } from '../utils/api';
import { Nomination } from '../types';
import {
  Loader2,
  CheckCircle,
  XCircle,
  Users,
  Award,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface Stats {
  totalNominations: number;
  pendingNominations: number;
  approvedNominations: number;
  totalUsers: number;
}

export default function AdminPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('pending');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [processing, setProcessing] = useState<number | null>(null);

  useEffect(() => {
    if (!user?.isAdmin) {
      navigate('/');
      return;
    }
    loadData();
  }, [user, navigate, filter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const [nominationsRes, statsRes] = await Promise.all([
        fetchWithAuth(`/admin/nominations${params}`),
        fetchWithAuth('/admin/stats'),
      ]);

      const nominationsData = await nominationsRes.json();
      const statsData = await statsRes.json();

      setNominations(nominationsData);
      setStats(statsData);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    setProcessing(id);
    try {
      const response = await fetchWithAuth(`/admin/nominations/${id}/approve`, {
        method: 'POST',
      });

      if (response.ok) {
        loadData();
      }
    } catch (err) {
      console.error('Error approving nomination:', err);
    } finally {
      setProcessing(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this nomination?')) return;

    setProcessing(id);
    try {
      const response = await fetchWithAuth(`/admin/nominations/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        loadData();
      }
    } catch (err) {
      console.error('Error deleting nomination:', err);
    } finally {
      setProcessing(null);
    }
  };

  if (!user?.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold gradient-text mb-8">Admin Dashboard</h1>

        {/* Stats */}
        {stats && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="card">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalNominations}</p>
                  <p className="text-sm text-gray-500">Total Nominations</p>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.pendingNominations}</p>
                  <p className="text-sm text-gray-500">Pending Review</p>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.approvedNominations}</p>
                  <p className="text-sm text-gray-500">Approved</p>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
                  <p className="text-sm text-gray-500">Registered Users</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'pending'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'approved'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            All
          </button>
        </div>

        {/* Nominations List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : nominations.length === 0 ? (
          <div className="card text-center py-12">
            <Award className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No {filter !== 'all' ? filter : ''} nominations found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {nominations.map((nomination) => (
              <div key={nomination.id} className="card">
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedId(expandedId === nomination.id ? null : nomination.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold">
                      {nomination.firstName[0]}{nomination.lastName[0]}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {nomination.firstName} {nomination.lastName}
                      </h3>
                      <p className="text-sm text-gray-500">{nomination.company}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        nomination.status === 'approved'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {nomination.status}
                    </span>
                    {expandedId === nomination.id ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>

                {expandedId === nomination.id && (
                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Boss Details</h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="text-gray-500">Email:</span> {nomination.email}</p>
                          <p><span className="text-gray-500">Location:</span> {nomination.location}</p>
                          <p><span className="text-gray-500">Industry:</span> {nomination.industry}</p>
                          <p><span className="text-gray-500">Function:</span> {nomination.function}</p>
                          <p>
                            <span className="text-gray-500">LinkedIn:</span>{' '}
                            <a
                              href={nomination.linkedinProfile}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                            >
                              View Profile <ExternalLink className="w-3 h-3" />
                            </a>
                          </p>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Nominator Details</h4>
                        <div className="space-y-2 text-sm">
                          <p>
                            <span className="text-gray-500">Name:</span>{' '}
                            {nomination.nominator.firstName} {nomination.nominator.lastName}
                          </p>
                          <p><span className="text-gray-500">Email:</span> {nomination.nominator.email}</p>
                          <p>
                            <span className="text-gray-500">LinkedIn:</span>{' '}
                            <a
                              href={nomination.nominator.linkedinProfile}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                            >
                              View Profile <ExternalLink className="w-3 h-3" />
                            </a>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-6">
                      <h4 className="font-medium text-gray-900 mb-3">Review</h4>
                      <blockquote className="text-gray-700 italic border-l-4 border-blue-600 pl-4">
                        "{nomination.review}"
                      </blockquote>
                    </div>

                    <div className="flex gap-3">
                      {nomination.status === 'pending' && (
                        <button
                          onClick={() => handleApprove(nomination.id)}
                          disabled={processing === nomination.id}
                          className="btn-primary flex items-center gap-2"
                        >
                          {processing === nomination.id ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <CheckCircle className="w-5 h-5" />
                          )}
                          Approve
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(nomination.id)}
                        disabled={processing === nomination.id}
                        className="px-4 py-2 bg-red-50 text-red-600 font-medium rounded-lg hover:bg-red-100 transition-colors flex items-center gap-2"
                      >
                        <XCircle className="w-5 h-5" />
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
