import { capabilityScores, capabilities } from '../lib/mockData';

/* Luscher heatmap gradient: gray(0) -> red(low) -> amber(mid) -> green(high)
   Maps to: no capability -> threat/weakness -> caution -> strength */
function getCellStyle(value: number): { bg: string; color: string } {
  if (value >= 85) return { bg: 'rgba(39, 174, 96, 0.7)', color: '#F1F5F9' };
  if (value >= 70) return { bg: 'rgba(39, 174, 96, 0.4)', color: '#33FFAA' };
  if (value >= 55) return { bg: 'rgba(243, 156, 18, 0.35)', color: '#FFD700' };
  if (value >= 40) return { bg: 'rgba(243, 156, 18, 0.2)', color: '#FFAA33' };
  if (value >= 25) return { bg: 'rgba(192, 57, 43, 0.2)', color: '#FF5577' };
  if (value >= 10) return { bg: 'rgba(192, 57, 43, 0.15)', color: '#FF3366' };
  if (value > 0) return { bg: 'rgba(192, 57, 43, 0.08)', color: '#64748B' };
  return { bg: 'rgba(30, 41, 59, 0.3)', color: '#283848' };
}

export default function CapabilityHeatmap() {
  const sorted = [...capabilityScores].sort((a, b) => {
    if (a.company_id === 'omnitrust') return -1;
    if (b.company_id === 'omnitrust') return 1;
    const avgA = Object.values(a.scores).reduce((s, v) => s + v, 0) / Object.values(a.scores).length;
    const avgB = Object.values(b.scores).reduce((s, v) => s + v, 0) / Object.values(b.scores).length;
    return avgB - avgA;
  });

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="typo-h1">Capability Heatmap</h1>
        <p className="typo-caption mt-1">All companies x 13 capabilities -- color-coded 0-100</p>
      </div>

      {/* Legend */}
      <div className="filter-bar">
        <span className="typo-label">Score:</span>
        <div className="flex items-center gap-1">
          {[
            { val: '0', ...getCellStyle(0) },
            { val: '10', ...getCellStyle(10) },
            { val: '25', ...getCellStyle(25) },
            { val: '40', ...getCellStyle(40) },
            { val: '55', ...getCellStyle(55) },
            { val: '70', ...getCellStyle(70) },
            { val: '85+', ...getCellStyle(85) },
          ].map((item) => (
            <span
              key={item.val}
              className="w-7 h-5 rounded flex items-center justify-center text-[1rem] font-bold"
              style={{ background: item.bg, color: item.color }}
            >
              {item.val}
            </span>
          ))}
        </div>
      </div>

      {/* Heatmap Table */}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr>
              <th
                className="sticky left-0 z-10 text-left text-[1rem] uppercase tracking-[0.06em] font-semibold px-3 py-2 w-36 min-w-36"
                style={{ color: '#64748B', background: '#0F1520', borderBottom: '1px solid #182030' }}
              >
                Company
              </th>
              {capabilities.map((cap) => (
                <th
                  key={cap}
                  className="text-center text-[1rem] uppercase tracking-wider font-medium px-1 py-2 min-w-[60px]"
                  style={{ color: '#64748B', borderBottom: '1px solid #182030' }}
                >
                  <div style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg)', height: '80px', display: 'flex', alignItems: 'center' }}>
                    {cap}
                  </div>
                </th>
              ))}
              <th
                className="text-center text-[1rem] uppercase tracking-wider font-semibold px-2 py-2"
                style={{ color: '#64748B', borderBottom: '1px solid #182030' }}
              >
                AVG
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((company) => {
              const avg = Math.round(Object.values(company.scores).reduce((s, v) => s + v, 0) / Object.values(company.scores).length);
              const isOmni = company.company_id === 'omnitrust';
              const rowBg = isOmni ? 'rgba(27, 79, 114, 0.06)' : 'transparent';
              return (
                <tr
                  key={company.company_id}
                  className="table-row"
                  style={{ background: rowBg }}
                >
                  <td
                    className="sticky left-0 z-10 px-3 py-1.5 text-[1.1rem] font-semibold whitespace-nowrap"
                    style={{
                      color: isOmni ? '#66BBFF' : '#E2E8F0',
                      background: isOmni ? 'rgba(27, 79, 114, 0.06)' : '#0F1520',
                      borderBottom: '1px solid rgba(11, 15, 25, 0.8)',
                    }}
                  >
                    {company.company_name}
                  </td>
                  {capabilities.map((cap) => {
                    const val = company.scores[cap] || 0;
                    const style = getCellStyle(val);
                    return (
                      <td key={cap} className="px-0.5 py-0.5 text-center" style={{ borderBottom: '1px solid rgba(11, 15, 25, 0.5)' }}>
                        <div
                          className="rounded px-1 py-1 text-[1rem] font-bold mx-auto"
                          style={{ background: style.bg, color: style.color }}
                        >
                          {val}
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 text-center" style={{ borderBottom: '1px solid rgba(11, 15, 25, 0.5)' }}>
                    <span
                      className="text-[1.1rem] font-bold"
                      style={{ color: avg >= 70 ? '#33FFAA' : avg >= 50 ? '#FFAA33' : '#64748B' }}
                    >
                      {avg}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
