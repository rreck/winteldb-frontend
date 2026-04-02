import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  accent?: 'blue' | 'green' | 'amber' | 'red' | 'violet';
}

const accentMap = {
  blue: {
    border: '#3399FF',
    iconBg: 'rgba(27, 79, 114, 0.15)',
    iconBorder: 'rgba(46, 134, 193, 0.25)',
    iconColor: '#66BBFF',
  },
  green: {
    border: '#00CC88',
    iconBg: 'rgba(39, 174, 96, 0.12)',
    iconBorder: 'rgba(39, 174, 96, 0.25)',
    iconColor: '#33FFAA',
  },
  amber: {
    border: '#FFAA33',
    iconBg: 'rgba(243, 156, 18, 0.1)',
    iconBorder: 'rgba(243, 156, 18, 0.25)',
    iconColor: '#FFD700',
  },
  red: {
    border: '#FF3366',
    iconBg: 'rgba(192, 57, 43, 0.1)',
    iconBorder: 'rgba(192, 57, 43, 0.25)',
    iconColor: '#FF5577',
  },
  violet: {
    border: '#AA44FF',
    iconBg: 'rgba(142, 68, 173, 0.1)',
    iconBorder: 'rgba(142, 68, 173, 0.25)',
    iconColor: '#CC88FF',
  },
};

const trendColors = {
  up: '#33FFAA',
  down: '#FF5577',
  neutral: '#64748B',
};

export default function MetricCard({ label, value, icon: Icon, change, trend, accent = 'blue' }: MetricCardProps) {
  const a = accentMap[accent];

  return (
    <div
      className="card p-4 relative overflow-hidden"
      style={{ borderLeft: `4px solid ${a.border}` }}
    >
      {/* Subtle gradient glow in top right */}
      <div
        className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-[0.04]"
        style={{ background: a.border }}
      />

      <div className="flex items-center justify-between mb-3">
        <span className="typo-label">{label}</span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{
            background: a.iconBg,
            border: `1px solid ${a.iconBorder}`,
          }}
        >
          <Icon className="w-4 h-4" style={{ color: a.iconColor }} />
        </div>
      </div>
      <div className="flex items-end gap-2">
        <span className="text-[1.75rem] font-bold leading-none" style={{ color: '#F1F5F9' }}>
          {value}
        </span>
        {change && trend && (
          <span
            className="text-[0.95rem] font-medium mb-0.5"
            style={{ color: trendColors[trend] }}
          >
            {change}
          </span>
        )}
      </div>
    </div>
  );
}
