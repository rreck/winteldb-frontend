import { useState, useMemo } from 'react';

/*
 * Regulatory Deadline Calendar — compliance deadlines creating urgency for OmniTrust sales.
 * All dates are regulatory facts from published rules, directives, and standards bodies.
 */

interface Deadline {
  id: string;
  date: Date;
  dateLabel: string;
  regulation: string;
  description: string;
  solutionFit: 'DLM' | 'ILM' | 'Both';
  industry: string;
}

const DEADLINES: Deadline[] = [
  {
    id: 'fda-qmsr',
    date: new Date('2026-02-01'),
    dateLabel: 'Feb 2026',
    regulation: 'FDA QMSR Effective',
    description: 'FDA Quality Management System Regulation (21 CFR 820 replacement) takes effect, requiring medical device manufacturers to adopt ISO 13485-aligned quality systems with cybersecurity documentation.',
    solutionFit: 'ILM',
    industry: 'Medical Devices',
  },
  {
    id: 'tls-200',
    date: new Date('2026-03-15'),
    dateLabel: 'Mar 15, 2026',
    regulation: 'TLS 200-Day Certificate Lifetime',
    description: 'CA/Browser Forum ballot SC-081 takes effect. Maximum TLS certificate lifetime drops to 200 days, forcing organizations to automate certificate renewal or face outages.',
    solutionFit: 'DLM',
    industry: 'All Industries',
  },
  {
    id: 'faa-cyber',
    date: new Date('2026-03-15'),
    dateLabel: 'Mar 2026',
    regulation: 'FAA Aircraft Cybersecurity Final Rule',
    description: 'FAA expected to publish final rule on aircraft cybersecurity standards (14 CFR Part 25 amendment), mandating secure-by-design avionics and supply chain attestation.',
    solutionFit: 'Both',
    industry: 'Aviation',
  },
  {
    id: 'nerc-cip',
    date: new Date('2026-04-01'),
    dateLabel: 'Apr 1, 2026',
    regulation: 'NERC CIP-003-9 Vendor Access',
    description: 'NERC CIP-003-9 requires electric utilities to enforce identity-verified, cryptographically authenticated remote access for all third-party vendors touching BES Cyber Systems.',
    solutionFit: 'Both',
    industry: 'Energy / Utilities',
  },
  {
    id: 'tsa-pipeline',
    date: new Date('2026-05-02'),
    dateLabel: 'May 2, 2026',
    regulation: 'TSA Pipeline Security Directive Expires',
    description: 'TSA Security Directive Pipeline-2021-02 series expires. Pipeline operators must demonstrate continuous compliance or face enforcement gaps during reauthorization.',
    solutionFit: 'ILM',
    industry: 'Oil & Gas / Pipelines',
  },
  {
    id: 'nis2-de',
    date: new Date('2026-06-30'),
    dateLabel: 'Jun 30, 2026',
    regulation: 'Germany NIS2 Audit Deadline',
    description: 'Germany\'s NIS2 implementation (NIS2UmsuCG) requires essential and important entities to complete first mandatory cybersecurity audit and report findings to BSI.',
    solutionFit: 'Both',
    industry: 'Critical Infrastructure (EU)',
  },
  {
    id: 'eu-cra-vuln',
    date: new Date('2026-09-11'),
    dateLabel: 'Sep 11, 2026',
    regulation: 'EU CRA Vulnerability Reporting Begins',
    description: 'EU Cyber Resilience Act Article 14 obligation activates. Manufacturers must report actively exploited vulnerabilities in products with digital elements to ENISA within 24 hours.',
    solutionFit: 'Both',
    industry: 'Technology / IoT',
  },
  {
    id: 'fips-140-2',
    date: new Date('2026-09-21'),
    dateLabel: 'Sep 21, 2026',
    regulation: 'FIPS 140-2 Moves to Historical',
    description: 'NIST retires FIPS 140-2 to Historical status. All new federal cryptographic module validations must be FIPS 140-3. Existing 140-2 certs remain valid but cannot be updated.',
    solutionFit: 'DLM',
    industry: 'Federal / Defense',
  },
  {
    id: 'cmmc-phase2',
    date: new Date('2026-11-10'),
    dateLabel: 'Nov 10, 2026',
    regulation: 'CMMC Phase 2 — C3PAO Required',
    description: 'CMMC 2.0 Phase 2 begins. DoD contracts requiring Level 2 certification must use an accredited C3PAO for third-party assessment. Self-assessment no longer accepted for prioritized acquisitions.',
    solutionFit: 'Both',
    industry: 'Defense Industrial Base',
  },
  {
    id: 'cnsa-2',
    date: new Date('2027-01-01'),
    dateLabel: 'Jan 1, 2027',
    regulation: 'CNSA 2.0 — All New NSS Acquisitions',
    description: 'NSA CNSA 2.0 timeline requires all new National Security System acquisitions to support quantum-resistant algorithms (ML-KEM, ML-DSA). Legacy crypto prohibited in new procurements.',
    solutionFit: 'DLM',
    industry: 'National Security / Intelligence',
  },
  {
    id: 'ny-water',
    date: new Date('2027-01-01'),
    dateLabel: 'Jan 1, 2027',
    regulation: 'NY Water OT Compliance',
    description: 'New York State water utility cybersecurity regulations require operational technology network segmentation, identity management, and encrypted communications for all public water systems.',
    solutionFit: 'ILM',
    industry: 'Water / Utilities',
  },
  {
    id: 'eu-afir',
    date: new Date('2027-07-01'),
    dateLabel: '2027',
    regulation: 'EU AFIR Plug & Charge Mandatory',
    description: 'EU Alternative Fuels Infrastructure Regulation mandates ISO 15118 Plug & Charge with PKI-based vehicle-to-charger authentication at all new public EV charging stations.',
    solutionFit: 'DLM',
    industry: 'Automotive / EV Infrastructure',
  },
  {
    id: 'eu-cra-full',
    date: new Date('2027-12-11'),
    dateLabel: '2027',
    regulation: 'EU CRA Full Compliance',
    description: 'EU Cyber Resilience Act full compliance deadline. All products with digital elements placed on the EU market must meet essential cybersecurity requirements including SBOM, patching, and secure defaults.',
    solutionFit: 'Both',
    industry: 'Technology / IoT',
  },
  {
    id: 'tls-47',
    date: new Date('2029-03-15'),
    dateLabel: '2029',
    regulation: 'TLS 47-Day Certificate Lifetime',
    description: 'CA/Browser Forum SC-081 final phase. Maximum TLS certificate lifetime drops to 47 days, making manual certificate management virtually impossible. Full automation required.',
    solutionFit: 'DLM',
    industry: 'All Industries',
  },
];

