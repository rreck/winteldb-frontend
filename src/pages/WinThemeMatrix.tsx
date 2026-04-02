import { useState, useEffect, useMemo } from 'react';
import api from '../lib/api';

/* ── Types ─────────────────────────────────────────────────── */

interface Company {
  id: string;
  company_name: string;
  tier: number;
  is_competitor: boolean;
  is_omnitrust: boolean;
}

interface Lead {
  id: string;
  title: string;
  company_name: string;
  company_id: string;
  score: number;
  status: string;
  solution_fit: string;
  incumbent_competitor_id: string | null;
}

type CellStrength = 'strong' | 'partial' | 'none';

/* ── Win Theme Data ────────────────────────────────────────── */

interface WinTheme {
  id: number;
  name: string;
  shortName: string;
  color: string;
  strongCompetitors: string[];
  partialCompetitors: string[];
  talkingPoints: Record<string, string>;
  universalTalkingPoint: string;
}

const WIN_THEMES: WinTheme[] = [
  {
    id: 1,
    name: 'Silicon-to-Cloud Vertical Integration',
    shortName: 'Si-to-Cloud',
    color: '#0066FF',
    strongCompetitors: [], // ALL — handled specially
    partialCompetitors: [],
    talkingPoints: {},
    universalTalkingPoint:
      'No competitor spans hardware root-of-trust provisioning at chip manufacturing through enterprise certificate lifecycle management. CyberArk/Venafi starts at servers. Keyfactor starts at enterprise. Device Authority starts at device. ESCRYPT only does automotive. OmniTrust is the only vendor that starts at silicon.',
  },
  {
    id: 2,
    name: 'V2X Monopoly Position',
    shortName: 'V2X Monopoly',
    color: '#FF3366',
    strongCompetitors: ['AUTOCRYPT', 'Commsignia', 'Microsec', 'Nexus', 'BlackBerry Certicom', 'Nexus IN Groupe'],
    partialCompetitors: ['DigiCert', 'Hubject', 'wolfSSL'],
    talkingPoints: {
      AUTOCRYPT: 'Claims tri-standard support but has no production Root CA and no WebTrust accreditation. OmniTrust operates the only globally certified production SCMS Root CA.',
      Commsignia: 'Hardware-only OBU/RSU vendor with no PKI backend. Dependent on OmniTrust SCMS for certificate provisioning.',
      Microsec: 'Hungarian CA with V2X aspirations but no SCMS production deployment. Limited to EU eIDAS certificates.',
      Nexus: 'Nexus IN Groupe is the only productive V2G Root CA but has no SCMS (V2X) capability. Different protocol stack entirely.',
      'Nexus IN Groupe': 'Only productive V2G Root CA but has no SCMS (V2X) capability. Different protocol stack entirely.',
      'BlackBerry Certicom': 'Legacy ECC patent holder but exited active V2X operations. Certicom IP licensed but no production SCMS.',
    },
    universalTalkingPoint:
      'OmniTrust operates the only globally certified production SCMS Root CA with WebTrust accreditation. $60M+ in FHWA V2X grants require SCMS certificates.',
  },
  {
    id: 3,
    name: 'Defense Heritage (EAL6+)',
    shortName: 'Defense EAL6+',
    color: '#AA44FF',
    strongCompetitors: ['CyberArk', 'Keyfactor', 'Device Authority', 'Entrust', 'DigiCert', 'HashiCorp', 'Akeyless', 'wolfSSL', 'AUTOCRYPT', 'MedCrypt', 'ESCRYPT'],
    partialCompetitors: ['Commsignia', 'Microsec', 'C2A Security', 'Northern.tech', 'Crypto Quantique'],
    talkingPoints: {
      CyberArk: 'Israeli IT security origin. No Common Criteria EAL6+ certification. No DO-178B avionics heritage. Cannot compete in classified defense environments.',
      Keyfactor: 'Enterprise PKI only. No Common Criteria certification at any EAL level. No defense platform heritage.',
      'Device Authority': 'IoT-only platform with no FIPS validation and no defense certifications whatsoever.',
      Entrust: 'Certificate authority focused on enterprise TLS/PKI. No embedded defense OS or EAL6+ heritage.',
      DigiCert: 'Commercial CA. Strong in TLS but zero defense/avionics heritage.',
    },
    universalTalkingPoint:
      'INTEGRITY-178B is the only OS with EAL6+ Common Criteria. DO-178B Level A for avionics. Deployed in F-22, F-35, B-2, 787, A380, Orion, GPS III. No competitor has this heritage.',
  },
  {
    id: 4,
    name: 'Competitor Disruption Exploitation',
    shortName: 'Disruption',
    color: '#FFAA33',
    strongCompetitors: ['Entrust', 'CyberArk', 'HashiCorp'],
    partialCompetitors: ['Keyfactor', 'DigiCert'],
    talkingPoints: {
      Entrust: 'Chrome distrust event — every Entrust customer is evaluating alternatives RIGHT NOW. Massive window of opportunity for certificate migration.',
      CyberArk: 'CyberArk acquired Venafi for $1.5B, then Keyfactor poached customers during integration chaos. ABI Research downgraded Venafi to Mainstream.',
      HashiCorp: 'BSL license change alienated open-source community. OpenBao fork gaining traction. IBM acquisition creates additional uncertainty.',
      Keyfactor: 'Benefiting from CyberArk/Venafi disruption but also vulnerable — acquired PrimeKey, InfoSec Global. Integration risk of their own.',
      DigiCert: 'Watching Entrust exodus but constrained to TLS/web PKI. Cannot capture device identity workloads migrating away from Entrust.',
    },
    universalTalkingPoint:
      'Three major disruptions to exploit: Entrust Chrome distrust, CyberArk/Venafi acquisition chaos, and HashiCorp BSL license change.',
  },
  {
    id: 5,
    name: 'PQC First-Mover',
    shortName: 'PQC First',
    color: '#0066FF',
    strongCompetitors: ['wolfSSL', 'AUTOCRYPT', 'Keyfactor'],
    partialCompetitors: ['DigiCert', 'Entrust', 'CyberArk', 'ESCRYPT', 'Crypto Quantique', 'HashiCorp'],
    talkingPoints: {
      wolfSSL: 'Claims first CNSA 2.0 but is a library, not a platform. No device lifecycle management. OmniTrust delivers PQC at the platform level with FIPS validation.',
      AUTOCRYPT: 'Launched ML-DSA PKI but has no FIPS validation. Lab demos only. OmniTrust has production FIPS 203/204/205 support.',
      Keyfactor: 'Acquired InfoSec Global for crypto-agility but only 2 PQC patents. OmniTrust has deeper PQC integration at silicon level.',
      DigiCert: '10 PQC patent applications but no device-level PQC. Limited to certificate-level crypto-agility.',
    },
    universalTalkingPoint:
      'OmniTrust supports FIPS 203/204/205. CNSA 2.0 mandates PQC by Jan 2027 for NSS. PQC readiness is table stakes — but PQC at device level with FIPS is rare.',
  },
  {
    id: 6,
    name: 'Regulatory Wave',
    shortName: 'Regulation',
    color: '#FF3366',
    strongCompetitors: ['ESCRYPT', 'MedCrypt', 'Keyfactor', 'DigiCert', 'Device Authority'],
    partialCompetitors: ['CyberArk', 'Entrust', 'wolfSSL', 'AUTOCRYPT', 'C2A Security', 'Commsignia', 'Microsec', 'Northern.tech'],
    talkingPoints: {
      ESCRYPT: 'Automotive-only (UNECE R155). Cannot serve FDA 524B, EU CRA, NIS2, or TSA directives. Single-sector specialist.',
      MedCrypt: 'Medical-only (FDA 524B). Cannot serve automotive, defense, energy, or industrial IoT sectors.',
      Keyfactor: 'Enterprise PKI covers NIS2 and some EU CRA but no automotive or medical device expertise.',
      DigiCert: 'Strong in TLS compliance but limited to certificate lifecycle. No device-level regulatory compliance.',
      'Device Authority': 'IoT identity but narrow regulatory coverage. No automotive, medical, or defense compliance.',
    },
    universalTalkingPoint:
      'Every sector now mandates cybersecurity: FDA 524B, EU CRA, NIS2, UNECE R155, TSA pipeline, NERC CIP-003-9. Competitors are specialists. OmniTrust DLM+ILM serves ALL regulated sectors.',
  },
  {
    id: 7,
    name: 'Financial Stability',
    shortName: 'Fin. Stability',
    color: '#AA44FF',
    strongCompetitors: ['AUTOCRYPT', 'Device Authority', 'Crypto Quantique', 'Akeyless', 'C2A Security', 'Northern.tech'],
    partialCompetitors: ['Commsignia', 'Microsec', 'MedCrypt', 'wolfSSL'],
    talkingPoints: {
      AUTOCRYPT: 'Burning KRW 13B/yr with only KRW 5.25B cash remaining. Will they exist in 3 years? OmniTrust parent profitable since 1982.',
      'Device Authority': '31 employees, ~$4M revenue. Existential risk for enterprise buyers needing 10+ year vendor commitment.',
      'Crypto Quantique': '45 people, pre-revenue. Interesting quantum-derived keys but no proven business model.',
      Akeyless: 'VC-funded secrets management. Burning investor capital. No path to profitability disclosed.',
      'C2A Security': 'Small Israeli automotive cybersecurity startup. Limited funding runway.',
      'Northern.tech': 'Open-source OTA update company. Mender is the product. Small team, niche market.',
    },
    universalTalkingPoint:
      'Green Hills Software profitable since 1982 (44 years). OmniTrust parent stability is a procurement differentiator for enterprise buyers who need 10+ year vendor commitment.',
  },
  {
    id: 8,
    name: 'EV Charging PKI',
    shortName: 'EV Charging',
    color: '#FFAA33',
    strongCompetitors: ['DigiCert', 'Nexus', 'Nexus IN Groupe', 'Hubject'],
    partialCompetitors: ['Commsignia', 'ESCRYPT', 'Keyfactor'],
    talkingPoints: {
      DigiCert: 'Leads SAE EVPKI but is a certificate vendor, not an ecosystem operator. OmniTrust SCMS + CharIN membership = ready-made alternative.',
      Nexus: 'Nexus IN Groupe is the only productive V2G Root CA. Forming a duopoly with Hubject that the market wants broken.',
      'Nexus IN Groupe': 'Only productive V2G Root CA. Market explicitly wants a third PKI provider to break the duopoly.',
      Hubject: 'Dominant Plug&Charge ecosystem operator. EU AFIR mandates ISO 15118 by 2027. The market wants alternatives to Hubject monopoly.',
    },
    universalTalkingPoint:
      'EU AFIR mandates ISO 15118 Plug&Charge by 2027. US NEVI requires cybersecurity. ChargePoint ships all hardware ISO 15118 capable. The market explicitly wants a third PKI provider.',
  },
];

