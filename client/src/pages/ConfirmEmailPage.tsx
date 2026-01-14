import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function ConfirmEmailPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const confirmEmail = async () => {
      try {
        const response = await fetch(`/api/auth/confirm/${token}`);
        const data = await response.json();

        if (response.ok) {
          localStorage.setItem('token', data.token);
          setStatus('success');
          setTimeout(() => navigate('/nominate'), 2000);
        } else {
          setError(data.error || 'Confirmation failed');
          setStatus('error');
        }
      } catch (err) {
        setError('Confirmation failed. Please try again.');
        setStatus('error');
      }
    };

    confirmEmail();
  }, [token, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full text-center">
        <div className="card">
          {status === 'loading' && (
            <>
              <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Confirming Your Email...</h2>
              <p className="text-gray-600">Please wait while we verify your email address.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Email Confirmed!</h2>
              <p className="text-gray-600 mb-6">
                Your email has been verified. Redirecting you to nominate your first boss...
              </p>
              <Link to="/nominate" className="btn-primary inline-block">
                Nominate a Boss
              </Link>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <XCircle className="w-10 h-10 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Confirmation Failed</h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <Link to="/login" className="btn-secondary inline-block">
                Back to Login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
