import { useState, useEffect, useRef } from 'react';
import { Download } from 'lucide-react';
import api from '../lib/api';

interface Company { id: string; company_name: string; is_competitor: boolean; is_brand_we_represent: boolean; }
interface Product { id: string; product_name: string; visible_frame_mm?: number; u_value?: number; acoustic_rating_db?: number; max_panel_width_mm?: number; price_tier?: string; }
interface CompanyData { id: string; company_name: string; is_competitor: boolean; is_brand_we_represent: boolean; products: Product[]; }

const RULER_MARKS = [10,20,30,40,50,60,70,80];
const BAR_H = 52;
const BAR_GAP = 8;
const MM_TO_PX = 4; // 1px = 0.25mm → so 4px per mm

function FrameBar({ company, product, isBrand }: { company: string; product: Product; isBrand: boolean }) {
  const mm = product.visible_frame_mm || 30;
  const w = mm * MM_TO_PX;
  const color = isBrand ? '#B8952A' : '#666666';
  const border = isBrand ? '#D4AF50' : '#444444';
  return (
    <div className="flex items-center gap-3 mb-2">
      <div className="text-[10px] font-medium text-right flex-shrink-0" style={{color:'#888',width:'120px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
        {company}
      </div>
      <div style={{position:'relative',height:`${BAR_H}px`}}>
        <div style={{
          width:`${w}px`, height:`${BAR_H}px`, background: isBrand ? 'rgba(184,149,42,0.2)' : 'rgba(100,100,100,0.15)',
          border:`2px solid ${border}`, borderRadius:'3px', display:'flex', alignItems:'center',
          minWidth:'20px', position:'relative', transition:'width 0.3s ease',
        }}>
          <span className="text-[9px] font-bold font-mono absolute" style={{
            color, left:'50%', transform:'translateX(-50%)', whiteSpace:'nowrap',
          }}>
            {mm}mm
          </span>
        </div>
        <div className="text-[9px] truncate mt-0.5" style={{color:'#888',maxWidth:`${w}px`}}>
          {product.product_name}
        </div>
      </div>
    </div>
  );
}

export default function Compare() {
  const [allCompanies, setAllCompanies] = useState<Company[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [companyData, setCompanyData] = useState<CompanyData[]>([]);
  const [loading, setLoading] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    api.get<{data:Company[]}>('/companies')
      .then(r => setAllCompanies(r.data || []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (selected.length === 0) { setCompanyData([]); return; }
    setLoading(true);
    api.get<{data:CompanyData[]}>(`/compare?ids=${selected.join(',')}`)
      .then(r => setCompanyData(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selected]);

  const toggleCompany = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : prev.length < 4 ? [...prev,id] : prev);
  };

  const allProducts = companyData.flatMap(c => c.products.map(p => ({...p, companyName: c.company_name, isBrand: c.is_brand_we_represent})));
  const withFrame = allProducts.filter(p => p.visible_frame_mm != null);
  const maxMM = Math.max(...withFrame.map(p => p.visible_frame_mm!), 80);
  const rulerWidth = maxMM * MM_TO_PX;

  const exportPNG = () => {
    if (!svgRef.current) return;
    const svg = svgRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = svg.clientWidth || 800;
    canvas.height = svg.clientHeight || 400;
    const ctx = canvas.getContext('2d')!;
    const data = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => { ctx.drawImage(img,0,0); canvas.toBlob(b => { if(b){ const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='winteldb-frame-compare.png'; a.click(); }},'image/png'); };
    img.src = 'data:image/svg+xml;base64,' + btoa(data);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div>
          <h1 className="typo-h1" style={{color:'#E8E8E8'}}>Frame Profile Visualizer</h1>
          <p className="typo-caption mt-1">Compare visible frame widths at true scale — select up to 4 companies</p>
        </div>
        {companyData.length > 0 && (
          <button onClick={exportPNG} className="btn-ghost flex items-center gap-1.5 text-xs">
            <Download className="w-3.5 h-3.5"/>Export PNG
          </button>
        )}
      </div>

      {/* Company selector */}
      <div className="card p-4">
        <div className="typo-label mb-3">Select Companies (max 4)</div>
        <div className="flex flex-wrap gap-2">
          {allCompanies.map(c => {
            const active = selected.includes(c.id);
            const isBrand = c.is_brand_we_represent;
            return (
              <button key={c.id} onClick={()=>toggleCompany(c.id)}
                className="text-xs px-2.5 py-1 rounded-full transition-all"
                style={{
                  background: active ? (isBrand ? 'rgba(184,149,42,0.2)' : 'rgba(58,107,140,0.2)') : '#1C1C1C',
                  border: active ? (isBrand ? '1px solid #B8952A' : '1px solid #3A6B8C') : '1px solid #2A2A2A',
                  color: active ? (isBrand ? '#B8952A' : '#3A6B8C') : '#888',
                }}>
                {c.company_name}
                {isBrand && ' ✦'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Frame Visualizer */}
      {selected.length > 0 && (
        <div className="card p-6">
          <h3 className="typo-h3 mb-4" style={{color:'#E8E8E8'}}>Frame Width at Scale (1 square = 1mm)</h3>
          {loading ? (
            <div className="text-xs text-center py-8" style={{color:'#666'}}>Loading...</div>
          ) : withFrame.length === 0 ? (
            <div className="text-xs text-center py-8" style={{color:'#666'}}>No frame dimension data available for selected companies.</div>
          ) : (
            <>
              {/* Ruler */}
              <div className="flex items-center gap-3 mb-4 pl-[128px]">
                <div className="relative" style={{width:`${rulerWidth + 40}px`, height:'20px', flexShrink:0}}>
                  <div className="absolute bottom-0" style={{width:`${rulerWidth}px`,height:'2px',background:'#3A3A3A'}}/>
                  {RULER_MARKS.filter(m=>m<=maxMM+5).map(m => (
                    <div key={m} className="absolute bottom-0" style={{left:`${m*MM_TO_PX}px`}}>
                      <div style={{width:'1px',height:'6px',background:'#3A3A3A',marginLeft:'-0.5px'}}/>
                      <div className="text-[8px] font-mono text-center" style={{color:'#666',marginTop:'2px',transform:'translateX(-50%)'}}>{m}</div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Bars */}
              <div>
                {withFrame.map((p, i) => (
                  <FrameBar key={i} company={p.companyName} product={p} isBrand={p.isBrand}/>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-4 text-[10px]" style={{color:'#888'}}>
                <span className="flex items-center gap-1"><span style={{width:'10px',height:'10px',background:'rgba(184,149,42,0.2)',border:'2px solid #B8952A',display:'inline-block',borderRadius:'2px'}}/> Cooritalia Brands</span>
                <span className="flex items-center gap-1"><span style={{width:'10px',height:'10px',background:'rgba(100,100,100,0.15)',border:'2px solid #444',display:'inline-block',borderRadius:'2px'}}/> Competitors</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Comparison table */}
      {companyData.length > 0 && (
        <div className="card overflow-hidden">
          <div className="typo-label p-4 border-b" style={{borderColor:'#2A2A2A'}}>Spec Comparison</div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Company / Product</th>
                  <th className="table-header text-right">Frame mm</th>
                  <th className="table-header text-right">U-value</th>
                  <th className="table-header text-right">Acoustic dB</th>
                  <th className="table-header text-right">Max Panel W</th>
                  <th className="table-header">Price Tier</th>
                </tr>
              </thead>
              <tbody>
                {allProducts.map((p,i) => (
                  <tr key={i} className="table-row">
                    <td className="table-cell">
                      <div style={{color:'#E8E8E8'}}>{p.product_name}</div>
                      <div className="text-[10px]" style={{color: p.isBrand ? '#B8952A' : '#888'}}>{p.companyName}</div>
                    </td>
                    <td className="table-cell text-right font-mono" style={{color:'#B8952A',fontWeight:'700'}}>{p.visible_frame_mm ?? '—'}</td>
                    <td className="table-cell text-right font-mono" style={{color:'#3A6B8C'}}>{p.u_value ?? '—'}</td>
                    <td className="table-cell text-right font-mono" style={{color:'#888'}}>{p.acoustic_rating_db ?? '—'}</td>
                    <td className="table-cell text-right font-mono" style={{color:'#888'}}>{p.max_panel_width_mm ? `${p.max_panel_width_mm}mm` : '—'}</td>
                    <td className="table-cell" style={{color:'#888'}}>{p.price_tier?.replace(/_/g,' ') ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
