import {
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  Code2,
  HeartHandshake,
  GraduationCap,
} from 'lucide-react';
import type { ActivityType } from '../types';

export function ActivityIcon({ type, className = 'w-5 h-5' }: { type: ActivityType; className?: string }) {
  switch (type) {
    case 'certificate':
      return <Award className={className} aria-hidden="true" />;
    case 'project':
      return <Code2 className={className} aria-hidden="true" />;
    case 'course':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'job':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'volunteering':
      return <HeartHandshake className={className} aria-hidden="true" />;
    case 'award':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'event':
    default:
      return <Calendar className={className} aria-hidden="true" />;
  }
}
