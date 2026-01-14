import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchWithAuth } from '../utils/api';
import { Boss } from '../types';
import Certificate from '../components/Certificate';
import { toPng } from 'html-to-image';
import {
  MapPin,
  Building2,
  Briefcase,
  Factory,
  Linkedin,
  Download,
  Share2,
  Loader2,
  Lock,
  ExternalLink,
  Award,
  BadgePlus,
  Mail
} from 'lucide-react';

export default function BossProfilePage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [boss, setBoss] = useState<Boss | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadBoss();
  }, [slug]);

  const loadBoss = async () => {
    setLoading(true);
    try {
      const response = await fetchWithAuth(`/bosses/${slug}`);
      const data = await response.json();

      if (response.ok) {
        setBoss(data.boss);
        setHasAccess(data.hasAccess);
      }
    } catch (err) {
      console.error('Error loading boss:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCertificate = async () => {
    if (!certificateRef.current || !boss) return;

    setDownloading(true);
    try {
      const dataUrl = await toPng(certificateRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });

      const link = document.createElement('a');
      link.download = `${boss.firstName}-${boss.lastName}-best-boss-certificate.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error downloading certificate:', err);
    } finally {
      setDownloading(false);
    }
  };

  const getLinkedInShareUrl = () => {
    if (!boss) return '';
    const profileUrl = window.location.href;
    const text = encodeURIComponent(
      `🏆 Congratulations to ${boss.firstName} ${boss.lastName} for being recognized as a Certified #BestBoss!\n\nWho's a manager who made a big difference in your career?\n\nGive 'em a little ❤️ today!`
    );
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(profileUrl)}&text=${text}`;
  };

  const getLinkedInCertUrl = () => {
    if (!boss) return '';
    const today = new Date();
    const profileUrl = window.location.href;
    return `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent('Certified Best Boss')}&organizationId=99177270&issueYear=${today.getFullYear()}&issueMonth=${today.getMonth() + 1}&certUrl=${encodeURIComponent(profileUrl)}`;
  };

  const getJobPostingMailto = () => {
    if (!boss) return '';
    const profileUrl = window.location.href;
    const subject = encodeURIComponent('Add to My Job Posting');
    const body = encodeURIComponent(
      `Just forward this email to your recruiter:\n\nCan you please add the following bullet to our "What We Offer" section:\n\n• Work with a BestBoss.org-certified top manager. Learn more here: ${profileUrl}`
    );
    return `mailto:?subject=${subject}&body=${body}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!boss) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Boss Not Found</h2>
          <Link to="/directory" className="btn-primary inline-block">
            Back to Directory
          </Link>
        </div>
      </div>
    );
  }

  const AccessPrompt = () => (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-white/80 backdrop-blur-sm">
      <div className="max-w-md w-full mx-4 text-center">
        <div className="card border-2 border-blue-100">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Unlock Full Profile</h2>
          <p className="text-gray-600 mb-6">
            To view the full review and all details about {boss.firstName} {boss.lastName},
            register and submit an approved nomination to unlock lifetime access.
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
      <div className="max-w-4xl mx-auto">
        {/* Boss Info Card */}
        <div className="card mb-8">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold">
                {boss.firstName[0]}{boss.lastName[0]}
              </div>
            </div>
            <div className="flex-grow">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {boss.firstName} {boss.lastName}
              </h1>
              <div className="grid sm:grid-cols-2 gap-3 mb-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Building2 className="w-5 h-5" />
                  <span>{boss.company}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-5 h-5" />
                  <span>{boss.location}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Factory className="w-5 h-5" />
                  <span>{boss.industry}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Briefcase className="w-5 h-5" />
                  <span>{boss.function}</span>
                </div>
              </div>
              {hasAccess && boss.linkedinProfile && (
                <a
                  href={boss.linkedinProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700"
                >
                  <Linkedin className="w-5 h-5" />
                  View LinkedIn Profile
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Review Section */}
        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-6 h-6 text-blue-600" />
            Why They're a Best Boss
          </h2>
          {hasAccess ? (
            <>
              <blockquote className="text-gray-700 text-lg italic border-l-4 border-blue-600 pl-4 mb-4">
                "{boss.review}"
              </blockquote>
              {boss.nominator && (
                <p className="text-gray-500">
                  — Nominated by{' '}
                  <a
                    href={boss.nominator.linkedinProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    {boss.nominator.firstName} {boss.nominator.lastName}
                  </a>
                </p>
              )}
            </>
          ) : (
            <div className="bg-gray-100 rounded-lg p-8 text-center">
              <Lock className="w-8 h-8 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">
                Review hidden. Register and nominate a boss to unlock.
              </p>
            </div>
          )}
        </div>

        {/* Certificate Section */}
        <div className="card mb-8" id="download-certificate">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Award className="w-6 h-6 text-blue-600" />
            Certificate of Recognition
          </h2>
          <div className="mb-6">
            <Certificate
              ref={certificateRef}
              firstName={boss.firstName}
              lastName={boss.lastName}
            />
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={handleDownloadCertificate}
              disabled={downloading}
              className="btn-primary flex items-center gap-2"
            >
              {downloading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Download Certificate
                </>
              )}
            </button>
            <a
              href={getLinkedInShareUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-linkedin flex items-center gap-2"
            >
              <Share2 className="w-5 h-5" />
              Share on LinkedIn
            </a>
          </div>
        </div>

        {/* Share Options (visible to all) */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Share2 className="w-6 h-6 text-blue-600" />
            Share This Recognition
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <a
              href={getLinkedInShareUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="card hover:border-blue-200 flex items-center gap-4"
            >
              <div className="w-12 h-12 bg-[#0077b5] rounded-xl flex items-center justify-center">
                <Linkedin className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Post on LinkedIn</h3>
                <p className="text-sm text-gray-500">Share with your network</p>
              </div>
            </a>
            <a
              href={getLinkedInCertUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="card hover:border-blue-200 flex items-center gap-4"
            >
              <div className="w-12 h-12 bg-[#0077b5] rounded-xl flex items-center justify-center">
                <BadgePlus className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Add to LinkedIn Profile</h3>
                <p className="text-sm text-gray-500">Add as a certification</p>
              </div>
            </a>
            <a
              href={getJobPostingMailto()}
              className="card hover:border-blue-200 flex items-center gap-4"
            >
              <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Add to Job Posting</h3>
                <p className="text-sm text-gray-500">Email your recruiter</p>
              </div>
            </a>
            <button
              onClick={handleDownloadCertificate}
              disabled={downloading}
              className="card hover:border-blue-200 flex items-center gap-4 text-left"
            >
              <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center">
                <Download className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Download Certificate</h3>
                <p className="text-sm text-gray-500">Save as PNG image</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {!hasAccess && <AccessPrompt />}
    </div>
  );
}
