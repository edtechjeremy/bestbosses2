import { Link } from 'react-router-dom';
import { MapPin, Building2, Briefcase, Factory } from 'lucide-react';
import { Boss } from '../types';

interface BossCardProps {
  boss: Boss;
  hasAccess: boolean;
}

export default function BossCard({ boss, hasAccess }: BossCardProps) {
  const cardContent = (
    <div className={`card h-full ${!hasAccess ? 'blur-overlay' : ''}`}>
      <div className="relative z-10">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {boss.firstName} {boss.lastName}
        </h3>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <Building2 className="w-4 h-4" />
            <span>{boss.company}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <MapPin className="w-4 h-4" />
            <span>{boss.location}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <Factory className="w-4 h-4" />
            <span>{boss.industry}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <Briefcase className="w-4 h-4" />
            <span>{boss.function}</span>
          </div>
        </div>

        {hasAccess && boss.reviewSnippet && (
          <p className="text-gray-500 text-sm italic">
            "{boss.reviewSnippet}"
          </p>
        )}
      </div>
    </div>
  );

  if (hasAccess) {
    return (
      <Link to={`/boss/${boss.slug}`} className="block">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
