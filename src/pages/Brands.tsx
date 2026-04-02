import { useState, useEffect } from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';
import api from '../lib/api';

interface Company {
  id: string; company_name: string; tagline?: string; description?: string;
  website_url?: string; hq_country?: string; is_cooritalia: boolean; is_brand_we_represent: boolean;
  products?: Product[]; capability_scores?: CapScore[];
}
interface Product { id: string; product_name: string; product_category?: string; visible_frame_mm?: number; u_value?: number; }
interface CapScore { capability: string; score: number; }

const CAP_LABELS: Record<string,string> = {
  slim_profile_technology:'Slim', thermal_performance:'Thermal',
  acoustic_performance:'Acoustic', structural_integrity:'Structural',
  usa_certifications:'USA Certs', european_certifications:'EU Certs',
  customization_capability:'Custom', lead_time:'Lead Time',
  dealer_network_usa:'US Dealers', price_positioning:'Price',
  digital_tools:'Digital', project_portfolio_strength:'Portfolio',
};

const BRAND_ACCENTS: Record<string,string> = {
  'Fabbio Design': '#B8952A',
  'RCN Minimalist Windows': '#3A6B8C',
  'vertaglia infissi': '#4A8C5C',
  'Cooritalia': '#7A6018',
};

function BrandCard({ brand }: { brand: Company }) {
  const [expanded, setExpanded] = useState(false);
  const accent = BRAND_ACCENTS[brand.company_name] || '#B8952A';
  const radarData = (brand.capability_scores || []).map(cs => ({
    capability: CAP_LABELS[cs.capability] || cs.capability,
    score: cs.score || 0,
  }));

  return (
    <div className="card overflow-hidden" style={{borderTop:`3px solid ${accent}`}}>
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold" style={{color:'#E8E8E8'}}>{brand.company_name}</h2>
            {brand.tagline && <p className="text-xs mt-0.5 italic" style={{color: accent}}>{brand.tagline}</p>}
            <p className="text-xs mt-2 leading-relaxed" style={{color:'#AAAAAA',maxWidth:'400px'}}>{brand.description}</p>
          </div>
          {brand.website_url && (
            <a href={brand.website_url} target="_blank" rel="noreferrer"
              className="text-xs flex-shrink-0" style={{color:accent}}>
              {brand.hq_country} →
            </a>
          )}
        </div>

        {/* Products summary */}
        {brand.products && brand.products.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {brand.products.slice(0,4).map(p => (
              <div key={p.id} className="px-2.5 py-1.5 rounded text-xs" style={{background:'#1C1C1C',border:`1px solid ${accent}33`}}>
                <span style={{color:'#CCC'}}>{p.product_name}</span>
                {p.visible_frame_mm && <span className="ml-1.5 font-mono font-bold" style={{color:accent}}>{p.visible_frame_mm}mm</span>}
              </div>
            ))}
          </div>
        )}

        <button onClick={()=>setExpanded(!expanded)}
          className="mt-4 text-xs transition-all"
          style={{color:accent, background:'transparent',border:'none',cursor:'pointer'}}>
          {expanded ? '▲ Collapse' : '▼ View capability radar & win conditions'}
        </button>
      </div>

      {expanded && (
        <div className="border-t p-6" style={{borderColor:'#2A2A2A',background:'#0E0E0E'}}>
          <div className="grid grid-cols-2 gap-6">
            {radarData.length > 0 ? (
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.1em] mb-3" style={{color:'#888'}}>Capability Radar</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#2A2A2A"/>
                    <PolarAngleAxis dataKey="capability" tick={{fill:'#888',fontSize:8}}/>
                    <Radar dataKey="score" stroke={accent} fill={accent} fillOpacity={0.15}/>
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-xs" style={{color:'#666'}}>No capability scores yet.</div>
            )}
            <div>
              <h4 className="text-[10px] uppercase tracking-[0.1em] mb-3" style={{color:'#888'}}>Win Conditions</h4>
              <ul className="space-y-1.5 text-xs" style={{color:'#CCC'}}>
                <li style={{color:accent}}>▸ Architect-specified European design</li>
                <li>▸ Projects requiring &lt;25mm visible frame</li>
                <li>▸ Passivhaus or energy-conscious builds</li>
                <li>▸ Luxury residential with custom dimensions</li>
                <li>▸ Historic renovation with steel-look aesthetics</li>
              </ul>
              <h4 className="text-[10px] uppercase tracking-[0.1em] mt-4 mb-2" style={{color:'#888'}}>Best For</h4>
              <div className="flex flex-wrap gap-1.5">
                {['Ultra Premium','Custom Sizing','Architect-Specified','European Heritage'].map(tag => (
                  <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded"
                    style={{background:`${accent}15`,color:accent}}>{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Brands() {
  const [brands, setBrands] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{data:{id:string;company_name:string;is_brand_we_represent:boolean;is_cooritalia:boolean}[]}>('/brands')
      .then(async r => {
        const enriched = await Promise.all(
          (r.data||[]).map(b => api.get<{data:Company}>(`/companies/${b.id}`).then(res=>res.data).catch(()=>b as Company))
        );
        setBrands(enriched);
      })
      .catch(console.error)
      .finally(()=>setLoading(false));
  }, []);

  const ourBrands = brands.filter(b => b.is_brand_we_represent && !b.is_cooritalia);
  const cooritalia = brands.find(b => b.is_cooritalia);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div>
          <h1 className="typo-h1" style={{color:'#E8E8E8'}}>Our Brands</h1>
          <p className="typo-caption mt-1">Fabbio Design · RCN Minimalist Windows · vertaglia infissi</p>
        </div>
      </div>

      {cooritalia && (
        <div className="card p-4 flex items-center gap-3" style={{borderLeft:'3px solid #7A6018'}}>
          <div className="text-[10px] uppercase tracking-[0.1em]" style={{color:'#7A6018'}}>Platform</div>
          <div className="text-sm font-semibold" style={{color:'#E8E8E8'}}>{cooritalia.company_name}</div>
          {cooritalia.tagline && <div className="text-xs" style={{color:'#888'}}>{cooritalia.tagline}</div>}
        </div>
      )}

      {loading ? (
        <div className="text-xs text-center py-12" style={{color:'#666'}}>Loading brands...</div>
      ) : ourBrands.length === 0 ? (
        <div className="text-xs text-center py-12" style={{color:'#666'}}>No brands found.</div>
      ) : (
        <div className="space-y-6">
          {ourBrands.map(b => <BrandCard key={b.id} brand={b}/>)}
        </div>
      )}
    </div>
  );
}
