import { forwardRef } from 'react';
import { Award } from 'lucide-react';

interface CertificateProps {
  firstName: string;
  lastName: string;
}

const Certificate = forwardRef<HTMLDivElement, CertificateProps>(({ firstName, lastName }, ref) => {
  return (
    <div ref={ref} className="certificate w-full max-w-2xl mx-auto" style={{ aspectRatio: '4/3' }}>
      <div className="relative z-10">
        {/* Badge */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
            <Award className="w-12 h-12 text-white" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-3xl md:text-4xl font-bold gradient-text mb-4">
          Certified Best Boss
        </h2>

        {/* Divider */}
        <div className="w-32 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto mb-6 rounded-full"></div>

        {/* Description */}
        <p className="text-gray-600 mb-4">This is to certify that</p>

        {/* Name */}
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
          {firstName} {lastName}
        </h3>

        {/* Recognition text */}
        <p className="text-gray-600 mb-8">
          has been recognized as an outstanding leader by their team.
        </p>

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
          <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-purple-600 rounded-md flex items-center justify-center">
            <Award className="w-4 h-4 text-white" />
          </div>
          <span>Certified by BestBosses.org | Great Leaders, Verified.</span>
        </div>
      </div>
    </div>
  );
});

Certificate.displayName = 'Certificate';

export default Certificate;
