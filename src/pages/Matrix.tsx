import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import api from '../lib/api';

interface Company { id: string; company_name: string; is_competitor: boolean; is_brand_we_represent: boolean; is_cooritalia: boolean; }
interface Product { id: string; product_name: string; product_category?: string; visible_frame_mm?: number; u_value?: number; acoustic_rating_db?: number; max_panel_width_mm?: number; price_tier?: string; lead_time_weeks_max?: number; }
interface CapScore { capability: string; score: number; }
interface CompanyData { id: string; company_name: string; is_competitor: boolean; is_brand_we_represent: boolean; is_cooritalia: boolean; products: Product[]; capability_scores: CapScore[]; }

const COLS = [
  { key:'visible_frame_mm', label:'Frame mm', desc:'Lower = better (slimmer profile)', lower:true },
  { key:'u_value', label:'U-value', desc:'Lower = better (more thermal)', lower:true },
  { key:'acoustic_rating_db', label:'Acoustic dB', desc:'Higher = better', lower:false },
  { key:'max_panel_width_mm', label:'Max Panel W', desc:'Higher = more flexible', lower:false },
  { key:'price_tier', label:'Price Tier', desc:'Positioning' },
  { key:'lead_time_weeks_max', label:'Lead Time', desc:'Weeks, lower = better', lower:true },
];

function cellColor(val: any, col: any, allVals: any[]) {
  if (val == null || col.key === 'price_tier') return '#888';
  const nums = allVals.filter(v=>v!=null && typeof v==='number');
  if (nums.length === 0) return '#888';
  const min = Math.min(...nums); const max = Math.max(...nums);
  if (min === max) return '#888';
  const pct = (val - min) / (max - min);
  const isBest = col.lower ? pct <= 0.3 : pct >= 0.7;
  const isWorst = col.lower ? pct >= 0.7 : pct <= 0.3;
  if (isBest) return '#4A8C5C';
  if (isWorst) return '#C94040';
  return '#888';
}

