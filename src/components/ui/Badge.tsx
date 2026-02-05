'use client';

import { type Severity } from '@/types';

interface BadgeProps {
  severity?: Severity;
  variant?: 'default' | 'outline';
  children: React.ReactNode;
  className?: string;
}

const severityClasses: Record<Severity, string> = {
  green: 'bg-risk-green/20 text-risk-green border-risk-green/30',
  yellow: 'bg-risk-yellow/20 text-risk-yellow border-risk-yellow/30',
  red: 'bg-risk-red/20 text-risk-red border-risk-red/30',
};

export function Badge({
  severity,
  variant = 'default',
  children,
  className = '',
}: BadgeProps) {
  const baseClasses =
    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border';

  const variantClasses = severity
    ? severityClasses[severity]
    : variant === 'outline'
    ? 'bg-transparent border-surface-500 text-surface-300'
    : 'bg-surface-700 border-surface-600 text-surface-200';

  return (
    <span className={`${baseClasses} ${variantClasses} ${className}`}>
      {children}
    </span>
  );
}

export function RiskBadge({ severity }: { severity: Severity }) {
  const labels: Record<Severity, string> = {
    green: 'Low Risk',
    yellow: 'Moderate',
    red: 'High Risk',
  };

  return <Badge severity={severity}>{labels[severity]}</Badge>;
}