/* ── Helpers ───────────────────────────────────────────────── */

function getCellStrength(theme: WinTheme, companyName: string): CellStrength {
  // Theme 1 (Silicon-to-Cloud) applies strongly to ALL competitors
  if (theme.id === 1) return 'strong';

  const norm = companyName.toLowerCase();
  const isStrong = theme.strongCompetitors.some(
    (c) => norm.includes(c.toLowerCase()) || c.toLowerCase().includes(norm),
  );
  if (isStrong) return 'strong';

  const isPartial = theme.partialCompetitors.some(
    (c) => norm.includes(c.toLowerCase()) || c.toLowerCase().includes(norm),
  );
  if (isPartial) return 'partial';

  return 'none';
}

function getTalkingPoint(theme: WinTheme, companyName: string): string {
  // Check exact key first, then fuzzy match
  if (theme.talkingPoints[companyName]) return theme.talkingPoints[companyName];
  const key = Object.keys(theme.talkingPoints).find(
    (k) =>
      companyName.toLowerCase().includes(k.toLowerCase()) ||
      k.toLowerCase().includes(companyName.toLowerCase()),
  );
  if (key) return theme.talkingPoints[key];
  return theme.universalTalkingPoint;
}

function getThemesForLead(lead: Lead, companies: Company[]): WinTheme[] {
  // If the lead has an incumbent competitor, find which themes apply
  const incumbentName =
    companies.find((c) => c.id === lead.incumbent_competitor_id)?.company_name || '';
  if (!incumbentName) {
    // No specific competitor — return universal themes (1, 5, 6)
    return WIN_THEMES.filter((t) => [1, 5, 6].includes(t.id));
  }
  return WIN_THEMES.filter((t) => getCellStrength(t, incumbentName) !== 'none');
}

