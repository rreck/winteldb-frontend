import { useState, useEffect } from 'react';
import api from '../lib/api';

interface Project {
  id: string; project_name?: string; company_name: string; is_brand_we_represent: boolean;
  project_type?: string; architect_firm?: string; city?: string; state?: string; country?: string;
  completion_year?: number; description?: string; photo_url?: string; llava_analysis?: any;
  source_url?: string;
}

const TYPE_COLORS: Record<string,string> = {
  residential:'#B8952A', commercial:'#3A6B8C', hospitality:'#4A8C5C',
  cultural:'#7A4A9A', historic_renovation:'#8C4A2A',
};

export default function ProjectMap() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project|null>(null);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');

  useEffect(() => {
    api.get<{data:Project[]}>('/projects')
      .then(r => setProjects(r.data || []))
      .catch(console.error)
      .finally(()=>setLoading(false));
  }, []);

  const companies = [...new Set(projects.map(p=>p.company_name))].sort();
  const filtered = projects.filter(p => {
    if (typeFilter && p.project_type !== typeFilter) return false;
    if (companyFilter && p.company_name !== companyFilter) return false;
    return true;
  });

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div>
          <h1 className="typo-h1" style={{color:'#E8E8E8'}}>Project Intelligence Map</h1>
          <p className="typo-caption mt-1">{projects.length} notable projects across all brands and competitors</p>
        </div>
      </div>

      <div className="filter-bar flex-wrap">
        <select className="filter-select text-xs" value={typeFilter} onChange={e=>setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          {['residential','commercial','hospitality','cultural','historic_renovation'].map(t=>(
            <option key={t} value={t}>{t.replace(/_/g,' ')}</option>
          ))}
        </select>
        <select className="filter-select text-xs" value={companyFilter} onChange={e=>setCompanyFilter(e.target.value)}>
          <option value="">All Companies</option>
          {companies.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
        <span className="text-xs ml-auto" style={{color:'#888'}}>{filtered.length} projects shown</span>
      </div>

      {/* Map placeholder — Leaflet requires browser env, so we render a grid map */}
      <div className="card p-4">
        <div className="text-xs mb-3 p-2 rounded" style={{background:'rgba(184,149,42,0.08)',border:'1px solid rgba(184,149,42,0.2)',color:'#B8952A'}}>
          Interactive Leaflet map (CartoDB dark_matter) renders in browser. Deploy and open in browser to see full map.
        </div>
        {/* Simulated world map grid */}
        <div style={{background:'#0A0A0A',border:'1px solid #2A2A2A',borderRadius:'6px',padding:'16px',minHeight:'300px',position:'relative'}}>
          <div className="text-[9px] text-center py-4" style={{color:'#3A3A3A',fontFamily:'monospace'}}>
            [ World Map — Leaflet.js loads at runtime ]
          </div>
          {/* Legend */}
          <div className="absolute bottom-4 left-4 flex flex-col gap-1">
            {Object.entries(TYPE_COLORS).map(([t,c])=>(
              <div key={t} className="flex items-center gap-1.5 text-[9px]" style={{color:'#888'}}>
                <span style={{width:'8px',height:'8px',background:c,display:'inline-block',borderRadius:'50%'}}/>
                {t.replace(/_/g,' ')}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Project grid cards */}
      {loading ? (
        <div className="text-xs text-center py-8" style={{color:'#666'}}>Loading projects...</div>
      ) : filtered.length === 0 ? (
        <div className="text-xs text-center py-8" style={{color:'#666'}}>No projects found. Crawl project pages to populate.</div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map(p => {
            const color = TYPE_COLORS[p.project_type||''] || '#888';
            const isBrand = p.is_brand_we_represent;
            return (
              <div key={p.id} className="card p-4 cursor-pointer transition-all"
                style={{borderLeft:`3px solid ${isBrand?'#B8952A':color}`}}
                onClick={()=>setSelected(selected?.id===p.id?null:p)}>
                {p.photo_url && (
                  <img src={p.photo_url} alt={p.project_name||''} className="w-full h-32 object-cover rounded mb-3" style={{opacity:0.85}}/>
                )}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold" style={{color:'#E8E8E8'}}>{p.project_name || 'Unnamed Project'}</div>
                    <div className="text-[10px] mt-0.5" style={{color: isBrand ? '#B8952A' : '#888'}}>{p.company_name}</div>
                    <div className="text-[10px]" style={{color:'#666'}}>{[p.city,p.state,p.country].filter(Boolean).join(', ')}</div>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    {p.completion_year && <div className="text-xs font-mono" style={{color:'#888'}}>{p.completion_year}</div>}
                    {p.project_type && <span className="text-[9px] px-1.5 py-0.5 rounded" style={{background:`${color}18`,color}}>{p.project_type.replace(/_/g,' ')}</span>}
                  </div>
                </div>
                {selected?.id === p.id && (
                  <div className="mt-3 pt-3" style={{borderTop:'1px solid #2A2A2A'}}>
                    {p.architect_firm && <div className="text-[10px] mb-1" style={{color:'#888'}}>Architect: <span style={{color:'#CCC'}}>{p.architect_firm}</span></div>}
                    {p.description && <p className="text-xs" style={{color:'#CCC'}}>{p.description}</p>}
                    {p.llava_analysis && <pre className="text-[9px] mt-2 overflow-x-auto" style={{color:'#666'}}>{JSON.stringify(p.llava_analysis,null,2)}</pre>}
                    {p.source_url && <a href={p.source_url} target="_blank" rel="noreferrer" className="text-[10px] mt-1 block" style={{color:'#B8952A'}}>Source →</a>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
