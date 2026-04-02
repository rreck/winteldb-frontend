export interface Company {
  id: string;
  name: string;
  url: string;
  tier: number;
  is_competitor: boolean;
  is_lead: boolean;
  is_omnitrust: boolean;
  overlap_zone: string;
  markets: string[];
  status: 'active' | 'monitoring' | 'archived';
  score: number;
  last_signal_at: string;
  created_at: string;
}

export interface Lead {
  id: string;
  company_id: string;
  company_name: string;
  lead_type: 'rfp' | 'rfi' | 'tender' | 'job_signal' | 'press_signal' | 'compliance_signal' | 'technology_signal';
  solution_fit: 'dlm' | 'ilm' | 'both';
  title: string;
  description: string;
  source_url: string;
  source_name: string;
  score: number;
  score_breakdown: {
    need_signal: number;
    industry_fit: number;
    deal_size: number;
    dlm_ilm_match: number;
    competitive_displacement: number;
  };
  status: 'new' | 'qualified' | 'contacted' | 'pursuing' | 'won' | 'lost' | 'expired';
  deal_size_estimate: string;
  incumbent_competitor_id: string | null;
  deadline: string | null;
  region: 'north_america' | 'emea' | 'apac' | 'latam';
  detected_at: string;
  qualified_at: string | null;
  notes: string;
}

export interface Signal {
  id: string;
  company_id: string;
  company_name: string;
  signal_type: 'product_launch' | 'partnership' | 'customer_win' | 'executive_change' | 'funding' | 'acquisition' | 'regulatory' | 'hiring' | 'press';
  headline: string;
  summary: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  source_url: string;
  detected_at: string;
}

export interface Battlecard {
  id: string;
  competitor_id: string;
  competitor_name: string;
  version: number;
  overview: string;
  what_they_sell: string;
  where_they_win: string;
  where_they_weak: string;
  how_to_beat: string;
  recent_moves: string;
  head_to_head: Record<string, { omnitrust: number; competitor: number }>;
  generated_at: string;
}

export interface CapabilityScore {
  company_id: string;
  company_name: string;
  scores: Record<string, number>;
}

export interface Document {
  id: string;
  title: string;
  doc_type: 'datasheet' | 'whitepaper' | 'press_release' | 'website' | 'rfp' | 'case_study' | 'report';
  company_id: string | null;
  company_name: string | null;
  source_url: string;
  ingested_at: string;
  chunk_count: number;
}

export interface ProcurementSource {
  id: string;
  portal_name: string;
  portal_url: string;
  region: string;
  portal_type: 'government' | 'commercial' | 'aggregator';
  crawl_frequency: string;
  last_crawled_at: string | null;
  last_status: 'success' | 'failed' | 'blocked' | 'pending';
  leads_found: number;
}

export interface CrawlerStatus {
  crawler_type: 'competitor' | 'lead';
  status: 'idle' | 'running' | 'error';
  last_run_at: string | null;
  next_run_at: string | null;
  sources_count: number;
  signals_found_last_run: number;
}

export interface CrawlSource {
  id: string;
  url: string;
  source_type: 'competitor_website' | 'news_feed' | 'procurement_portal' | 'job_board' | 'press_release';
  company_id: string | null;
  company_name: string | null;
  crawl_frequency: string;
  last_crawled_at: string | null;
  last_status: string;
}