/* ── Cell Colors ───────────────────────────────────────────── */

const cellStyles: Record<CellStrength, { bg: string; color: string; label: string }> = {
  strong: { bg: 'rgba(0, 204, 136, 0.35)', color: '#33FFAA', label: 'Strong' },
  partial: { bg: 'rgba(255, 170, 51, 0.25)', color: '#FFD700', label: 'Partial' },
  none: { bg: 'transparent', color: '#283848', label: '' },
};

/* ── Component ─────────────────────────────────────────────── */

export default function WinThemeMatrix() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedCell, setSelectedCell] = useState<{ themeId: number; companyName: string } | null>(null);
  const [showLeadMap, setShowLeadMap] = useState(false);

  useEffect(() => {
    api.get<Company[]>('/companies').then(setCompanies).catch(() => {});
    api.get<Lead[]>('/leads').then(setLeads).catch(() => {});
  }, []);

  const competitors = useMemo(
    () =>
      companies
        .filter((c) => c.is_competitor && c.company_name)
        .sort((a, b) => (a.tier ?? 3) - (b.tier ?? 3) || a.company_name.localeCompare(b.company_name)),
    [companies],
  );

  // Count how many themes apply strongly per competitor
  const themeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    competitors.forEach((c) => {
      counts[c.company_name] = WIN_THEMES.filter(
        (t) => getCellStrength(t, c.company_name) === 'strong',
      ).length;
    });
    return counts;
  }, [competitors]);

  // Count how many competitors each theme applies to (strong)
  const competitorCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    WIN_THEMES.forEach((t) => {
      counts[t.id] = competitors.filter(
        (c) => getCellStrength(t, c.company_name) === 'strong',
      ).length;
    });
    return counts;
  }, [competitors]);

  // Lead-to-theme mapping
  const leadThemeMap = useMemo(() => {
    return leads.map((l) => ({
      lead: l,
      themes: getThemesForLead(l, companies),
    }));
  }, [leads, companies]);

  const activeLeads = leadThemeMap.filter((lt) => lt.themes.length > 0 && lt.lead.status !== 'lost');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Win Theme Coverage Matrix</h1>
          <p className="typo-caption mt-1">
            Strategic themes vs competitors — which talking points to use in every deal
          </p>
        </div>
        <button
          onClick={() => setShowLeadMap(!showLeadMap)}
          className="transition-all"
          style={{
            padding: '10px 24px',
            fontSize: '1rem',
            fontWeight: 600,
            color: showLeadMap ? '#fff' : '#66BBFF',
            background: showLeadMap ? '#0066FF' : '#0F1520',
            border: showLeadMap ? '1px solid #3399FF' : '1px solid #283848',
            borderRadius: '8px',
          }}
        >
          {showLeadMap ? 'Hide Lead Mapping' : 'Show Lead Mapping'}
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="text-[2rem] font-bold" style={{ color: '#33FFAA' }}>
            {WIN_THEMES.length}
          </div>
          <div className="text-[1rem]" style={{ color: '#8098B0' }}>
            Win Themes
          </div>
        </div>
        <div className="card p-5">
          <div className="text-[2rem] font-bold" style={{ color: '#66BBFF' }}>
            {competitors.length}
          </div>
          <div className="text-[1rem]" style={{ color: '#8098B0' }}>
            Competitors Mapped
          </div>
        </div>
        <div className="card p-5">
          <div className="text-[2rem] font-bold" style={{ color: '#FFD700' }}>
            {competitors.length > 0
              ? Math.round(
                  (competitors.reduce((sum, c) => sum + (themeCounts[c.company_name] || 0), 0) /
                    (competitors.length * WIN_THEMES.length)) *
                    100,
                )
              : 0}
            %
          </div>
          <div className="text-[1rem]" style={{ color: '#8098B0' }}>
            Strong Coverage
          </div>
        </div>
        <div className="card p-5">
          <div className="text-[2rem] font-bold" style={{ color: '#CC88FF' }}>
            {activeLeads.length}
          </div>
          <div className="text-[1rem]" style={{ color: '#8098B0' }}>
            Leads with Themes
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="filter-bar">
        <span className="typo-label">Cell Legend:</span>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2">
            <span
              className="w-6 h-4 rounded"
              style={{ background: cellStyles.strong.bg, border: '1px solid rgba(0,204,136,0.5)' }}
            />
            <span style={{ color: '#33FFAA', fontSize: '1rem' }}>Strong — theme directly targets this competitor</span>
          </span>
          <span className="flex items-center gap-2">
            <span
              className="w-6 h-4 rounded"
              style={{ background: cellStyles.partial.bg, border: '1px solid rgba(255,170,51,0.4)' }}
            />
            <span style={{ color: '#FFD700', fontSize: '1rem' }}>Partial — theme somewhat applies</span>
          </span>
          <span className="flex items-center gap-2">
            <span
              className="w-6 h-4 rounded"
              style={{ background: '#0F1520', border: '1px solid #182030' }}
            />
            <span style={{ color: '#506880', fontSize: '1rem' }}>No direct applicability</span>
          </span>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="card overflow-x-auto">
        <table className="w-full" style={{ minWidth: '900px' }}>
          <thead>
            <tr>
              <th
                className="sticky left-0 z-10 text-left text-[1rem] uppercase tracking-[0.06em] font-semibold px-4 py-3"
                style={{
                  color: '#64748B',
                  background: '#0F1520',
                  borderBottom: '2px solid #182030',
                  minWidth: '220px',
                  width: '220px',
                }}
              >
                Win Theme
              </th>
              {competitors.map((c) => (
                <th
                  key={c.id}
                  className="text-center text-[1rem] font-medium px-1 py-2"
                  style={{
                    color: '#64748B',
                    borderBottom: '2px solid #182030',
                    minWidth: '70px',
                  }}
                >
                  <div
                    style={{
                      writingMode: 'vertical-lr',
                      transform: 'rotate(180deg)',
                      height: '100px',
                      display: 'flex',
                      alignItems: 'center',
                      fontSize: '1rem',
                    }}
                  >
                    {c.company_name.length > 18 ? c.company_name.substring(0, 16) + '..' : c.company_name}
                  </div>
                </th>
              ))}
              <th
                className="text-center text-[1rem] uppercase font-semibold px-3 py-2"
                style={{ color: '#64748B', borderBottom: '2px solid #182030' }}
              >
                Count
              </th>
            </tr>
          </thead>
          <tbody>
            {WIN_THEMES.map((theme) => (
              <tr key={theme.id} className="table-row">
                <td
                  className="sticky left-0 z-10 px-4 py-3 text-[1rem] font-semibold"
                  style={{
                    color: theme.color,
                    background: '#0F1520',
                    borderBottom: '1px solid rgba(11, 15, 25, 0.8)',
                    borderLeft: `4px solid ${theme.color}`,
                  }}
                >
                  <div className="flex flex-col">
                    <span>{theme.shortName}</span>
                    <span
                      className="text-[0.85rem] font-normal mt-0.5"
                      style={{ color: '#506880' }}
                    >
                      {theme.name !== theme.shortName ? theme.name : ''}
                    </span>
                  </div>
                </td>
                {competitors.map((c) => {
                  const strength = getCellStrength(theme, c.company_name);
                  const style = cellStyles[strength];
                  const isSelected =
                    selectedCell?.themeId === theme.id &&
                    selectedCell?.companyName === c.company_name;
                  return (
                    <td
                      key={c.id}
                      className="px-0.5 py-0.5 text-center"
                      style={{ borderBottom: '1px solid rgba(11, 15, 25, 0.5)' }}
                    >
                      <div
                        className="rounded mx-auto cursor-pointer transition-all"
                        onClick={() =>
                          strength !== 'none'
                            ? setSelectedCell(
                                isSelected
                                  ? null
                                  : { themeId: theme.id, companyName: c.company_name },
                              )
                            : undefined
                        }
                        style={{
                          background: style.bg,
                          color: style.color,
                          width: '100%',
                          height: '32px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1rem',
                          fontWeight: 700,
                          border: isSelected
                            ? '2px solid #66BBFF'
                            : strength !== 'none'
                            ? `1px solid ${strength === 'strong' ? 'rgba(0,204,136,0.3)' : 'rgba(255,170,51,0.2)'}`
                            : '1px solid transparent',
                          boxShadow: isSelected ? '0 0 8px rgba(102,187,255,0.3)' : 'none',
                        }}
                      >
                        {strength === 'strong' ? '\u25CF' : strength === 'partial' ? '\u25CB' : ''}
                      </div>
                    </td>
                  );
                })}
                <td
                  className="px-3 py-2 text-center"
                  style={{ borderBottom: '1px solid rgba(11, 15, 25, 0.5)' }}
                >
                  <span
                    className="text-[1.1rem] font-bold"
                    style={{
                      color:
                        competitorCounts[theme.id] >= 6
                          ? '#33FFAA'
                          : competitorCounts[theme.id] >= 3
                          ? '#FFD700'
                          : '#66BBFF',
                    }}
                  >
                    {competitorCounts[theme.id]}
                  </span>
                </td>
              </tr>
            ))}
            {/* Footer row: themes per competitor */}
            <tr>
              <td
                className="sticky left-0 z-10 px-4 py-3 text-[1rem] font-bold uppercase"
                style={{
                  color: '#64748B',
                  background: '#0F1520',
                  borderTop: '2px solid #182030',
                }}
              >
                Themes Active
              </td>
              {competitors.map((c) => {
                const count = themeCounts[c.company_name] || 0;
                return (
                  <td
                    key={c.id}
                    className="px-1 py-3 text-center"
                    style={{ borderTop: '2px solid #182030' }}
                  >
                    <span
                      className="text-[1rem] font-bold"
                      style={{
                        color:
                          count >= 5
                            ? '#33FFAA'
                            : count >= 3
                            ? '#FFD700'
                            : count >= 1
                            ? '#66BBFF'
                            : '#283848',
                      }}
                    >
                      {count}
                    </span>
                  </td>
                );
              })}
              <td
                className="px-3 py-3 text-center"
                style={{ borderTop: '2px solid #182030' }}
              />
            </tr>
          </tbody>
        </table>
      </div>

      {/* Selected Cell Detail Panel */}
      {selectedCell && (
        <div
          className="card p-6 animate-fade-in"
          style={{
            borderLeft: `4px solid ${WIN_THEMES.find((t) => t.id === selectedCell.themeId)?.color || '#0066FF'}`,
          }}
        >
          <div className="flex items-start justify-between mb-3">
            <div>
              <h2 className="text-[1.3rem] font-bold" style={{ color: '#E2E8F0' }}>
                {WIN_THEMES.find((t) => t.id === selectedCell.themeId)?.name}
              </h2>
              <p className="text-[1.1rem] font-semibold mt-1" style={{ color: '#66BBFF' }}>
                vs {selectedCell.companyName}
              </p>
            </div>
            <button
              onClick={() => setSelectedCell(null)}
              className="text-[1.2rem] font-bold px-3 py-1 rounded transition-colors"
              style={{ color: '#506880', background: 'rgba(255,255,255,0.03)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#E2E8F0')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#506880')}
            >
              X
            </button>
          </div>
          <div
            className="text-[1rem] leading-relaxed"
            style={{ color: '#D0E0F0', maxWidth: '900px' }}
          >
            {getTalkingPoint(
              WIN_THEMES.find((t) => t.id === selectedCell.themeId)!,
              selectedCell.companyName,
            )}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span
              className="px-3 py-1 rounded text-[0.9rem] font-semibold"
              style={{
                background:
                  getCellStrength(
                    WIN_THEMES.find((t) => t.id === selectedCell.themeId)!,
                    selectedCell.companyName,
                  ) === 'strong'
                    ? 'rgba(0,204,136,0.2)'
                    : 'rgba(255,170,51,0.15)',
                color:
                  getCellStrength(
                    WIN_THEMES.find((t) => t.id === selectedCell.themeId)!,
                    selectedCell.companyName,
                  ) === 'strong'
                    ? '#33FFAA'
                    : '#FFD700',
              }}
            >
              {getCellStrength(
                WIN_THEMES.find((t) => t.id === selectedCell.themeId)!,
                selectedCell.companyName,
              ) === 'strong'
                ? 'STRONG MATCH'
                : 'PARTIAL MATCH'}
            </span>
            <span className="text-[0.9rem]" style={{ color: '#506880' }}>
              Theme #{selectedCell.themeId} of {WIN_THEMES.length}
            </span>
          </div>
        </div>
      )}

      {/* Lead-to-Theme Mapping */}
      {showLeadMap && (
        <div className="space-y-4 animate-fade-in">
          <div className="card p-6" style={{ borderTop: '3px solid #AA44FF' }}>
            <h2 className="text-[1.3rem] font-bold mb-1" style={{ color: '#CC88FF' }}>
              Lead-to-Theme Mapping
            </h2>
            <p className="text-[1rem] mb-4" style={{ color: '#506880' }}>
              Which win themes apply to active leads based on incumbent competitor
            </p>

            {activeLeads.length === 0 ? (
              <p className="text-[1rem]" style={{ color: '#506880' }}>
                No active leads with mapped competitors found. Leads need an incumbent_competitor_id to map themes.
              </p>
            ) : (
              <div className="space-y-3">
                {activeLeads.slice(0, 20).map(({ lead, themes }) => (
                  <div
                    key={lead.id}
                    className="p-4 rounded-lg"
                    style={{ background: 'rgba(15, 21, 32, 0.6)', border: '1px solid #182030' }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <span className="text-[1.05rem] font-semibold" style={{ color: '#E2E8F0' }}>
                          {lead.title || lead.company_name}
                        </span>
                        {lead.company_name && (
                          <span className="ml-3 text-[0.9rem]" style={{ color: '#66BBFF' }}>
                            {lead.company_name}
                          </span>
                        )}
                      </div>
                      <span
                        className="px-2 py-0.5 rounded text-[0.85rem] font-semibold uppercase"
                        style={{
                          background:
                            lead.status === 'won'
                              ? 'rgba(0,204,136,0.15)'
                              : lead.status === 'pursuing'
                              ? 'rgba(170,68,255,0.15)'
                              : 'rgba(255,215,0,0.1)',
                          color:
                            lead.status === 'won'
                              ? '#33FFAA'
                              : lead.status === 'pursuing'
                              ? '#CC88FF'
                              : '#FFD700',
                        }}
                      >
                        {lead.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {themes.map((t) => (
                        <span
                          key={t.id}
                          className="px-3 py-1 rounded text-[0.9rem] font-medium cursor-pointer transition-all"
                          style={{
                            background: `${t.color}20`,
                            color: t.color,
                            border: `1px solid ${t.color}40`,
                          }}
                          onClick={() =>
                            setSelectedCell({
                              themeId: t.id,
                              companyName:
                                companies.find((c) => c.id === lead.incumbent_competitor_id)
                                  ?.company_name || lead.company_name,
                            })
                          }
                        >
                          {t.shortName}
                        </span>
                      ))}
                    </div>
                    {lead.score > 0 && (
                      <div className="mt-2">
                        <span className="text-[0.85rem]" style={{ color: '#506880' }}>
                          Score: {lead.score}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
                {activeLeads.length > 20 && (
                  <p className="text-[0.95rem] text-center" style={{ color: '#506880' }}>
                    + {activeLeads.length - 20} more leads with theme mappings
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Theme Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {WIN_THEMES.map((theme) => (
          <div
            key={theme.id}
            className="card p-5"
            style={{ borderLeft: `4px solid ${theme.color}` }}
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-[1.1rem] font-bold" style={{ color: theme.color }}>
                {theme.id}. {theme.name}
              </h3>
              <span
                className="text-[0.9rem] font-bold px-2 py-0.5 rounded"
                style={{
                  background:
                    competitorCounts[theme.id] >= 6
                      ? 'rgba(0,204,136,0.15)'
                      : 'rgba(255,170,51,0.1)',
                  color: competitorCounts[theme.id] >= 6 ? '#33FFAA' : '#FFD700',
                }}
              >
                {competitorCounts[theme.id]} competitors
              </span>
            </div>
            <p className="text-[1rem] leading-relaxed" style={{ color: '#D0E0F0' }}>
              {theme.universalTalkingPoint}
            </p>
            {theme.strongCompetitors.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {theme.strongCompetitors.slice(0, 8).map((c) => (
                  <span
                    key={c}
                    className="text-[0.85rem] px-2 py-0.5 rounded"
                    style={{ background: 'rgba(0,204,136,0.1)', color: '#33FFAA' }}
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
