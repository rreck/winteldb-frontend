import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowLeft, RefreshCw, ExternalLink } from 'lucide-react';
import api from '../lib/api';

interface Company {
  id: string; company_name: string; hq_country?: string; hq_city?: string;
  description?: string; website_url?: string; founded_year?: number;
  confidence_score?: number; tier?: number; company_type?: string;
  products?: Product[]; capability_scores?: CapScore[]; recent_signals?: Signal[];
  leadership?: Leader[]; showrooms?: Showroom[]; certifications?: Cert[];
}
interface Product {
  id: string; product_name: string; product_category?: string; frame_material?: string;
  visible_frame_mm?: number; u_value?: number; price_tier?: string; lead_time_weeks_min?: number; lead_time_weeks_max?: number;
}
interface CapScore { capability: string; score: number; evidence?: string; }
interface Signal { id: string; signal_type: string; signal_sentiment: string; headline: string; detected_at: string; }
interface Leader { id: string; person_name: string; title?: string; linkedin_url?: string; }
interface Showroom { id: string; city?: string; state?: string; country?: string; is_flagship: boolean; }
interface Cert { id: string; cert_name: string; cert_body?: string; region?: string; }

const CAP_LABELS: Record<string,string> = {
  slim_profile_technology:'Slim Profile', thermal_performance:'Thermal',
  acoustic_performance:'Acoustic', structural_integrity:'Structural',
  usa_certifications:'USA Certs', european_certifications:'EU Certs',
  customization_capability:'Customization', lead_time:'Lead Time',
  dealer_network_usa:'US Dealers', price_positioning:'Price',
  digital_tools:'Digital Tools', project_portfolio_strength:'Portfolio',
};
const SENT_COLOR: Record<string,string> = {positive:'#4A8C5C',negative:'#C94040',neutral:'#888',strategic:'#B8952A'};

const TABS = ['Overview','Products','Radar','Battlecard','Intel','Certifications'];

