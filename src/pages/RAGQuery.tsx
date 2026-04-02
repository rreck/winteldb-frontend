import { useState } from 'react';
import { Send, Bot, User, FileText } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: { title: string; chunk: string; relevance: number }[];
}

const sampleResponses: Record<string, { content: string; sources: { title: string; chunk: string; relevance: number }[] }> = {
  'keyfactor': {
    content: 'Keyfactor offers PQC (Post-Quantum Cryptography) readiness through their EJBCA 8.5 release, which includes hybrid certificate issuance supporting both classical and post-quantum algorithms. Their approach focuses on certificate lifecycle management with PQC algorithm migration, allowing organizations to issue hybrid certificates that work with both current and future quantum-resistant algorithms.\n\nHowever, Keyfactor\'s PQC capabilities are limited to the enterprise PKI layer. They do not address PQC at the device/embedded level, which is where OmniTrust\'s ILM Keys and DLM Trust products provide coverage from silicon root of trust through enterprise certificates.',
    sources: [
      { title: 'Keyfactor EJBCA Enterprise Documentation', chunk: '...EJBCA 8.5 introduces hybrid certificate profiles supporting ML-KEM and ML-DSA alongside RSA and ECDSA...', relevance: 0.94 },
      { title: 'OmniTrust ILM Keys Datasheet', chunk: '...ILM Keys supports crypto-agility migration paths including NIST PQC algorithms with hardware-accelerated operations...', relevance: 0.87 },
    ]
  },
  'default': {
    content: 'Based on the ingested intelligence corpus, I can provide analysis across competitor capabilities, OmniTrust product positioning, and market signals. Please ask a specific question about a competitor, capability area, or market trend.',
    sources: [
      { title: 'OmniTrust Platform Overview', chunk: '...the unified DLM+ILM platform provides silicon-to-cloud trust lifecycle management...', relevance: 0.72 },
    ]
  }
};

export default function RAGQuery() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Welcome to CINTELdb RAG Query. I can answer questions about competitors, OmniTrust capabilities, market positioning, and intelligence from ingested documents. Try asking:\n\n- "What does Keyfactor offer for PQC?"\n- "How does Device Authority compare to OmniTrust in IoT provisioning?"\n- "What are the latest signals from AUTOCRYPT?"\n- "Which competitors have V2X/SCMS capabilities?"',
    }
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMsg]);

    const lowerInput = input.toLowerCase();
    const responseKey = lowerInput.includes('keyfactor') || lowerInput.includes('pqc') ? 'keyfactor' : 'default';
    const response = sampleResponses[responseKey];

    setTimeout(() => {
      setMessages((prev) => [...prev, { role: 'assistant', content: response.content, sources: response.sources }]);
    }, 500);

    setInput('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] animate-fade-in">
      <div className="mb-4">
        <h1 className="typo-h1">RAG Intelligence Query</h1>
        <p className="typo-caption mt-1">Natural language Q&A powered by ingested documents</p>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'assistant' && (
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(27, 79, 114, 0.15)', border: '1px solid rgba(46, 134, 193, 0.25)' }}
              >
                <Bot className="w-4 h-4" style={{ color: '#66BBFF' }} />
              </div>
            )}
            <div
              className="max-w-2xl rounded-lg p-4"
              style={{
                background: msg.role === 'user' ? 'rgba(27, 79, 114, 0.1)' : '#0F1520',
                border: `1px solid ${msg.role === 'user' ? 'rgba(46, 134, 193, 0.25)' : '#182030'}`,
              }}
            >
              <p className="text-[1rem] leading-relaxed whitespace-pre-wrap" style={{ color: '#E2E8F0' }}>
                {msg.content}
              </p>
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-3" style={{ borderTop: '1px solid #182030' }}>
                  <span className="typo-label">Sources</span>
                  {msg.sources.map((src, j) => (
                    <div
                      key={j}
                      className="mt-2 rounded p-2.5"
                      style={{ background: '#080C14', border: '1px solid #182030' }}
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="w-3 h-3" style={{ color: '#64748B' }} />
                        <span className="text-[1.1rem] font-semibold" style={{ color: '#66BBFF' }}>{src.title}</span>
                        <span className="text-[1rem] font-mono ml-auto" style={{ color: '#283848' }}>
                          relevance: {(src.relevance * 100).toFixed(0)}%
                        </span>
                      </div>
                      <p className="text-[1.1rem] mt-1 italic" style={{ color: '#64748B' }}>{src.chunk}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {msg.role === 'user' && (
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(27, 79, 114, 0.1)', border: '1px solid rgba(46, 134, 193, 0.2)' }}
              >
                <User className="w-4 h-4" style={{ color: '#3399FF' }} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input */}
      <div
        className="rounded-lg p-3 flex gap-2"
        style={{ background: '#0F1520', border: '1px solid #182030' }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a question about competitors, capabilities, or market intelligence..."
          className="flex-1 bg-transparent text-[1rem] focus:outline-none"
          style={{ color: '#E2E8F0' }}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="btn-primary disabled:opacity-30"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