export default function Matrix() {
  const [companies, setCompanies] = useState<CompanyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('');
  const [sortCol, setSortCol] = useState('');

  useEffect(() => {
    api.get<{data:{id:string;company_name:string;is_competitor:boolean;is_brand_we_represent:boolean;is_cooritalia:boolean}[]}>('/companies')
      .then(async r => {
        const ids = (r.data||[]).map(c=>c.id);
        if (ids.length === 0) { setLoading(false); return; }
        const chunk = ids.slice(0,10).join(',');
        const cmpRes = await api.get<{data:CompanyData[]}>(`/compare?ids=${chunk}`);
        setCompanies(cmpRes.data || []);
      })
      .catch(console.error)
      .finally(()=>setLoading(false));
  }, []);

  const categories = [...new Set(companies.flatMap(c=>c.products.map(p=>p.product_category||'')).filter(Boolean))].sort();

  const rows = companies.map(c => {
    const prods = catFilter ? c.products.filter(p=>p.product_category===catFilter) : c.products;
    const best = (key: keyof Product, lower: boolean) => {
      const vals = prods.map(p=>p[key]).filter(v=>v!=null&&typeof v==='number') as number[];
      if (vals.length===0) return null;
      return lower ? Math.min(...vals) : Math.max(...vals);
    };
    return {
      ...c,
      frame: best('visible_frame_mm',true),
      uval: best('u_value',true),
      acoustic: best('acoustic_rating_db',false),
      panel: best('max_panel_width_mm',false),
      priceTier: prods[0]?.price_tier || null,
      leadTime: best('lead_time_weeks_max',true),
    };
  });

  const colVals = (key: string) => rows.map((r:any)=>r[key]).filter((v:any)=>v!=null&&typeof v==='number');

  if (loading) return <div className="text-xs text-center py-16" style={{color:'#666'}}>Loading matrix...</div>;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div>
          <h1 className="typo-h1" style={{color:'#E8E8E8'}}>Spec Comparison Matrix</h1>
          <p className="typo-caption mt-1">All competitors vs Cooritalia brands — color coded by winner</p>
        </div>
        <div className="flex gap-3">
          <select className="filter-select text-xs" value={catFilter} onChange={e=>setCatFilter(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map(c=><option key={c} value={c}>{c.replace(/_/g,' ')}</option>)}
          </select>
          <button className="btn-ghost flex items-center gap-1.5 text-xs" onClick={()=>window.print()}>
            <Download className="w-3.5 h-3.5"/>Export PDF
          </button>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full" style={{minWidth:'700px'}}>
          <thead>
            <tr>
              <th className="table-header" style={{minWidth:'160px'}}>Company</th>
              {COLS.map(col => (
                <th key={col.key} className="table-header text-right cursor-pointer hover:opacity-80"
                  style={{minWidth:'80px'}} onClick={()=>setSortCol(col.key === sortCol ? '' : col.key)}>
                  {col.label}
                  {sortCol===col.key && <span style={{color:'#B8952A'}}> ↓</span>}
                </th>
              ))}
              <th className="table-header text-right">USA Certs</th>
              <th className="table-header text-right">Passivhaus</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r,i) => {
              const isBrand = r.is_brand_we_represent || r.is_cooritalia;
              return (
                <tr key={r.id} className="table-row" style={isBrand ? {background:'rgba(184,149,42,0.04)'} : {}}>
                  <td className="table-cell">
                    <div className="flex items-center gap-1.5">
                      {isBrand && <span className="text-[8px] px-1 rounded" style={{background:'rgba(184,149,42,0.15)',color:'#B8952A'}}>OURS</span>}
                      <span style={{color: isBrand ? '#D4AF50' : '#E8E8E8', fontWeight: isBrand ? '600' : '400'}}>{r.company_name}</span>
                    </div>
                  </td>
                  {[
                    {v:r.frame,col:COLS[0]},
                    {v:r.uval,col:COLS[1]},
                    {v:r.acoustic,col:COLS[2]},
                    {v:r.panel,col:COLS[3]},
                    {v:r.priceTier,col:COLS[4]},
                    {v:r.leadTime,col:COLS[5]},
                  ].map(({v,col},ci) => {
                    const vals = colVals(Object.keys({frame:0,uval:0,acoustic:0,panel:0,leadTime:0})[ci] || 'frame');
                    const color = cellColor(v, col, vals);
                    return (
                      <td key={col.key} className="table-cell text-right font-mono"
                        style={{color,fontWeight: color==='#4A8C5C'||color==='#C94040' ? '700':'400'}}>
                        {v == null ? '—' : col.key==='price_tier' ? String(v).replace(/_/g,' ') : col.key==='lead_time_weeks_max'?`${v}w`:v}
                      </td>
                    );
                  })}
                  <td className="table-cell text-right text-xs" style={{color:'#888'}}>—</td>
                  <td className="table-cell text-right text-xs" style={{color:'#888'}}>—</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-4 text-[10px]" style={{color:'#888'}}>
        <span className="flex items-center gap-1"><span style={{width:'8px',height:'8px',background:'#4A8C5C',display:'inline-block',borderRadius:'50%'}}/> Best in class</span>
        <span className="flex items-center gap-1"><span style={{width:'8px',height:'8px',background:'#C94040',display:'inline-block',borderRadius:'50%'}}/> Weakest</span>
        <span className="flex items-center gap-1"><span style={{width:'8px',height:'8px',background:'#888',display:'inline-block',borderRadius:'50%'}}/> Parity / unknown</span>
        <span className="flex items-center gap-1"><span style={{width:'8px',height:'8px',background:'rgba(184,149,42,0.15)',display:'inline-block',borderRadius:'2px',border:'1px solid #B8952A'}}/> Cooritalia brands</span>
      </div>
    </div>
  );
}
