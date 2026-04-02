interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'sentiment' | 'solution' | 'region' | 'tier' | 'signal';
}

/*
 * Luscher Color Psychology Badge System:
 *   Yellow = new / opportunity / attention needed
 *   Blue = qualified / OmniTrust / trust
 *   Violet = pursuing / strategic / transformation
 *   Green = won / strength / positive
 *   Red = lost / threat / danger
 *   Gray = expired / inactive / baseline
 */

interface BadgeStyle {
  bg: string;
  color: string;
  border: string;
}

const colorMaps: Record<string, Record<string, BadgeStyle>> = {
  default: {
    new:        { bg: 'rgba(241, 196, 15, 0.12)', color: '#FFD700', border: 'rgba(241, 196, 15, 0.25)' },
    qualified:  { bg: 'rgba(46, 134, 193, 0.12)', color: '#66BBFF', border: 'rgba(46, 134, 193, 0.25)' },
    contacted:  { bg: 'rgba(46, 134, 193, 0.15)', color: '#3399FF', border: 'rgba(46, 134, 193, 0.3)' },
    pursuing:   { bg: 'rgba(142, 68, 173, 0.12)', color: '#CC88FF', border: 'rgba(142, 68, 173, 0.25)' },
    won:        { bg: 'rgba(39, 174, 96, 0.12)', color: '#33FFAA', border: 'rgba(39, 174, 96, 0.25)' },
    lost:       { bg: 'rgba(192, 57, 43, 0.12)', color: '#FF5577', border: 'rgba(192, 57, 43, 0.25)' },
    expired:    { bg: 'rgba(100, 116, 139, 0.12)', color: '#64748B', border: 'rgba(100, 116, 139, 0.25)' },
    active:     { bg: 'rgba(39, 174, 96, 0.12)', color: '#33FFAA', border: 'rgba(39, 174, 96, 0.25)' },
    monitoring: { bg: 'rgba(243, 156, 18, 0.12)', color: '#FFAA33', border: 'rgba(243, 156, 18, 0.25)' },
    archived:   { bg: 'rgba(100, 116, 139, 0.12)', color: '#64748B', border: 'rgba(100, 116, 139, 0.25)' },
    idle:       { bg: 'rgba(100, 116, 139, 0.12)', color: '#64748B', border: 'rgba(100, 116, 139, 0.25)' },
    running:    { bg: 'rgba(39, 174, 96, 0.12)', color: '#33FFAA', border: 'rgba(39, 174, 96, 0.25)' },
    error:      { bg: 'rgba(192, 57, 43, 0.12)', color: '#FF5577', border: 'rgba(192, 57, 43, 0.25)' },
    success:    { bg: 'rgba(39, 174, 96, 0.12)', color: '#33FFAA', border: 'rgba(39, 174, 96, 0.25)' },
    failed:     { bg: 'rgba(192, 57, 43, 0.12)', color: '#FF5577', border: 'rgba(192, 57, 43, 0.25)' },
    blocked:    { bg: 'rgba(243, 156, 18, 0.12)', color: '#FFAA33', border: 'rgba(243, 156, 18, 0.25)' },
    pending:    { bg: 'rgba(100, 116, 139, 0.12)', color: '#64748B', border: 'rgba(100, 116, 139, 0.25)' },
  },
  sentiment: {
    positive: { bg: 'rgba(39, 174, 96, 0.12)', color: '#33FFAA', border: 'rgba(39, 174, 96, 0.25)' },
    negative: { bg: 'rgba(192, 57, 43, 0.12)', color: '#FF5577', border: 'rgba(192, 57, 43, 0.25)' },
    neutral:  { bg: 'rgba(100, 116, 139, 0.12)', color: '#94A3B8', border: 'rgba(100, 116, 139, 0.25)' },
  },
  solution: {
    dlm:  { bg: 'rgba(46, 134, 193, 0.12)', color: '#66BBFF', border: 'rgba(46, 134, 193, 0.25)' },
    ilm:  { bg: 'rgba(142, 68, 173, 0.12)', color: '#CC88FF', border: 'rgba(142, 68, 173, 0.25)' },
    both: { bg: 'rgba(243, 156, 18, 0.12)', color: '#FFAA33', border: 'rgba(243, 156, 18, 0.25)' },
  },
  region: {
    north_america: { bg: 'rgba(46, 134, 193, 0.12)', color: '#66BBFF', border: 'rgba(46, 134, 193, 0.25)' },
    emea:          { bg: 'rgba(39, 174, 96, 0.12)', color: '#33FFAA', border: 'rgba(39, 174, 96, 0.25)' },
    apac:          { bg: 'rgba(243, 156, 18, 0.12)', color: '#FFAA33', border: 'rgba(243, 156, 18, 0.25)' },
    latam:         { bg: 'rgba(142, 68, 173, 0.12)', color: '#CC88FF', border: 'rgba(142, 68, 173, 0.25)' },
  },
  tier: {
    '0': { bg: 'rgba(46, 134, 193, 0.15)', color: '#66BBFF', border: 'rgba(46, 134, 193, 0.3)' },
    '1': { bg: 'rgba(192, 57, 43, 0.12)', color: '#FF5577', border: 'rgba(192, 57, 43, 0.25)' },
    '2': { bg: 'rgba(243, 156, 18, 0.12)', color: '#FFAA33', border: 'rgba(243, 156, 18, 0.25)' },
    '3': { bg: 'rgba(100, 116, 139, 0.12)', color: '#64748B', border: 'rgba(100, 116, 139, 0.25)' },
  },
  signal: {
    product_launch:   { bg: 'rgba(142, 68, 173, 0.12)', color: '#CC88FF', border: 'rgba(142, 68, 173, 0.25)' },
    partnership:      { bg: 'rgba(46, 134, 193, 0.12)', color: '#66BBFF', border: 'rgba(46, 134, 193, 0.25)' },
    customer_win:     { bg: 'rgba(192, 57, 43, 0.12)', color: '#FF5577', border: 'rgba(192, 57, 43, 0.25)' },
    executive_change: { bg: 'rgba(243, 156, 18, 0.12)', color: '#FFAA33', border: 'rgba(243, 156, 18, 0.25)' },
    funding:          { bg: 'rgba(39, 174, 96, 0.12)', color: '#33FFAA', border: 'rgba(39, 174, 96, 0.25)' },
    acquisition:      { bg: 'rgba(192, 57, 43, 0.15)', color: '#FF3366', border: 'rgba(192, 57, 43, 0.3)' },
    regulatory:       { bg: 'rgba(241, 196, 15, 0.12)', color: '#FFD700', border: 'rgba(241, 196, 15, 0.25)' },
    hiring:           { bg: 'rgba(241, 196, 15, 0.1)', color: '#FFD700', border: 'rgba(241, 196, 15, 0.2)' },
    press:            { bg: 'rgba(100, 116, 139, 0.12)', color: '#94A3B8', border: 'rgba(100, 116, 139, 0.25)' },
    rfp:              { bg: 'rgba(46, 134, 193, 0.12)', color: '#66BBFF', border: 'rgba(46, 134, 193, 0.25)' },
    rfi:              { bg: 'rgba(46, 134, 193, 0.1)', color: '#3399FF', border: 'rgba(46, 134, 193, 0.2)' },
    tender:           { bg: 'rgba(142, 68, 173, 0.12)', color: '#CC88FF', border: 'rgba(142, 68, 173, 0.25)' },
    job_signal:       { bg: 'rgba(241, 196, 15, 0.1)', color: '#FFD700', border: 'rgba(241, 196, 15, 0.2)' },
    press_signal:     { bg: 'rgba(100, 116, 139, 0.12)', color: '#94A3B8', border: 'rgba(100, 116, 139, 0.25)' },
    compliance_signal:{ bg: 'rgba(243, 156, 18, 0.12)', color: '#FFAA33', border: 'rgba(243, 156, 18, 0.25)' },
    technology_signal:{ bg: 'rgba(142, 68, 173, 0.12)', color: '#CC88FF', border: 'rgba(142, 68, 173, 0.25)' },
  },
};

const fallback: BadgeStyle = { bg: 'rgba(100, 116, 139, 0.12)', color: '#64748B', border: 'rgba(100, 116, 139, 0.25)' };

export default function StatusBadge({ status, variant = 'default' }: StatusBadgeProps) {
  const style = colorMaps[variant]?.[status] || fallback;
  const label = status.replace(/_/g, ' ');

  return (
    <span
      className="inline-flex items-center rounded-full font-semibold whitespace-nowrap"
      style={{
        background: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        padding: '0.125rem 0.5rem',
        fontSize: '0.5625rem',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        lineHeight: '1.5',
      }}
    >
      {label}
    </span>
  );
}