export default function CompetitorProfile() {
  const { id } = useParams<{id:string}>();
  const [company, setCompany] = useState<Company|null>(null);
  const [battlecard, setBattlecard] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('Overview');
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      api.get<{data:Company}>(`/companies/${id}`),
      api.get<{data:any}>(`/companies/${id}/battlecard`),
    ]).then(([coRes, bcRes]) => {
      setCompany(coRes.data);
      setBattlecard(bcRes.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const regenerate = async () => {
    if (!id) return;
    setRegenerating(true);
    try {
      await api.post(`/battlecards/${id}/regenerate`);
      const bcRes = await api.get<{data:any}>(`/companies/${id}/battlecard`);
      setBattlecard(bcRes.data);
    } catch(e) { console.error(e); }
    finally { setRegenerating(false); }
  };

  if (loading) return <div className="text-xs text-center py-16" style={{color:'#666'}}>Loading...</div>;
  if (!company) return <div className="text-xs text-center py-16" style={{color:'#C94040'}}>Company not found</div>;

  const radarData = (company.capability_scores || []).map(cs => ({
    capability: CAP_LABELS[cs.capability] || cs.capability,
    score: cs.score || 0,
    full: 100,
  }));

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div className="flex items-center gap-3">
          <Link to="/competitors" className="text-xs flex items-center gap-1" style={{color:'#888'}}>
            <ArrowLeft className="w-3 h-3"/>Back
          </Link>
          <div>
            <h1 className="typo-h1" style={{color:'#E8E8E8'}}>{company.company_name}</h1>
            <p className="typo-caption mt-1">{company.hq_city}, {company.hq_country}</p>
          </div>
        </div>
        {company.website_url && (
          <a href={company.website_url} target="_blank" rel="noreferrer"
            className="btn-ghost flex items-center gap-1.5 text-xs">
            <ExternalLink className="w-3.5 h-3.5"/>Website
          </a>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b" style={{borderColor:'#2A2A2A'}}>
        {TABS.map(t => (
          <button key={t} onClick={()=>setTab(t)}
            className="px-3 py-2 text-xs font-medium transition-all"
            style={{
              color: tab===t ? '#B8952A' : '#888',
              borderBottom: tab===t ? '2px solid #B8952A' : '2px solid transparent',
              background:'transparent',
            }}>
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'Overview' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="card p-4">
            <h3 className="typo-h3 mb-3" style={{color:'#E8E8E8'}}>Company Info</h3>
            <p className="text-xs leading-relaxed" style={{color:'#CCCCCC'}}>{company.description || 'No description available.'}</p>
            <dl className="mt-4 space-y-1">
              {company.founded_year && <div className="flex gap-3"><dt className="text-[10px]" style={{color:'#888',minWidth:'80px'}}>Founded</dt><dd className="text-[10px]" style={{color:'#CCC'}}>{company.founded_year}</dd></div>}
              {company.tier && <div className="flex gap-3"><dt className="text-[10px]" style={{color:'#888',minWidth:'80px'}}>Tier</dt><dd className="text-[10px]" style={{color:'#CCC'}}>{company.tier}</dd></div>}
              {company.confidence_score != null && <div className="flex gap-3"><dt className="text-[10px]" style={{color:'#888',minWidth:'80px'}}>Confidence</dt><dd className="text-[10px]" style={{color:'#B8952A',fontWeight:'700'}}>{company.confidence_score}/100</dd></div>}
            </dl>
          </div>
          <div className="space-y-4">
            {company.leadership && company.leadership.length > 0 && (
              <div className="card p-4">
                <h3 className="typo-h3 mb-2" style={{color:'#E8E8E8'}}>Leadership</h3>
                {company.leadership.map(l => (
                  <div key={l.id} className="text-xs py-1" style={{borderBottom:'1px solid #2A2A2A'}}>
                    <span style={{color:'#CCC'}}>{l.person_name}</span>
                    {l.title && <span className="ml-2" style={{color:'#888'}}>{l.title}</span>}
                  </div>
                ))}
              </div>
            )}
            {company.showrooms && company.showrooms.length > 0 && (
              <div className="card p-4">
                <h3 className="typo-h3 mb-2" style={{color:'#E8E8E8'}}>Showrooms</h3>
                {company.showrooms.map(s => (
                  <div key={s.id} className="text-xs py-1" style={{borderBottom:'1px solid #2A2A2A'}}>
                    <span style={{color:'#CCC'}}>{[s.city,s.state,s.country].filter(Boolean).join(', ')}</span>
                    {s.is_flagship && <span className="ml-2 text-[9px] px-1 rounded" style={{background:'rgba(184,149,42,0.15)',color:'#B8952A'}}>Flagship</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'Products' && (
        <div className="grid grid-cols-2 gap-4">
          {(company.products || []).length === 0 && <div className="text-xs" style={{color:'#666'}}>No products found.</div>}
          {(company.products || []).map(p => (
            <div key={p.id} className="card p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="text-sm font-semibold" style={{color:'#E8E8E8'}}>{p.product_name}</div>
                  <div className="text-[10px] mt-0.5" style={{color:'#888'}}>{p.product_category} · {p.frame_material}</div>
                </div>
                {p.visible_frame_mm && (
                  <div className="text-right">
                    <div className="text-2xl font-bold font-mono" style={{color:'#B8952A'}}>{p.visible_frame_mm}</div>
                    <div className="text-[9px]" style={{color:'#888'}}>mm visible</div>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {p.u_value != null && (
                  <div className="text-center p-1.5 rounded" style={{background:'#1C1C1C'}}>
                    <div className="text-xs font-mono font-bold" style={{color:'#3A6B8C'}}>{p.u_value}</div>
                    <div className="text-[8px]" style={{color:'#666'}}>U-val W/m²K</div>
                  </div>
                )}
                {p.price_tier && (
                  <div className="text-center p-1.5 rounded" style={{background:'#1C1C1C'}}>
                    <div className="text-[10px] font-medium" style={{color:'#CCC'}}>{p.price_tier.replace(/_/g,' ')}</div>
                    <div className="text-[8px]" style={{color:'#666'}}>Price Tier</div>
                  </div>
                )}
                {(p.lead_time_weeks_min || p.lead_time_weeks_max) && (
                  <div className="text-center p-1.5 rounded" style={{background:'#1C1C1C'}}>
                    <div className="text-xs font-mono font-bold" style={{color:'#CCC'}}>{p.lead_time_weeks_min}–{p.lead_time_weeks_max}w</div>
                    <div className="text-[8px]" style={{color:'#666'}}>Lead Time</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'Radar' && (
        <div className="card p-6">
          <h3 className="typo-h3 mb-4 text-center" style={{color:'#E8E8E8'}}>12-Dimension Capability Radar</h3>
          {radarData.length === 0 ? (
            <div className="text-xs text-center py-8" style={{color:'#666'}}>No capability scores yet. Trigger scoring to generate.</div>
          ) : (
            <ResponsiveContainer width="100%" height={380}>
              <RadarChart data={radarData} margin={{top:20,right:40,bottom:20,left:40}}>
                <PolarGrid stroke="#2A2A2A"/>
                <PolarAngleAxis dataKey="capability" tick={{fill:'#888',fontSize:10}}/>
                <Radar name="Competitor" dataKey="score" stroke="#B8952A" fill="#B8952A" fillOpacity={0.15}/>
                <Radar name="Reference" dataKey="full" stroke="#2A2A2A" fill="none" strokeDasharray="4 4"/>
                <Tooltip contentStyle={{background:'#141414',border:'1px solid #2A2A2A',color:'#E8E8E8',fontSize:11}}/>
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {tab === 'Battlecard' && (
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="typo-h3" style={{color:'#E8E8E8'}}>Competitive Battlecard</h3>
            <button onClick={regenerate} disabled={regenerating}
              className="btn-primary flex items-center gap-1.5 text-xs">
              <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`}/>
              {regenerating ? 'Generating...' : 'Regenerate'}
            </button>
          </div>
          {!battlecard ? (
            <div className="text-xs" style={{color:'#888'}}>No battlecard yet. Click Regenerate to generate with SLM.</div>
          ) : (
            <>
              {battlecard.overview && <div><h4 className="text-[10px] uppercase tracking-[0.1em] mb-1" style={{color:'#888'}}>Overview</h4><p className="text-xs" style={{color:'#CCC'}}>{battlecard.overview}</p></div>}
              {battlecard.where_they_win && <div className="p-3 rounded" style={{background:'rgba(201,64,64,0.08)',border:'1px solid rgba(201,64,64,0.2)'}}><h4 className="text-[10px] uppercase tracking-[0.1em] mb-1" style={{color:'#C94040'}}>Where They Win</h4><p className="text-xs whitespace-pre-line" style={{color:'#CCC'}}>{battlecard.where_they_win}</p></div>}
              {battlecard.where_they_lose && <div className="p-3 rounded" style={{background:'rgba(74,140,92,0.08)',border:'1px solid rgba(74,140,92,0.2)'}}><h4 className="text-[10px] uppercase tracking-[0.1em] mb-1" style={{color:'#4A8C5C'}}>Where They Lose</h4><p className="text-xs whitespace-pre-line" style={{color:'#CCC'}}>{battlecard.where_they_lose}</p></div>}
              {battlecard.how_to_beat_with_fabbio && <div className="p-3 rounded" style={{background:'rgba(184,149,42,0.08)',border:'1px solid rgba(184,149,42,0.2)'}}><h4 className="text-[10px] uppercase tracking-[0.1em] mb-1" style={{color:'#B8952A'}}>Beat with Fabbio Design</h4><p className="text-xs whitespace-pre-line" style={{color:'#CCC'}}>{battlecard.how_to_beat_with_fabbio}</p></div>}
              {battlecard.how_to_beat_with_rcn && <div className="p-3 rounded" style={{background:'rgba(58,107,140,0.08)',border:'1px solid rgba(58,107,140,0.2)'}}><h4 className="text-[10px] uppercase tracking-[0.1em] mb-1" style={{color:'#3A6B8C'}}>Beat with RCN</h4><p className="text-xs whitespace-pre-line" style={{color:'#CCC'}}>{battlecard.how_to_beat_with_rcn}</p></div>}
              {battlecard.how_to_beat_with_vertaglia && <div className="p-3 rounded" style={{background:'rgba(74,140,92,0.08)',border:'1px solid rgba(74,140,92,0.2)'}}><h4 className="text-[10px] uppercase tracking-[0.1em] mb-1" style={{color:'#4A8C5C'}}>Beat with Vertaglia</h4><p className="text-xs whitespace-pre-line" style={{color:'#CCC'}}>{battlecard.how_to_beat_with_vertaglia}</p></div>}
            </>
          )}
        </div>
      )}

      {tab === 'Intel' && (
        <div className="space-y-2">
          {(company.recent_signals || []).length === 0 && <div className="text-xs" style={{color:'#666'}}>No intel signals yet.</div>}
          {(company.recent_signals || []).map(s => (
            <div key={s.id} className="card p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded"
                  style={{color:SENT_COLOR[s.signal_sentiment],background:`${SENT_COLOR[s.signal_sentiment]}18`}}>
                  {s.signal_sentiment}
                </span>
                <span className="text-[10px]" style={{color:'#888'}}>{s.signal_type.replace(/_/g,' ')}</span>
                <span className="text-[9px] font-mono ml-auto" style={{color:'#666'}}>{new Date(s.detected_at).toLocaleDateString()}</span>
              </div>
              <p className="text-xs" style={{color:'#CCC'}}>{s.headline}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'Certifications' && (
        <div className="grid grid-cols-3 gap-3">
          {(company.certifications || []).length === 0 && <div className="text-xs" style={{color:'#666'}}>No certifications found.</div>}
          {(company.certifications || []).map(c => (
            <div key={c.id} className="card p-3">
              <div className="text-sm font-semibold" style={{color:'#B8952A'}}>{c.cert_name}</div>
              {c.cert_body && <div className="text-[10px] mt-0.5" style={{color:'#888'}}>{c.cert_body}</div>}
              {c.region && <span className="text-[9px] px-1.5 py-0.5 rounded mt-1 inline-block"
                style={{background:'rgba(58,107,140,0.15)',color:'#3A6B8C'}}>{c.region}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
