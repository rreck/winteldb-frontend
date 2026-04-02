import { useState } from 'react';
import { Search, Upload, FileText, Filter } from 'lucide-react';
import { documents } from '../lib/mockData';

/* Doc type colors using Luscher semiotics */
function docTypeStyle(t: string): { bg: string; color: string; border: string } {
  const map: Record<string, { bg: string; color: string; border: string }> = {
    datasheet: { bg: 'rgba(46, 134, 193, 0.12)', color: '#66BBFF', border: 'rgba(46, 134, 193, 0.25)' },
    whitepaper: { bg: 'rgba(142, 68, 173, 0.12)', color: '#CC88FF', border: 'rgba(142, 68, 173, 0.25)' },
    press_release: { bg: 'rgba(243, 156, 18, 0.12)', color: '#FFAA33', border: 'rgba(243, 156, 18, 0.25)' },
    website: { bg: 'rgba(100, 116, 139, 0.12)', color: '#94A3B8', border: 'rgba(100, 116, 139, 0.25)' },
    rfp: { bg: 'rgba(39, 174, 96, 0.12)', color: '#33FFAA', border: 'rgba(39, 174, 96, 0.25)' },
    case_study: { bg: 'rgba(27, 79, 114, 0.15)', color: '#3399FF', border: 'rgba(46, 134, 193, 0.3)' },
    report: { bg: 'rgba(241, 196, 15, 0.1)', color: '#FFD700', border: 'rgba(241, 196, 15, 0.2)' },
  };
  return map[t] || map.website;
}

export default function Documents() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const docTypes = [...new Set(documents.map((d) => d.doc_type))];

  const filtered = documents.filter((d) => {
    if (search && !d.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (typeFilter !== 'all' && d.doc_type !== typeFilter) return false;
    return true;
  });

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Document Library</h1>
          <p className="typo-caption mt-1">{documents.length} documents ingested for RAG</p>
        </div>
        <button className="btn-primary">
          <Upload className="w-3.5 h-3.5" />Upload Document
        </button>
      </div>

      {/* RAG Search */}
      <div
        className="rounded-lg p-5"
        style={{
          background: 'linear-gradient(135deg, rgba(27, 79, 114, 0.06) 0%, rgba(142, 68, 173, 0.04) 100%)',
          border: '1px solid #182030',
        }}
      >
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#64748B' }} />
          <input
            type="text"
            placeholder="Search documents or ask a question about your intelligence corpus..."
            className="input-base pl-10 pr-4 py-2.5 w-full rounded-lg"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: '#64748B' }} />
          <input
            type="text"
            placeholder="Filter by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base pl-8 pr-3 py-1.5 w-full"
          />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="filter-select">
          <option value="all">All Types</option>
          {docTypes.map((t) => (
            <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* Document Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Document</th>
              <th className="table-header">Type</th>
              <th className="table-header">Company</th>
              <th className="table-header">Chunks</th>
              <th className="table-header">Ingested</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((doc) => {
              const typeS = docTypeStyle(doc.doc_type);
              return (
                <tr key={doc.id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#64748B' }} />
                      <span className="text-[1rem] font-medium" style={{ color: '#E2E8F0' }}>{doc.title}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span
                      className="text-[1rem] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider"
                      style={{ background: typeS.bg, color: typeS.color, border: `1px solid ${typeS.border}` }}
                    >
                      {doc.doc_type.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="table-cell">{doc.company_name || <span style={{ color: '#283848' }}>--</span>}</td>
                  <td className="table-cell">
                    <span className="font-mono" style={{ color: '#64748B' }}>{doc.chunk_count}</span>
                  </td>
                  <td className="table-cell">
                    <span className="font-mono" style={{ color: '#64748B' }}>{new Date(doc.ingested_at).toLocaleDateString()}</span>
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
