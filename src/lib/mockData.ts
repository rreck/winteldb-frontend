import type { Company, Lead, Signal, Battlecard, CapabilityScore, Document as DocType, ProcurementSource, CrawlerStatus, CrawlSource } from '../types';

// --- COMPANIES ---
export const companies: Company[] = [
  { id: 'omnitrust', name: 'OmniTrust', url: 'https://omnitrust.com', tier: 0, is_competitor: false, is_lead: false, is_omnitrust: true, overlap_zone: 'Full DLM + ILM Platform', markets: ['Automotive', 'Aerospace', 'Healthcare', 'Industrial', 'Energy', 'FinServ'], status: 'active', score: 100, last_signal_at: '2026-03-18T10:00:00Z', created_at: '2026-01-01T00:00:00Z' },
  { id: 'autocrypt', name: 'AUTOCRYPT', url: 'https://autocrypt.io', tier: 1, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'V2X SCMS/PKI', markets: ['Automotive', 'Smart Infrastructure'], status: 'active', score: 72, last_signal_at: '2026-03-17T14:30:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'commsignia', name: 'Commsignia', url: 'https://commsignia.com', tier: 1, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'V2X RSU/OBU Security', markets: ['Automotive', 'Smart Cities'], status: 'active', score: 68, last_signal_at: '2026-03-15T09:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'microsec', name: 'Microsec V2X PKI', url: 'https://v2x-pki.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'V2X PKI/SCMS', markets: ['Automotive'], status: 'active', score: 55, last_signal_at: '2026-03-10T11:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'device-authority', name: 'Device Authority', url: 'https://deviceauthority.com', tier: 1, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'IoT/OT Provisioning', markets: ['Industrial', 'Healthcare', 'Energy'], status: 'active', score: 70, last_signal_at: '2026-03-16T08:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'crypto-quantique', name: 'Crypto Quantique', url: 'https://cryptoquantique.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Device Identity/Provisioning', markets: ['Industrial', 'Automotive'], status: 'active', score: 52, last_signal_at: '2026-03-12T16:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'wolfssl', name: 'wolfSSL', url: 'https://wolfssl.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Embedded Crypto/Boot', markets: ['Automotive', 'Industrial', 'Aerospace'], status: 'active', score: 48, last_signal_at: '2026-03-14T12:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'digicert', name: 'DigiCert', url: 'https://digicert.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Device Trust + Enterprise CLM', markets: ['Enterprise', 'Healthcare', 'Financial'], status: 'active', score: 65, last_signal_at: '2026-03-18T07:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'entrust', name: 'Entrust', url: 'https://entrust.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'PKI/IoT Security', markets: ['Enterprise', 'Government', 'Healthcare'], status: 'active', score: 62, last_signal_at: '2026-03-17T10:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'kudelski', name: 'Kudelski IoT', url: 'https://kudelski-iot.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Supply Chain Provisioning', markets: ['Industrial', 'Automotive'], status: 'active', score: 50, last_signal_at: '2026-03-11T15:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'cyberark', name: 'CyberArk (Venafi)', url: 'https://cyberark.com', tier: 1, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Machine Identity/CLM', markets: ['Enterprise', 'Financial', 'Technology'], status: 'active', score: 78, last_signal_at: '2026-03-19T06:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'keyfactor', name: 'Keyfactor (EJBCA)', url: 'https://keyfactor.com', tier: 1, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Enterprise PKI/CLM', markets: ['Enterprise', 'Government', 'Healthcare'], status: 'active', score: 80, last_signal_at: '2026-03-18T14:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'appviewx', name: 'AppViewX', url: 'https://appviewx.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'CLM/SSH/PQC', markets: ['Enterprise', 'Technology'], status: 'active', score: 58, last_signal_at: '2026-03-13T09:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'sectigo', name: 'Sectigo', url: 'https://sectigo.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Cloud-Native CLM', markets: ['Enterprise', 'SMB'], status: 'active', score: 55, last_signal_at: '2026-03-14T11:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'globalsign', name: 'GlobalSign', url: 'https://globalsign.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Certificate Automation', markets: ['Enterprise', 'Technology'], status: 'active', score: 53, last_signal_at: '2026-03-12T08:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'hashicorp', name: 'HashiCorp Vault', url: 'https://hashicorp.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Secrets/Keys/Certs', markets: ['Technology', 'Enterprise', 'Cloud'], status: 'active', score: 60, last_signal_at: '2026-03-16T13:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'thales', name: 'Thales CipherTrust', url: 'https://cpl.thalesgroup.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Key Management/HSM', markets: ['Enterprise', 'Government', 'Defense'], status: 'active', score: 63, last_signal_at: '2026-03-15T14:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'akeyless', name: 'Akeyless', url: 'https://akeyless.io', tier: 3, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Secrets/Machine Identity', markets: ['Technology', 'Cloud'], status: 'active', score: 42, last_signal_at: '2026-03-10T10:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  { id: 'escrypt', name: 'ESCRYPT / ETAS (Bosch)', url: 'https://etas.com', tier: 2, is_competitor: true, is_lead: false, is_omnitrust: false, overlap_zone: 'Automotive Key Management', markets: ['Automotive'], status: 'active', score: 56, last_signal_at: '2026-03-13T16:00:00Z', created_at: '2026-01-15T00:00:00Z' },
  // Lead companies
  { id: 'siemens-lead', name: 'Siemens Energy', url: 'https://siemens-energy.com', tier: 1, is_competitor: false, is_lead: true, is_omnitrust: false, overlap_zone: '', markets: ['Energy', 'Industrial'], status: 'active', score: 88, last_signal_at: '2026-03-18T09:00:00Z', created_at: '2026-02-01T00:00:00Z' },
  { id: 'toyota-lead', name: 'Toyota Motor Corp', url: 'https://toyota.com', tier: 1, is_competitor: false, is_lead: true, is_omnitrust: false, overlap_zone: '', markets: ['Automotive'], status: 'active', score: 92, last_signal_at: '2026-03-19T08:00:00Z', created_at: '2026-02-05T00:00:00Z' },
  { id: 'medtronic-lead', name: 'Medtronic', url: 'https://medtronic.com', tier: 1, is_competitor: false, is_lead: true, is_omnitrust: false, overlap_zone: '', markets: ['Healthcare'], status: 'active', score: 85, last_signal_at: '2026-03-17T11:00:00Z', created_at: '2026-02-10T00:00:00Z' },
  { id: 'duke-energy-lead', name: 'Duke Energy', url: 'https://duke-energy.com', tier: 1, is_competitor: false, is_lead: true, is_omnitrust: false, overlap_zone: '', markets: ['Energy'], status: 'active', score: 79, last_signal_at: '2026-03-16T14:00:00Z', created_at: '2026-02-12T00:00:00Z' },
  { id: 'honeywell-lead', name: 'Honeywell', url: 'https://honeywell.com', tier: 1, is_competitor: false, is_lead: true, is_omnitrust: false, overlap_zone: '', markets: ['Industrial', 'Aerospace'], status: 'active', score: 83, last_signal_at: '2026-03-18T16:00:00Z', created_at: '2026-02-15T00:00:00Z' },
];

// --- LEADS ---
export const leads: Lead[] = [
  { id: 'lead-1', company_id: 'toyota-lead', company_name: '[MOCK] Toyota Motor Corp', lead_type: 'rfp', solution_fit: 'dlm', title: 'V2X SCMS Infrastructure for Connected Vehicle Fleet', description: 'Toyota seeking SCMS/PKI vendor for 2027 connected vehicle program across NA and EU markets. 500K+ vehicles annually.', source_url: 'https://sam.gov/rfp/toyota-v2x-2026', source_name: 'SAM.gov', score: 92, score_breakdown: { need_signal: 95, industry_fit: 100, deal_size: 90, dlm_ilm_match: 95, competitive_displacement: 80 }, status: 'pursuing', deal_size_estimate: 'strategic', incumbent_competitor_id: 'autocrypt', deadline: '2026-04-15T00:00:00Z', region: 'north_america', detected_at: '2026-03-01T00:00:00Z', qualified_at: '2026-03-05T00:00:00Z', notes: 'Direct contact with VP Engineering. Strong fit for DLM Trust + SCMS.' },
  { id: 'lead-2', company_id: 'siemens-lead', company_name: '[MOCK] Siemens Energy', lead_type: 'rfp', solution_fit: 'both', title: 'Smart Grid Device Security & Certificate Management', description: 'Siemens Energy RFP for securing 200K+ smart meters and grid devices. Requires device provisioning + enterprise PKI integration.', source_url: 'https://ted.europa.eu/siemens-grid-security', source_name: 'TED.europa.eu', score: 88, score_breakdown: { need_signal: 90, industry_fit: 95, deal_size: 85, dlm_ilm_match: 90, competitive_displacement: 80 }, status: 'qualified', deal_size_estimate: 'enterprise', incumbent_competitor_id: 'device-authority', deadline: '2026-05-01T00:00:00Z', region: 'emea', detected_at: '2026-03-05T00:00:00Z', qualified_at: '2026-03-10T00:00:00Z', notes: 'Strong fit. Incumbent is Device Authority. Full DLM+ILM play.' },
  { id: 'lead-3', company_id: 'medtronic-lead', company_name: '[MOCK] Medtronic', lead_type: 'compliance_signal', solution_fit: 'dlm', title: 'FDA 524B Compliance — Medical Device Security', description: 'Medtronic needs secure boot, firmware signing, and OTA update security for new insulin pump line. FDA 524B deadline approaching.', source_url: 'https://medtronic.com/press/cybersecurity-initiative', source_name: 'Press Release', score: 85, score_breakdown: { need_signal: 85, industry_fit: 100, deal_size: 80, dlm_ilm_match: 90, competitive_displacement: 70 }, status: 'contacted', deal_size_estimate: 'enterprise', incumbent_competitor_id: null, deadline: '2026-06-30T00:00:00Z', region: 'north_america', detected_at: '2026-03-08T00:00:00Z', qualified_at: '2026-03-12T00:00:00Z', notes: 'Compliance-driven. No known incumbent. Greenfield opportunity.' },
  { id: 'lead-4', company_id: 'honeywell-lead', company_name: '[MOCK] Honeywell', lead_type: 'technology_signal', solution_fit: 'both', title: 'Industrial IoT Security Platform Modernization', description: 'Honeywell expanding connected building management systems. Need device identity + certificate management for 1M+ endpoints.', source_url: 'https://honeywell.com/news/iot-security', source_name: 'Company News', score: 83, score_breakdown: { need_signal: 80, industry_fit: 90, deal_size: 85, dlm_ilm_match: 85, competitive_displacement: 75 }, status: 'qualified', deal_size_estimate: 'strategic', incumbent_competitor_id: 'entrust', deadline: null, region: 'north_america', detected_at: '2026-03-10T00:00:00Z', qualified_at: '2026-03-14T00:00:00Z', notes: 'Entrust currently providing PKI. OmniTrust can undercut with unified DLM+ILM.' },
  { id: 'lead-5', company_id: 'duke-energy-lead', company_name: '[MOCK] Duke Energy', lead_type: 'rfp', solution_fit: 'dlm', title: 'Smart Meter Security Infrastructure Upgrade', description: 'Duke Energy upgrading smart meter fleet security. 3M meters across 6 states. Need provisioning, update security, compliance.', source_url: 'https://sam.gov/rfp/duke-smart-meter', source_name: 'SAM.gov', score: 79, score_breakdown: { need_signal: 85, industry_fit: 85, deal_size: 75, dlm_ilm_match: 80, competitive_displacement: 70 }, status: 'new', deal_size_estimate: 'enterprise', incumbent_competitor_id: 'kudelski', deadline: '2026-07-15T00:00:00Z', region: 'north_america', detected_at: '2026-03-15T00:00:00Z', qualified_at: null, notes: '' },
  { id: 'lead-6', company_id: 'toyota-lead', company_name: '[MOCK] BMW Group', lead_type: 'job_signal', solution_fit: 'dlm', title: 'Hiring SCMS/V2X Security Architect — Munich', description: 'BMW posting for Senior SCMS Architect suggests imminent V2X security procurement.', source_url: 'https://linkedin.com/jobs/bmw-scms', source_name: 'LinkedIn', score: 71, score_breakdown: { need_signal: 60, industry_fit: 100, deal_size: 80, dlm_ilm_match: 85, competitive_displacement: 30 }, status: 'new', deal_size_estimate: 'enterprise', incumbent_competitor_id: null, deadline: null, region: 'emea', detected_at: '2026-03-16T00:00:00Z', qualified_at: null, notes: 'Job signal only. Monitor for RFP.' },
  { id: 'lead-7', company_id: 'duke-energy-lead', company_name: '[MOCK] NextEra Energy', lead_type: 'press_signal', solution_fit: 'both', title: 'Renewable Grid Expansion — 50K New Connected Inverters', description: 'NextEra deploying 50K connected solar inverters. Will need device identity and certificate management.', source_url: 'https://newsroom.nextera.com/grid-expansion', source_name: 'PR Newswire', score: 67, score_breakdown: { need_signal: 60, industry_fit: 85, deal_size: 70, dlm_ilm_match: 75, competitive_displacement: 45 }, status: 'new', deal_size_estimate: 'mid-market', incumbent_competitor_id: null, deadline: null, region: 'north_america', detected_at: '2026-03-17T00:00:00Z', qualified_at: null, notes: '' },
  { id: 'lead-8', company_id: 'siemens-lead', company_name: '[MOCK] Continental AG', lead_type: 'tender', solution_fit: 'dlm', title: 'EU Tender: V2X RSU Security for German Autobahn', description: 'German federal tender for V2X RSU security infrastructure. Continental consortium lead.', source_url: 'https://ted.europa.eu/tender/v2x-autobahn', source_name: 'TED.europa.eu', score: 76, score_breakdown: { need_signal: 90, industry_fit: 95, deal_size: 65, dlm_ilm_match: 85, competitive_displacement: 45 }, status: 'qualified', deal_size_estimate: 'enterprise', incumbent_competitor_id: 'commsignia', deadline: '2026-05-30T00:00:00Z', region: 'emea', detected_at: '2026-03-12T00:00:00Z', qualified_at: '2026-03-15T00:00:00Z', notes: 'Commsignia likely bidding. Strong DLM Trust + TrafficAuth case.' },
  { id: 'lead-9', company_id: 'medtronic-lead', company_name: '[MOCK] Baxter International', lead_type: 'compliance_signal', solution_fit: 'dlm', title: 'Connected Infusion Pump Security — EU CRA', description: 'Baxter must comply with EU Cyber Resilience Act for connected medical devices by 2027.', source_url: 'https://baxter.com/compliance-update', source_name: 'Company Website', score: 73, score_breakdown: { need_signal: 80, industry_fit: 95, deal_size: 65, dlm_ilm_match: 80, competitive_displacement: 45 }, status: 'new', deal_size_estimate: 'mid-market', incumbent_competitor_id: null, deadline: '2027-01-01T00:00:00Z', region: 'emea', detected_at: '2026-03-14T00:00:00Z', qualified_at: null, notes: '' },
  { id: 'lead-10', company_id: 'honeywell-lead', company_name: 'Schneider Electric', lead_type: 'technology_signal', solution_fit: 'both', title: 'EcoStruxure IoT Platform Security Overhaul', description: 'Schneider Electric investing in security overhaul for EcoStruxure platform. 2M+ connected devices globally.', source_url: 'https://schneider-electric.com/ecostruxure-security', source_name: 'Tech Press', score: 81, score_breakdown: { need_signal: 75, industry_fit: 90, deal_size: 90, dlm_ilm_match: 85, competitive_displacement: 65 }, status: 'contacted', deal_size_estimate: 'strategic', incumbent_competitor_id: 'thales', deadline: null, region: 'emea', detected_at: '2026-03-11T00:00:00Z', qualified_at: '2026-03-16T00:00:00Z', notes: 'Thales CipherTrust in use. Can position full DLM+ILM as upgrade path.' },
];

// --- SIGNALS ---
export const signals: Signal[] = [
  { id: 'sig-1', company_id: 'keyfactor', company_name: 'Keyfactor', signal_type: 'product_launch', headline: 'Keyfactor Launches PQC-Ready Certificate Manager', summary: 'Keyfactor announced post-quantum cryptography support in EJBCA 8.5, including hybrid certificate issuance.', sentiment: 'negative', source_url: 'https://keyfactor.com/press/pqc', detected_at: '2026-03-19T06:00:00Z' },
  { id: 'sig-2', company_id: 'cyberark', company_name: 'CyberArk (Venafi)', signal_type: 'acquisition', headline: 'CyberArk Completes Venafi Integration — Unified Machine Identity Platform', summary: 'CyberArk announces full integration of Venafi into its Identity Security Platform, creating unified machine identity management.', sentiment: 'negative', source_url: 'https://cyberark.com/press/venafi-integration', detected_at: '2026-03-18T14:00:00Z' },
  { id: 'sig-3', company_id: 'autocrypt', company_name: 'AUTOCRYPT', signal_type: 'partnership', headline: 'AUTOCRYPT Partners with Qualcomm for C-V2X Security', summary: 'AUTOCRYPT and Qualcomm announce partnership to embed SCMS security directly into Snapdragon Ride V2X chipsets.', sentiment: 'negative', source_url: 'https://autocrypt.io/press/qualcomm', detected_at: '2026-03-17T09:00:00Z' },
  { id: 'sig-4', company_id: 'device-authority', company_name: 'Device Authority', signal_type: 'customer_win', headline: 'Device Authority Wins Schneider Electric OT Security Contract', summary: 'KeyScaler platform selected for Schneider Electric industrial IoT device provisioning across 3 manufacturing sites.', sentiment: 'negative', source_url: 'https://deviceauthority.com/press/schneider', detected_at: '2026-03-16T11:00:00Z' },
  { id: 'sig-5', company_id: 'digicert', company_name: 'DigiCert', signal_type: 'product_launch', headline: 'DigiCert Device Trust Manager 3.0 — Now with OTA Update Signing', summary: 'DigiCert expanding device trust into firmware signing and OTA update verification, pushing deeper into DLM territory.', sentiment: 'negative', source_url: 'https://digicert.com/press/dtm3', detected_at: '2026-03-15T08:00:00Z' },
  { id: 'sig-6', company_id: 'hashicorp', company_name: 'HashiCorp Vault', signal_type: 'product_launch', headline: 'HashiCorp Vault 1.18 Adds Native PKI Engine Improvements', summary: 'Vault PKI secrets engine now supports ACME protocol, certificate discovery, and rotation policies.', sentiment: 'neutral', source_url: 'https://hashicorp.com/blog/vault-118', detected_at: '2026-03-14T10:00:00Z' },
  { id: 'sig-7', company_id: 'commsignia', company_name: 'Commsignia', signal_type: 'customer_win', headline: 'Commsignia Selected for Florida DOT V2X Deployment', summary: 'Commsignia RSUs with integrated SCMS chosen for Florida I-4 connected corridor project. 200 RSUs.', sentiment: 'negative', source_url: 'https://commsignia.com/press/florida', detected_at: '2026-03-13T15:00:00Z' },
  { id: 'sig-8', company_id: 'entrust', company_name: 'Entrust', signal_type: 'executive_change', headline: 'Entrust Appoints New CISO — Former Palo Alto Networks VP', summary: 'Entrust hires industry veteran as new CISO, signaling increased focus on security product credibility.', sentiment: 'neutral', source_url: 'https://entrust.com/press/new-ciso', detected_at: '2026-03-12T12:00:00Z' },
  { id: 'sig-9', company_id: 'wolfssl', company_name: 'wolfSSL', signal_type: 'regulatory', headline: 'wolfSSL Achieves FIPS 140-3 Validation for wolfCrypt', summary: 'wolfCrypt cryptographic module receives FIPS 140-3 Level 2 validation, strengthening embedded security positioning.', sentiment: 'neutral', source_url: 'https://wolfssl.com/press/fips', detected_at: '2026-03-11T09:00:00Z' },
  { id: 'sig-10', company_id: 'appviewx', company_name: 'AppViewX', signal_type: 'funding', headline: 'AppViewX Raises $50M Series D for PQC Expansion', summary: 'AppViewX secures $50M funding to accelerate post-quantum cryptography migration tools and CLM platform expansion.', sentiment: 'negative', source_url: 'https://appviewx.com/press/series-d', detected_at: '2026-03-10T14:00:00Z' },
  { id: 'sig-11', company_id: 'keyfactor', company_name: 'Keyfactor', signal_type: 'hiring', headline: 'Keyfactor Hiring 30+ Engineers for IoT PKI Division', summary: 'Keyfactor job postings suggest major push into IoT device certificate management, moving closer to DLM space.', sentiment: 'negative', source_url: 'https://keyfactor.com/careers', detected_at: '2026-03-09T08:00:00Z' },
  { id: 'sig-12', company_id: 'thales', company_name: 'Thales CipherTrust', signal_type: 'partnership', headline: 'Thales Partners with AWS for Cloud HSM Integration', summary: 'CipherTrust Manager now natively integrates with AWS CloudHSM, targeting cloud-native key management workloads.', sentiment: 'neutral', source_url: 'https://cpl.thalesgroup.com/press/aws', detected_at: '2026-03-08T11:00:00Z' },
];

// --- CAPABILITY SCORES ---
export const capabilities = [
  'V2X / SCMS',
  'Secure Boot / Device Identity',
  'OTA / Firmware Update',
  'IoT/OT Provisioning',
  'Runtime Protection',
  'Supply Chain Trust',
  'Certificate Lifecycle (CLM)',
  'Key Management (HSM/KMS)',
  'Secrets Management',
  'Code/Firmware Signing',
  'PQC / Crypto Agility',
  'Compliance Automation',
  'Fleet / Trust Analytics',
];

export const capabilityScores: CapabilityScore[] = [
  { company_id: 'omnitrust', company_name: 'OmniTrust', scores: { 'V2X / SCMS': 95, 'Secure Boot / Device Identity': 92, 'OTA / Firmware Update': 90, 'IoT/OT Provisioning': 88, 'Runtime Protection': 85, 'Supply Chain Trust': 90, 'Certificate Lifecycle (CLM)': 85, 'Key Management (HSM/KMS)': 82, 'Secrets Management': 78, 'Code/Firmware Signing': 88, 'PQC / Crypto Agility': 80, 'Compliance Automation': 82, 'Fleet / Trust Analytics': 85 } },
  { company_id: 'autocrypt', company_name: 'AUTOCRYPT', scores: { 'V2X / SCMS': 88, 'Secure Boot / Device Identity': 60, 'OTA / Firmware Update': 45, 'IoT/OT Provisioning': 35, 'Runtime Protection': 20, 'Supply Chain Trust': 30, 'Certificate Lifecycle (CLM)': 40, 'Key Management (HSM/KMS)': 35, 'Secrets Management': 10, 'Code/Firmware Signing': 50, 'PQC / Crypto Agility': 45, 'Compliance Automation': 40, 'Fleet / Trust Analytics': 35 } },
  { company_id: 'commsignia', company_name: 'Commsignia', scores: { 'V2X / SCMS': 82, 'Secure Boot / Device Identity': 65, 'OTA / Firmware Update': 55, 'IoT/OT Provisioning': 30, 'Runtime Protection': 25, 'Supply Chain Trust': 25, 'Certificate Lifecycle (CLM)': 30, 'Key Management (HSM/KMS)': 25, 'Secrets Management': 5, 'Code/Firmware Signing': 40, 'PQC / Crypto Agility': 30, 'Compliance Automation': 35, 'Fleet / Trust Analytics': 40 } },
  { company_id: 'device-authority', company_name: 'Device Authority', scores: { 'V2X / SCMS': 15, 'Secure Boot / Device Identity': 75, 'OTA / Firmware Update': 60, 'IoT/OT Provisioning': 85, 'Runtime Protection': 40, 'Supply Chain Trust': 50, 'Certificate Lifecycle (CLM)': 55, 'Key Management (HSM/KMS)': 50, 'Secrets Management': 30, 'Code/Firmware Signing': 45, 'PQC / Crypto Agility': 35, 'Compliance Automation': 50, 'Fleet / Trust Analytics': 55 } },
  { company_id: 'crypto-quantique', company_name: 'Crypto Quantique', scores: { 'V2X / SCMS': 10, 'Secure Boot / Device Identity': 80, 'OTA / Firmware Update': 40, 'IoT/OT Provisioning': 75, 'Runtime Protection': 30, 'Supply Chain Trust': 60, 'Certificate Lifecycle (CLM)': 35, 'Key Management (HSM/KMS)': 40, 'Secrets Management': 15, 'Code/Firmware Signing': 35, 'PQC / Crypto Agility': 50, 'Compliance Automation': 30, 'Fleet / Trust Analytics': 25 } },
  { company_id: 'wolfssl', company_name: 'wolfSSL', scores: { 'V2X / SCMS': 20, 'Secure Boot / Device Identity': 70, 'OTA / Firmware Update': 65, 'IoT/OT Provisioning': 30, 'Runtime Protection': 55, 'Supply Chain Trust': 25, 'Certificate Lifecycle (CLM)': 20, 'Key Management (HSM/KMS)': 30, 'Secrets Management': 10, 'Code/Firmware Signing': 60, 'PQC / Crypto Agility': 55, 'Compliance Automation': 35, 'Fleet / Trust Analytics': 15 } },
  { company_id: 'digicert', company_name: 'DigiCert', scores: { 'V2X / SCMS': 20, 'Secure Boot / Device Identity': 55, 'OTA / Firmware Update': 40, 'IoT/OT Provisioning': 60, 'Runtime Protection': 15, 'Supply Chain Trust': 35, 'Certificate Lifecycle (CLM)': 90, 'Key Management (HSM/KMS)': 70, 'Secrets Management': 25, 'Code/Firmware Signing': 75, 'PQC / Crypto Agility': 65, 'Compliance Automation': 70, 'Fleet / Trust Analytics': 50 } },
  { company_id: 'entrust', company_name: 'Entrust', scores: { 'V2X / SCMS': 25, 'Secure Boot / Device Identity': 50, 'OTA / Firmware Update': 30, 'IoT/OT Provisioning': 55, 'Runtime Protection': 10, 'Supply Chain Trust': 30, 'Certificate Lifecycle (CLM)': 85, 'Key Management (HSM/KMS)': 80, 'Secrets Management': 35, 'Code/Firmware Signing': 65, 'PQC / Crypto Agility': 60, 'Compliance Automation': 65, 'Fleet / Trust Analytics': 40 } },
  { company_id: 'kudelski', company_name: 'Kudelski IoT', scores: { 'V2X / SCMS': 15, 'Secure Boot / Device Identity': 60, 'OTA / Firmware Update': 45, 'IoT/OT Provisioning': 80, 'Runtime Protection': 25, 'Supply Chain Trust': 75, 'Certificate Lifecycle (CLM)': 30, 'Key Management (HSM/KMS)': 55, 'Secrets Management': 20, 'Code/Firmware Signing': 40, 'PQC / Crypto Agility': 30, 'Compliance Automation': 35, 'Fleet / Trust Analytics': 30 } },
  { company_id: 'cyberark', company_name: 'CyberArk (Venafi)', scores: { 'V2X / SCMS': 5, 'Secure Boot / Device Identity': 20, 'OTA / Firmware Update': 10, 'IoT/OT Provisioning': 25, 'Runtime Protection': 10, 'Supply Chain Trust': 15, 'Certificate Lifecycle (CLM)': 92, 'Key Management (HSM/KMS)': 75, 'Secrets Management': 80, 'Code/Firmware Signing': 85, 'PQC / Crypto Agility': 70, 'Compliance Automation': 75, 'Fleet / Trust Analytics': 60 } },
  { company_id: 'keyfactor', company_name: 'Keyfactor', scores: { 'V2X / SCMS': 10, 'Secure Boot / Device Identity': 30, 'OTA / Firmware Update': 15, 'IoT/OT Provisioning': 35, 'Runtime Protection': 5, 'Supply Chain Trust': 20, 'Certificate Lifecycle (CLM)': 95, 'Key Management (HSM/KMS)': 80, 'Secrets Management': 40, 'Code/Firmware Signing': 70, 'PQC / Crypto Agility': 75, 'Compliance Automation': 80, 'Fleet / Trust Analytics': 55 } },
  { company_id: 'appviewx', company_name: 'AppViewX', scores: { 'V2X / SCMS': 5, 'Secure Boot / Device Identity': 10, 'OTA / Firmware Update': 5, 'IoT/OT Provisioning': 15, 'Runtime Protection': 5, 'Supply Chain Trust': 10, 'Certificate Lifecycle (CLM)': 80, 'Key Management (HSM/KMS)': 60, 'Secrets Management': 35, 'Code/Firmware Signing': 50, 'PQC / Crypto Agility': 70, 'Compliance Automation': 65, 'Fleet / Trust Analytics': 40 } },
  { company_id: 'sectigo', company_name: 'Sectigo', scores: { 'V2X / SCMS': 5, 'Secure Boot / Device Identity': 10, 'OTA / Firmware Update': 5, 'IoT/OT Provisioning': 10, 'Runtime Protection': 5, 'Supply Chain Trust': 5, 'Certificate Lifecycle (CLM)': 82, 'Key Management (HSM/KMS)': 50, 'Secrets Management': 20, 'Code/Firmware Signing': 55, 'PQC / Crypto Agility': 50, 'Compliance Automation': 55, 'Fleet / Trust Analytics': 35 } },
  { company_id: 'globalsign', company_name: 'GlobalSign', scores: { 'V2X / SCMS': 5, 'Secure Boot / Device Identity': 15, 'OTA / Firmware Update': 5, 'IoT/OT Provisioning': 20, 'Runtime Protection': 5, 'Supply Chain Trust': 10, 'Certificate Lifecycle (CLM)': 78, 'Key Management (HSM/KMS)': 45, 'Secrets Management': 15, 'Code/Firmware Signing': 45, 'PQC / Crypto Agility': 40, 'Compliance Automation': 50, 'Fleet / Trust Analytics': 30 } },
  { company_id: 'hashicorp', company_name: 'HashiCorp Vault', scores: { 'V2X / SCMS': 0, 'Secure Boot / Device Identity': 5, 'OTA / Firmware Update': 0, 'IoT/OT Provisioning': 10, 'Runtime Protection': 5, 'Supply Chain Trust': 10, 'Certificate Lifecycle (CLM)': 55, 'Key Management (HSM/KMS)': 70, 'Secrets Management': 95, 'Code/Firmware Signing': 40, 'PQC / Crypto Agility': 35, 'Compliance Automation': 45, 'Fleet / Trust Analytics': 30 } },
  { company_id: 'thales', company_name: 'Thales CipherTrust', scores: { 'V2X / SCMS': 5, 'Secure Boot / Device Identity': 20, 'OTA / Firmware Update': 10, 'IoT/OT Provisioning': 25, 'Runtime Protection': 10, 'Supply Chain Trust': 20, 'Certificate Lifecycle (CLM)': 60, 'Key Management (HSM/KMS)': 90, 'Secrets Management': 70, 'Code/Firmware Signing': 55, 'PQC / Crypto Agility': 55, 'Compliance Automation': 60, 'Fleet / Trust Analytics': 35 } },
  { company_id: 'akeyless', company_name: 'Akeyless', scores: { 'V2X / SCMS': 0, 'Secure Boot / Device Identity': 5, 'OTA / Firmware Update': 0, 'IoT/OT Provisioning': 5, 'Runtime Protection': 0, 'Supply Chain Trust': 5, 'Certificate Lifecycle (CLM)': 40, 'Key Management (HSM/KMS)': 55, 'Secrets Management': 85, 'Code/Firmware Signing': 25, 'PQC / Crypto Agility': 30, 'Compliance Automation': 35, 'Fleet / Trust Analytics': 20 } },
  { company_id: 'escrypt', company_name: 'ESCRYPT / ETAS', scores: { 'V2X / SCMS': 60, 'Secure Boot / Device Identity': 70, 'OTA / Firmware Update': 55, 'IoT/OT Provisioning': 45, 'Runtime Protection': 40, 'Supply Chain Trust': 50, 'Certificate Lifecycle (CLM)': 35, 'Key Management (HSM/KMS)': 55, 'Secrets Management': 15, 'Code/Firmware Signing': 60, 'PQC / Crypto Agility': 40, 'Compliance Automation': 50, 'Fleet / Trust Analytics': 35 } },
  { company_id: 'microsec', company_name: 'Microsec V2X PKI', scores: { 'V2X / SCMS': 75, 'Secure Boot / Device Identity': 45, 'OTA / Firmware Update': 30, 'IoT/OT Provisioning': 25, 'Runtime Protection': 10, 'Supply Chain Trust': 20, 'Certificate Lifecycle (CLM)': 50, 'Key Management (HSM/KMS)': 40, 'Secrets Management': 10, 'Code/Firmware Signing': 35, 'PQC / Crypto Agility': 40, 'Compliance Automation': 35, 'Fleet / Trust Analytics': 25 } },
];

// --- BATTLECARDS ---
export const battlecards: Battlecard[] = [
  {
    id: 'bc-1', competitor_id: 'keyfactor', competitor_name: 'Keyfactor (EJBCA)', version: 3,
    overview: 'Keyfactor is the #1 ranked Enterprise PKI vendor (ABI Research 2025). They own EJBCA, the most widely deployed open-source CA. Strong in certificate lifecycle management, enterprise PKI, and machine identity. Acquired by Insight Partners. ~500 employees. Revenue estimated $150-200M ARR.',
    what_they_sell: 'EJBCA Enterprise (private CA), Command (CLM platform), SignServer (signing), Bouncy Castle (crypto library). Strong integration with Microsoft AD CS, Azure, and AWS.',
    where_they_win: 'Enterprise PKI replacement deals. Organizations with complex multi-CA environments. Microsoft-heavy shops. Government/regulated industries needing private CA. PQC migration projects.',
    where_they_weak: 'No device lifecycle management. No secure boot or firmware signing for embedded. No V2X/SCMS capability. No IoT/OT provisioning at the edge. Starts from enterprise IT — cannot reach the device manufacturing floor.',
    how_to_beat: 'Position OmniTrust as the only platform that starts at silicon root of trust and extends into enterprise PKI. Keyfactor manages certificates after they exist — OmniTrust manages trust from before the device is born. Ask: "Who provisions the device identity that Keyfactor then manages?" The answer is OmniTrust.',
    recent_moves: 'Launched PQC-ready EJBCA 8.5. Hiring 30+ IoT PKI engineers. Expanding into device certificate management. Announced partnership with Fortanix for HSM integration.',
    head_to_head: { 'V2X / SCMS': { omnitrust: 95, competitor: 10 }, 'Secure Boot / Device Identity': { omnitrust: 92, competitor: 30 }, 'OTA / Firmware Update': { omnitrust: 90, competitor: 15 }, 'IoT/OT Provisioning': { omnitrust: 88, competitor: 35 }, 'Certificate Lifecycle (CLM)': { omnitrust: 85, competitor: 95 }, 'Key Management (HSM/KMS)': { omnitrust: 82, competitor: 80 }, 'Secrets Management': { omnitrust: 78, competitor: 40 }, 'PQC / Crypto Agility': { omnitrust: 80, competitor: 75 } },
    generated_at: '2026-03-18T10:00:00Z',
  },
  {
    id: 'bc-2', competitor_id: 'cyberark', competitor_name: 'CyberArk (Venafi)', version: 2,
    overview: 'CyberArk acquired Venafi in October 2024 for $1.54B. Venafi is the pioneer in machine identity management. Combined with CyberArk PAM, they offer the broadest identity security platform. ~3,500 employees. Revenue $800M+.',
    what_they_sell: 'Venafi TLS Protect (CLM), CodeSign Protect (signing), SSH Protect, Machine Identity Security. CyberArk PAM, Secrets Hub, Cloud Entitlements. Now unified as CyberArk Identity Security Platform.',
    where_they_win: 'Large enterprise machine identity deals. Organizations with massive certificate sprawl. Code signing at scale. Fortune 500 where PAM is already deployed and Venafi is a natural extension.',
    where_they_weak: 'No embedded device security. No IoT/OT provisioning. No V2X/SCMS. No firmware signing or secure boot. Enterprise-only — cannot operate at the device edge. Integration of CyberArk+Venafi still ongoing (complexity).',
    how_to_beat: 'CyberArk/Venafi manages machine identity in the datacenter. OmniTrust manages machine identity from the silicon up. Ask the customer: "What happens before the machine gets its first certificate?" CyberArk has no answer. OmniTrust owns the provenance chain.',
    recent_moves: 'Completed Venafi integration announcement. Unified platform launch. Aggressive enterprise sales push. New secrets management capabilities. Expanding into cloud workload identity.',
    head_to_head: { 'V2X / SCMS': { omnitrust: 95, competitor: 5 }, 'Secure Boot / Device Identity': { omnitrust: 92, competitor: 20 }, 'OTA / Firmware Update': { omnitrust: 90, competitor: 10 }, 'Certificate Lifecycle (CLM)': { omnitrust: 85, competitor: 92 }, 'Key Management (HSM/KMS)': { omnitrust: 82, competitor: 75 }, 'Secrets Management': { omnitrust: 78, competitor: 80 }, 'Code/Firmware Signing': { omnitrust: 88, competitor: 85 } },
    generated_at: '2026-03-17T14:00:00Z',
  },
  {
    id: 'bc-3', competitor_id: 'autocrypt', competitor_name: 'AUTOCRYPT', version: 2,
    overview: 'AUTOCRYPT is a South Korean V2X security company focused on SCMS/PKI for connected vehicles. Operates across US SCMS, EU CCMS, and Chinese C-SCMS standards. ~200 employees. Series B funded.',
    what_they_sell: 'AutoCrypt V2X (SCMS PKI), AutoCrypt V2X-EE (embedded V2X security), AutoCrypt V2X-SA (security analysis). Backend SCMS credential management.',
    where_they_win: 'Pure-play V2X deals where buyer wants specialist. APAC markets (Korea, Japan, China). Government V2X mandates where AUTOCRYPT has existing relationships. Budget-constrained V2X-only projects.',
    where_they_weak: 'V2X only — no broader device lifecycle. No enterprise PKI/CLM. No OTA update security. No IoT/OT. Limited to transportation vertical. Cannot serve customers who need device lifecycle beyond V2X credentials.',
    how_to_beat: 'AUTOCRYPT solves one credential type for one use case. OmniTrust manages the entire trust lifecycle from chip provisioning through V2X credentials through enterprise PKI. Ask: "What happens when your V2X device also needs firmware updates, compliance reporting, and enterprise integration?" AUTOCRYPT has no answer.',
    recent_moves: 'Partnered with Qualcomm for C-V2X chipset integration. Expanding into EU CCMS market. New office in Germany. Series B+ raise rumored.',
    head_to_head: { 'V2X / SCMS': { omnitrust: 95, competitor: 88 }, 'Secure Boot / Device Identity': { omnitrust: 92, competitor: 60 }, 'OTA / Firmware Update': { omnitrust: 90, competitor: 45 }, 'IoT/OT Provisioning': { omnitrust: 88, competitor: 35 }, 'Certificate Lifecycle (CLM)': { omnitrust: 85, competitor: 40 }, 'Supply Chain Trust': { omnitrust: 90, competitor: 30 } },
    generated_at: '2026-03-16T08:00:00Z',
  },
  {
    id: 'bc-4', competitor_id: 'device-authority', competitor_name: 'Device Authority', version: 2,
    overview: 'Device Authority provides IoT/OT device identity and lifecycle management via KeyScaler platform. Strong in unmanaged device provisioning and operational technology trust automation. ~100 employees. UK-based.',
    what_they_sell: 'KeyScaler platform: device registration, authentication, policy control, certificate lifecycle for IoT/OT devices. Integrations with Azure IoT Hub, AWS IoT Core.',
    where_they_win: 'Industrial IoT brownfield deployments. Organizations with diverse unmanaged device fleets. OT environments where devices lack built-in security. Cloud IoT platform integration deals.',
    where_they_weak: 'No V2X/SCMS. Limited embedded security (no secure boot). No firmware signing or OTA. No enterprise PKI/CLM. Weaker in greenfield/manufacturing security. Primarily a policy/management layer, not a trust anchor.',
    how_to_beat: 'Device Authority manages devices after deployment. OmniTrust secures devices from manufacturing through retirement. KeyScaler is a management overlay — it cannot establish hardware root of trust. Position DLM Trust + DLM Update as the foundation that makes KeyScaler unnecessary.',
    recent_moves: 'Won Schneider Electric OT contract. New Azure IoT Edge integration. Expanding into healthcare IoT. Hired new VP Sales for North America.',
    head_to_head: { 'V2X / SCMS': { omnitrust: 95, competitor: 15 }, 'Secure Boot / Device Identity': { omnitrust: 92, competitor: 75 }, 'IoT/OT Provisioning': { omnitrust: 88, competitor: 85 }, 'OTA / Firmware Update': { omnitrust: 90, competitor: 60 }, 'Supply Chain Trust': { omnitrust: 90, competitor: 50 }, 'Fleet / Trust Analytics': { omnitrust: 85, competitor: 55 } },
    generated_at: '2026-03-15T10:00:00Z',
  },
];

// --- DOCUMENTS ---
export const documents: DocType[] = [
  { id: 'doc-1', title: 'OmniTrust DLM Trust Datasheet', doc_type: 'datasheet', company_id: 'omnitrust', company_name: 'OmniTrust', source_url: 'https://omnitrust.com/dlm-trust', ingested_at: '2026-03-01T00:00:00Z', chunk_count: 24 },
  { id: 'doc-2', title: 'OmniTrust DLM Update Datasheet', doc_type: 'datasheet', company_id: 'omnitrust', company_name: 'OmniTrust', source_url: 'https://omnitrust.com/dlm-update', ingested_at: '2026-03-01T00:00:00Z', chunk_count: 18 },
  { id: 'doc-3', title: 'OmniTrust ILM Certificates Datasheet', doc_type: 'datasheet', company_id: 'omnitrust', company_name: 'OmniTrust', source_url: 'https://omnitrust.com/ilm-certs', ingested_at: '2026-03-01T00:00:00Z', chunk_count: 22 },
  { id: 'doc-4', title: 'OmniTrust ILM Keys Datasheet', doc_type: 'datasheet', company_id: 'omnitrust', company_name: 'OmniTrust', source_url: 'https://omnitrust.com/ilm-keys', ingested_at: '2026-03-01T00:00:00Z', chunk_count: 16 },
  { id: 'doc-5', title: 'OmniTrust Platform Overview', doc_type: 'whitepaper', company_id: 'omnitrust', company_name: 'OmniTrust', source_url: 'https://omnitrust.com/platform', ingested_at: '2026-03-01T00:00:00Z', chunk_count: 45 },
  { id: 'doc-6', title: 'Keyfactor EJBCA Enterprise Documentation', doc_type: 'website', company_id: 'keyfactor', company_name: 'Keyfactor', source_url: 'https://keyfactor.com/ejbca', ingested_at: '2026-03-05T00:00:00Z', chunk_count: 62 },
  { id: 'doc-7', title: 'CyberArk Venafi Machine Identity Platform', doc_type: 'website', company_id: 'cyberark', company_name: 'CyberArk (Venafi)', source_url: 'https://venafi.com/platform', ingested_at: '2026-03-05T00:00:00Z', chunk_count: 48 },
  { id: 'doc-8', title: 'AUTOCRYPT V2X Security Solutions', doc_type: 'website', company_id: 'autocrypt', company_name: 'AUTOCRYPT', source_url: 'https://autocrypt.io/solutions', ingested_at: '2026-03-06T00:00:00Z', chunk_count: 35 },
  { id: 'doc-9', title: 'Device Authority KeyScaler Technical Overview', doc_type: 'whitepaper', company_id: 'device-authority', company_name: 'Device Authority', source_url: 'https://deviceauthority.com/keyscaler', ingested_at: '2026-03-07T00:00:00Z', chunk_count: 28 },
  { id: 'doc-10', title: 'Toyota V2X Program RFP Response Template', doc_type: 'rfp', company_id: null, company_name: null, source_url: '', ingested_at: '2026-03-10T00:00:00Z', chunk_count: 38 },
];

// --- PROCUREMENT SOURCES ---
export const procurementSources: ProcurementSource[] = [
  { id: 'ps-1', portal_name: 'SAM.gov', portal_url: 'https://sam.gov', region: 'north_america', portal_type: 'government', crawl_frequency: 'daily', last_crawled_at: '2026-03-19T04:00:00Z', last_status: 'success', leads_found: 12 },
  { id: 'ps-2', portal_name: 'TED.europa.eu', portal_url: 'https://ted.europa.eu', region: 'emea', portal_type: 'government', crawl_frequency: 'daily', last_crawled_at: '2026-03-19T05:00:00Z', last_status: 'success', leads_found: 8 },
  { id: 'ps-3', portal_name: 'Contracts Finder UK', portal_url: 'https://www.gov.uk/contracts-finder', region: 'emea', portal_type: 'government', crawl_frequency: 'daily', last_crawled_at: '2026-03-19T05:30:00Z', last_status: 'success', leads_found: 3 },
  { id: 'ps-4', portal_name: 'AusTender', portal_url: 'https://www.tenders.gov.au', region: 'apac', portal_type: 'government', crawl_frequency: 'weekly', last_crawled_at: '2026-03-17T00:00:00Z', last_status: 'success', leads_found: 2 },
  { id: 'ps-5', portal_name: 'MERX (Canada)', portal_url: 'https://merx.com', region: 'north_america', portal_type: 'commercial', crawl_frequency: 'weekly', last_crawled_at: '2026-03-17T00:00:00Z', last_status: 'failed', leads_found: 0 },
];

// --- CRAWLER STATUS ---
export const crawlerStatuses: CrawlerStatus[] = [
  { crawler_type: 'competitor', status: 'idle', last_run_at: '2026-03-19T04:00:00Z', next_run_at: '2026-03-20T04:00:00Z', sources_count: 42, signals_found_last_run: 7 },
  { crawler_type: 'lead', status: 'running', last_run_at: '2026-03-19T06:00:00Z', next_run_at: '2026-03-19T18:00:00Z', sources_count: 28, signals_found_last_run: 4 },
];

// --- CRAWL SOURCES ---
export const crawlSources: CrawlSource[] = [
  { id: 'cs-1', url: 'https://autocrypt.io', source_type: 'competitor_website', company_id: 'autocrypt', company_name: 'AUTOCRYPT', crawl_frequency: 'weekly', last_crawled_at: '2026-03-19T04:00:00Z', last_status: 'success' },
  { id: 'cs-2', url: 'https://keyfactor.com', source_type: 'competitor_website', company_id: 'keyfactor', company_name: 'Keyfactor', crawl_frequency: 'weekly', last_crawled_at: '2026-03-19T04:05:00Z', last_status: 'success' },
  { id: 'cs-3', url: 'https://cyberark.com', source_type: 'competitor_website', company_id: 'cyberark', company_name: 'CyberArk (Venafi)', crawl_frequency: 'weekly', last_crawled_at: '2026-03-19T04:10:00Z', last_status: 'success' },
  { id: 'cs-4', url: 'https://news.google.com/rss/search?q=IoT+security+PKI', source_type: 'news_feed', company_id: null, company_name: null, crawl_frequency: 'daily', last_crawled_at: '2026-03-19T06:00:00Z', last_status: 'success' },
  { id: 'cs-5', url: 'https://sam.gov/search/?keywords=device+security', source_type: 'procurement_portal', company_id: null, company_name: null, crawl_frequency: 'daily', last_crawled_at: '2026-03-19T04:00:00Z', last_status: 'success' },
  { id: 'cs-6', url: 'https://www.linkedin.com/jobs/search/?keywords=SCMS+V2X+PKI', source_type: 'job_board', company_id: null, company_name: null, crawl_frequency: 'weekly', last_crawled_at: '2026-03-17T00:00:00Z', last_status: 'success' },
  { id: 'cs-7', url: 'https://deviceauthority.com', source_type: 'competitor_website', company_id: 'device-authority', company_name: 'Device Authority', crawl_frequency: 'weekly', last_crawled_at: '2026-03-19T04:15:00Z', last_status: 'success' },
  { id: 'cs-8', url: 'https://digicert.com', source_type: 'competitor_website', company_id: 'digicert', company_name: 'DigiCert', crawl_frequency: 'weekly', last_crawled_at: '2026-03-19T04:20:00Z', last_status: 'success' },
];

// Market map positioning data
export const marketMapData = [
  { name: 'OmniTrust', x: 50, y: 95, tier: 0, segment: 'both', isOmniTrust: true },
  { name: 'AUTOCRYPT', x: 20, y: 35, tier: 1, segment: 'dlm', isOmniTrust: false },
  { name: 'Commsignia', x: 15, y: 30, tier: 1, segment: 'dlm', isOmniTrust: false },
  { name: 'Microsec', x: 18, y: 25, tier: 2, segment: 'dlm', isOmniTrust: false },
  { name: 'Device Authority', x: 35, y: 45, tier: 1, segment: 'dlm', isOmniTrust: false },
  { name: 'Crypto Quantique', x: 25, y: 35, tier: 2, segment: 'dlm', isOmniTrust: false },
  { name: 'wolfSSL', x: 10, y: 30, tier: 2, segment: 'dlm', isOmniTrust: false },
  { name: 'DigiCert', x: 65, y: 55, tier: 2, segment: 'both', isOmniTrust: false },
  { name: 'Entrust', x: 70, y: 50, tier: 2, segment: 'ilm', isOmniTrust: false },
  { name: 'Kudelski IoT', x: 30, y: 40, tier: 2, segment: 'dlm', isOmniTrust: false },
  { name: 'CyberArk/Venafi', x: 85, y: 60, tier: 1, segment: 'ilm', isOmniTrust: false },
  { name: 'Keyfactor', x: 80, y: 65, tier: 1, segment: 'ilm', isOmniTrust: false },
  { name: 'AppViewX', x: 78, y: 45, tier: 2, segment: 'ilm', isOmniTrust: false },
  { name: 'Sectigo', x: 82, y: 40, tier: 2, segment: 'ilm', isOmniTrust: false },
  { name: 'GlobalSign', x: 75, y: 35, tier: 2, segment: 'ilm', isOmniTrust: false },
  { name: 'HashiCorp', x: 90, y: 30, tier: 2, segment: 'ilm', isOmniTrust: false },
  { name: 'Thales', x: 72, y: 45, tier: 2, segment: 'ilm', isOmniTrust: false },
  { name: 'Akeyless', x: 88, y: 20, tier: 3, segment: 'ilm', isOmniTrust: false },
  { name: 'ESCRYPT/ETAS', x: 22, y: 42, tier: 2, segment: 'dlm', isOmniTrust: false },
];

// Dashboard metrics
export const dashboardMetrics = {
  companies_tracked: 21,
  active_leads: 10,
  signals_this_week: 12,
  battlecards_current: 4,
  lead_pipeline: {
    new: 4,
    qualified: 3,
    contacted: 2,
    pursuing: 1,
    won: 0,
    lost: 0,
  },
  lead_funnel: [
    { stage: 'Detected', count: 47 },
    { stage: 'Scored', count: 32 },
    { stage: 'Qualified', count: 18 },
    { stage: 'Contacted', count: 8 },
    { stage: 'Pursuing', count: 3 },
    { stage: 'Won', count: 1 },
  ],
};