const TODAY = new Date();

function daysUntil(target: Date): number {
  const diff = target.getTime() - TODAY.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function getUrgencyColor(days: number): string {
  if (days <= 0) return '#FF3366';
  if (days <= 90) return '#FF3366';
  if (days <= 180) return '#FFAA33';
  if (days <= 365) return '#3B82F6';
  return '#64748B';
}

function getUrgencyLabel(days: number): string {
  if (days <= 0) return 'PAST DUE';
  if (days <= 90) return 'URGENT';
  if (days <= 180) return 'APPROACHING';
  if (days <= 365) return 'UPCOMING';
  return 'FUTURE';
}

function getSolutionBadgeColor(fit: string): { bg: string; text: string } {
  switch (fit) {
    case 'DLM':
      return { bg: 'rgba(0, 102, 255, 0.2)', text: '#66BBFF' };
    case 'ILM':
      return { bg: 'rgba(0, 204, 136, 0.2)', text: '#33FFAA' };
    case 'Both':
      return { bg: 'rgba(168, 85, 247, 0.2)', text: '#C084FC' };
    default:
      return { bg: 'rgba(100, 116, 139, 0.2)', text: '#94A3B8' };
  }
}

type FilterType = 'all' | 'urgent' | 'approaching' | 'upcoming' | 'future';

export default function RegulatoryCalendar() {
  const [filter, setFilter] = useState<FilterType>('all');
  const [solutionFilter, setSolutionFilter] = useState<string>('all');

  const deadlinesWithDays = useMemo(() =>
    DEADLINES.map(d => ({
      ...d,
      daysLeft: daysUntil(d.date),
      urgencyColor: getUrgencyColor(daysUntil(d.date)),
      urgencyLabel: getUrgencyLabel(daysUntil(d.date)),
    })).sort((a, b) => a.date.getTime() - b.date.getTime()),
    []
  );

  const filtered = useMemo(() => {
    return deadlinesWithDays.filter(d => {
      if (filter === 'urgent' && d.daysLeft > 90) return false;
      if (filter === 'approaching' && (d.daysLeft <= 90 || d.daysLeft > 180)) return false;
      if (filter === 'upcoming' && (d.daysLeft <= 180 || d.daysLeft > 365)) return false;
      if (filter === 'future' && d.daysLeft <= 365) return false;
      if (solutionFilter !== 'all' && d.solutionFit !== solutionFilter) return false;
      return true;
    });
  }, [deadlinesWithDays, filter, solutionFilter]);

  const urgentCount = deadlinesWithDays.filter(d => d.daysLeft > 0 && d.daysLeft <= 90).length;
  const approachingCount = deadlinesWithDays.filter(d => d.daysLeft > 90 && d.daysLeft <= 180).length;
  const nextDeadline = deadlinesWithDays.find(d => d.daysLeft > 0);

  return (
    <div className="space-y-6 animate-fade-in" style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div>
        <h1 className="typo-h1" style={{ color: '#E2E8F0', fontSize: '1.6rem', fontWeight: 800 }}>
          Regulatory Deadline Calendar
        </h1>
        <p style={{ color: '#64748B', fontSize: '1rem', marginTop: '4px' }}>
          Compliance deadlines driving OmniTrust sales urgency — sorted chronologically
        </p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={{
          background: '#0F1520',
          border: '1px solid #182030',
          borderTop: '3px solid #FF3366',
          borderRadius: '8px',
          padding: '20px',
        }}>
          <div style={{ color: '#FF3366', fontSize: '2rem', fontWeight: 800 }}>{urgentCount}</div>
          <div style={{ color: '#94A3B8', fontSize: '1rem' }}>Deadlines within 90 days</div>
        </div>
        <div style={{
          background: '#0F1520',
          border: '1px solid #182030',
          borderTop: '3px solid #FFAA33',
          borderRadius: '8px',
          padding: '20px',
        }}>
          <div style={{ color: '#FFAA33', fontSize: '2rem', fontWeight: 800 }}>{approachingCount}</div>
          <div style={{ color: '#94A3B8', fontSize: '1rem' }}>Deadlines in 3-6 months</div>
        </div>
        <div style={{
          background: '#0F1520',
          border: '1px solid #182030',
          borderTop: '3px solid #3B82F6',
          borderRadius: '8px',
          padding: '20px',
        }}>
          <div style={{ color: '#3B82F6', fontSize: '2rem', fontWeight: 800 }}>{deadlinesWithDays.length}</div>
          <div style={{ color: '#94A3B8', fontSize: '1rem' }}>Total tracked deadlines</div>
        </div>
        {nextDeadline && (
          <div style={{
            background: '#0F1520',
            border: '1px solid #182030',
            borderTop: `3px solid ${nextDeadline.urgencyColor}`,
            borderRadius: '8px',
            padding: '20px',
          }}>
            <div style={{ color: nextDeadline.urgencyColor, fontSize: '2rem', fontWeight: 800 }}>
              {nextDeadline.daysLeft}d
            </div>
            <div style={{ color: '#94A3B8', fontSize: '1rem' }}>
              Until {nextDeadline.regulation.split(' ').slice(0, 3).join(' ')}
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="filter-bar" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
        background: '#0F1520',
        border: '1px solid #182030',
        borderRadius: '8px',
        padding: '12px 16px',
      }}>
        <span style={{ color: '#64748B', fontSize: '1rem', fontWeight: 600 }}>Filter:</span>
        {([
          { key: 'all', label: 'All', color: '#E2E8F0' },
          { key: 'urgent', label: 'Urgent (<3mo)', color: '#FF3366' },
          { key: 'approaching', label: 'Approaching (3-6mo)', color: '#FFAA33' },
          { key: 'upcoming', label: 'Upcoming (6-12mo)', color: '#3B82F6' },
          { key: 'future', label: 'Future (12mo+)', color: '#64748B' },
        ] as const).map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              background: filter === f.key ? f.color : 'transparent',
              color: filter === f.key ? '#080C14' : f.color,
              border: `1px solid ${f.color}`,
              borderRadius: '6px',
              padding: '6px 14px',
              fontSize: '1rem',
              fontWeight: filter === f.key ? 700 : 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {f.label}
          </button>
        ))}

        <span style={{ color: '#182030', margin: '0 4px' }}>|</span>
        <span style={{ color: '#64748B', fontSize: '1rem', fontWeight: 600 }}>Solution:</span>
        {(['all', 'DLM', 'ILM', 'Both'] as const).map(s => {
          const colors = s === 'all'
            ? { bg: 'rgba(226, 232, 240, 0.15)', text: '#E2E8F0' }
            : getSolutionBadgeColor(s);
          return (
            <button
              key={s}
              onClick={() => setSolutionFilter(s)}
              style={{
                background: solutionFilter === s ? colors.text : 'transparent',
                color: solutionFilter === s ? '#080C14' : colors.text,
                border: `1px solid ${colors.text}`,
                borderRadius: '6px',
                padding: '6px 14px',
                fontSize: '1rem',
                fontWeight: solutionFilter === s ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {s === 'all' ? 'All' : s}
            </button>
          );
        })}
      </div>

      {/* Vertical Timeline */}
      <div style={{ position: 'relative', paddingLeft: '40px' }}>
        {/* Timeline vertical line */}
        <div style={{
          position: 'absolute',
          left: '15px',
          top: '0',
          bottom: '0',
          width: '2px',
          background: 'linear-gradient(to bottom, #FF3366, #FFAA33, #3B82F6, #64748B)',
          borderRadius: '2px',
        }} />

        {filtered.map((deadline, idx) => {
          const badgeColors = getSolutionBadgeColor(deadline.solutionFit);
          return (
            <div
              key={deadline.id}
              style={{
                position: 'relative',
                marginBottom: idx < filtered.length - 1 ? '24px' : '0',
              }}
            >
              {/* Timeline dot */}
              <div style={{
                position: 'absolute',
                left: '-33px',
                top: '24px',
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                background: deadline.urgencyColor,
                border: `2px solid ${deadline.urgencyColor}`,
                boxShadow: `0 0 12px ${deadline.urgencyColor}55`,
                zIndex: 1,
              }} />

              {/* Card */}
              <div style={{
                background: '#0F1520',
                border: `1px solid #182030`,
                borderLeft: `4px solid ${deadline.urgencyColor}`,
                borderRadius: '8px',
                padding: '20px 24px',
                transition: 'border-color 0.2s',
              }}>
                {/* Top row: date + urgency badge + countdown */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <span style={{
                    color: '#FFFFFF',
                    fontSize: '1.1rem',
                    fontWeight: 800,
                    letterSpacing: '0.02em',
                  }}>
                    {deadline.dateLabel}
                  </span>
                  <span style={{
                    background: `${deadline.urgencyColor}22`,
                    color: deadline.urgencyColor,
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    padding: '2px 10px',
                    borderRadius: '4px',
                    letterSpacing: '0.06em',
                  }}>
                    {deadline.urgencyLabel}
                  </span>
                  <span style={{
                    color: deadline.urgencyColor,
                    fontSize: '1rem',
                    fontWeight: 700,
                    marginLeft: 'auto',
                    fontVariantNumeric: 'tabular-nums',
                  }}>
                    {deadline.daysLeft > 0
                      ? `${deadline.daysLeft} days`
                      : `${Math.abs(deadline.daysLeft)} days ago`}
                  </span>
                </div>

                {/* Regulation name */}
                <h3 style={{
                  color: '#E2E8F0',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  marginBottom: '8px',
                }}>
                  {deadline.regulation}
                </h3>

                {/* Description */}
                <p style={{
                  color: '#94A3B8',
                  fontSize: '1rem',
                  lineHeight: '1.6',
                  marginBottom: '12px',
                }}>
                  {deadline.description}
                </p>

                {/* Bottom row: solution fit + industry */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{
                    background: badgeColors.bg,
                    color: badgeColors.text,
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    padding: '4px 12px',
                    borderRadius: '4px',
                    border: `1px solid ${badgeColors.text}33`,
                  }}>
                    OmniTrust {deadline.solutionFit === 'Both' ? 'DLM + ILM' : deadline.solutionFit}
                  </span>
                  <span style={{
                    background: 'rgba(100, 116, 139, 0.15)',
                    color: '#94A3B8',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    padding: '4px 12px',
                    borderRadius: '4px',
                    border: '1px solid rgba(100, 116, 139, 0.2)',
                  }}>
                    {deadline.industry}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div style={{
            background: '#0F1520',
            border: '1px solid #182030',
            borderRadius: '8px',
            padding: '40px',
            textAlign: 'center',
          }}>
            <p style={{ color: '#64748B', fontSize: '1.1rem' }}>
              No deadlines match the current filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
