import { useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from 'recharts';
import { marketMapData } from '../lib/mockData';

/* Luscher semiotics: DLM=blue(trust), ILM=violet(strategic), Both=amber(attention) */
const segmentColors: Record<string, string> = {
  dlm: '#3399FF',
  ilm: '#AA44FF',
  both: '#FFAA33',
};

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div
      className="rounded-lg p-3 shadow-xl"
      style={{ background: '#0F1520', border: '1px solid #283848' }}
    >
      <p className="text-[1rem] font-bold" style={{ color: d.isOmniTrust ? '#66BBFF' : '#E2E8F0' }}>{d.name}</p>
      <div className="flex items-center gap-2 mt-1">
        <span
          className="text-[1rem] font-semibold uppercase tracking-wider"
          style={{ color: d.isOmniTrust ? '#66BBFF' : segmentColors[d.segment] || '#64748B' }}
        >
          {d.segment.toUpperCase()}
        </span>
        <span className="text-[1rem]" style={{ color: '#64748B' }}>Tier {d.tier}</span>
      </div>
      <p className="text-[1rem] mt-1" style={{ color: '#283848' }}>Position: ({d.x}, {d.y})</p>
    </div>
  );
}

function CustomDot(props: any) {
  const { cx, cy, payload } = props;
  const isOmni = payload.isOmniTrust;
  const tier = payload.tier;
  const size = tier === 0 ? 16 : tier === 1 ? 10 : tier === 2 ? 7 : 5;

  /* OmniTrust = blue, T1 competitors = red, T2 = amber, T3 = gray */
  let color: string;
  if (isOmni) {
    color = '#3399FF';
  } else if (tier === 1) {
    color = '#FF3366';
  } else if (tier === 2) {
    color = '#FFAA33';
  } else {
    color = '#64748B';
  }

  return (
    <g>
      {/* Pulsing glow for OmniTrust */}
      {isOmni && (
        <>
          <circle cx={cx} cy={cy} r={size + 10} fill="none" stroke="#3399FF" strokeWidth={1} opacity={0.15} className="status-pulse" />
          <circle cx={cx} cy={cy} r={size + 5} fill="none" stroke="#66BBFF" strokeWidth={1.5} opacity={0.25} className="status-pulse" />
        </>
      )}
      <circle
        cx={cx}
        cy={cy}
        r={size}
        fill={color}
        opacity={isOmni ? 1 : 0.75}
        stroke={isOmni ? '#66BBFF' : 'none'}
        strokeWidth={isOmni ? 2 : 0}
      />
      <text
        x={cx}
        y={cy - size - 5}
        textAnchor="middle"
        fill={isOmni ? '#66BBFF' : '#94A3B8'}
        fontSize={isOmni ? 12 : 9}
        fontWeight={isOmni ? 700 : 400}
      >
        {payload.name}
      </text>
    </g>
  );
}

export default function MarketMap() {
  const [maxTier, setMaxTier] = useState(3);
  const filteredData = marketMapData.filter((d: any) => d.tier <= maxTier);
  const tierLabel = maxTier === 0 ? 'OmniTrust only' : maxTier === 1 ? 'Tier 1 & OmniTrust' : maxTier === 2 ? 'Tier 1-2 & OmniTrust' : 'All tiers';

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="typo-h1">Market Positioning Map</h1>
        <p className="typo-caption mt-1">Competitive landscape -- Embedded/Device vs Enterprise/Cloud positioning</p>
      </div>

      {/* Legend */}
      <div className="filter-bar">
        <div className="flex items-center gap-4">
          <span className="typo-label">Segment:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full" style={{ background: '#3399FF' }} />
            <span className="text-[1.1rem]" style={{ color: '#94A3B8' }}>DLM</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full" style={{ background: '#AA44FF' }} />
            <span className="text-[1.1rem]" style={{ color: '#94A3B8' }}>ILM</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full" style={{ background: '#FFAA33' }} />
            <span className="text-[1.1rem]" style={{ color: '#94A3B8' }}>Both</span>
          </div>
        </div>
        <div className="flex items-center gap-4 ml-auto">
          <span className="typo-label">Tier:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#64748B' }} />
            <span className="text-[1.1rem]" style={{ color: '#94A3B8' }}>T3</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full" style={{ background: '#FFAA33' }} />
            <span className="text-[1.1rem]" style={{ color: '#94A3B8' }}>T2</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full" style={{ background: '#FF3366' }} />
            <span className="text-[1.1rem]" style={{ color: '#94A3B8' }}>T1</span>
          </div>
        </div>
      </div>

      {/* Tier Filter Slider */}
      <div className="filter-bar">
        <div className="flex items-center gap-4 w-full">
          <span className="typo-label whitespace-nowrap">Show tiers:</span>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={maxTier}
            onChange={(e) => setMaxTier(Number(e.target.value))}
            className="flex-1 h-2 rounded-lg appearance-none cursor-pointer"
            style={{
              background: 'linear-gradient(to right, #3399FF, #FF3366, #FFAA33, #64748B)',
              accentColor: '#3399FF',
            }}
          />
          <span className="text-[1.1rem] font-semibold min-w-[10rem] text-right" style={{ color: '#66BBFF' }}>
            {tierLabel} ({filteredData.length})
          </span>
        </div>
      </div>

      {/* Scatter Plot */}
      <div className="card p-5">
        <ResponsiveContainer width="100%" height={550}>
          <ScatterChart margin={{ top: 20, right: 30, bottom: 40, left: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
            <XAxis
              type="number"
              dataKey="x"
              domain={[0, 100]}
              stroke="#64748B"
              fontSize={10}
              label={{ value: 'Embedded / Device  <-->  Enterprise / Cloud', position: 'bottom', offset: 15, fill: '#94A3B8', fontSize: 11 }}
            />
            <YAxis
              type="number"
              dataKey="y"
              domain={[0, 100]}
              stroke="#64748B"
              fontSize={10}
              label={{ value: 'Lifecycle Breadth (narrow -> full)', angle: -90, position: 'insideLeft', offset: -10, fill: '#94A3B8', fontSize: 11 }}
            />
            <ZAxis range={[100, 400]} />
            <Tooltip content={<CustomTooltip />} />
            <Scatter data={filteredData} shape={<CustomDot />} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Insight box */}
      <div
        className="rounded-lg p-5"
        style={{
          background: 'rgba(27, 79, 114, 0.06)',
          border: '1px solid rgba(46, 134, 193, 0.2)',
        }}
      >
        <h3 className="text-[1.05rem] font-bold mb-1.5" style={{ color: '#66BBFF' }}>OmniTrust Positioning Insight</h3>
        <p className="text-[0.95rem] leading-relaxed" style={{ color: '#94A3B8' }}>
          OmniTrust occupies a unique position at the top-center of the map -- the only platform spanning both embedded/device (DLM) and enterprise/cloud (ILM) with full lifecycle breadth. Enterprise vendors (Keyfactor, CyberArk/Venafi, Thales) cluster in the upper-right but lack device-level reach. Embedded vendors (AUTOCRYPT, Commsignia, wolfSSL) cluster in the lower-left but lack enterprise integration. This is OmniTrust's moat.
        </p>
      </div>
    </div>
  );
}
