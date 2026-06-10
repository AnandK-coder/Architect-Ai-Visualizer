import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, User, Brain, AlertTriangle, ArrowRight, ShieldCheck, Terminal } from 'lucide-react';
import { CodebaseSchema } from '../utils/mockCodebaseData';

interface AIArchitectChatProps {
  codebase: CodebaseSchema;
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  isDiagram?: boolean;
}

export default function AIArchitectChat({ codebase }: AIArchitectChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: `Hello! I am **ArchitectAI X**, the digital twin representation of your codebase. 🧬\n\nI have indexed all code structures, classes, database tables, and API integrations in this project.\n\nAsk me any architecture question, or choose from one of the quick suggestions below:`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on message list change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const PRESET_QUERIES = [
    { label: "Explain authentication flow", query: "Explain authentication flow" },
    { label: "How does payment work?", query: "How does payment work?" },
    { label: "Predict Impact: Change profile API", query: "What will break if I change userController.updateProfile?" },
    { label: "Netflix Scale Copilot", query: "How would Netflix scale this SaaS platform architecture?" },
  ];

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Simulate AI response based on query
    setTimeout(() => {
      let aiText = '';
      const query = text.toLowerCase();

      if (query.includes('auth')) {
        aiText = `### Authentication Flow Analysis (authService.ts)

In your repository, authentication is implemented as a token-based JWT protocol:

\`\`\`
[Browser Client]
       │  (POST /api/v1/auth/login)
       ▼
[gateway.go] (Checks TLS & routes packet)
       │
       ▼
[authRoutes.ts] ──► [authController.ts] ──► [authService.ts]
                                                │
       ┌────────────────────────────────────────┴────────────────────────────────────────┐
       ▼                                                                                 ▼
[Redis Cache]                                                                     [PostgreSQL DB]
(Checks if token cached in memory)                                                (Validates hash fallback)
\`\`\`

#### Key Findings:
1. **JWT Issuance**: Done inside \`authService.ts\` with a default expiry of 24h.
2. **Issues**: Found **MD5 hashing** at line 45 (see Security Auditor). Update to Argon2id immediately.`;
      } 
      else if (query.includes('payment') || query.includes('billing')) {
        aiText = `### Billing & Stripe Integration Flow

Your codebase processes transactions asynchronously using Stripe Webhooks:

1. **Checkout Session Initiated**:
   - The user triggers \`billingService.createCheckout\`.
   - Generates a Stripe Checkout URL and redirects user.
2. **Webhook Event Received**:
   - Stripe calls \`/api/v1/billing/webhook\`.
   - Dispatched to \`billingService.ts\` to process payload.
3. **Database Update & Event Broadcast**:
   - DB registers transaction record in the \`transactions\` table.
   - Triggers event on \`eventBus.ts\` (\`user.subscription.activated\`) to notify user service to update user profile claims.

#### Architecture Bottlenecks:
- DB locks subscriptions on user checkout. Under 1M user load, this blocks thread pool. Suggest offloading billing webhook logs directly to Celery workers.`;
      }
      else if (query.includes('profile') || query.includes('break') || query.includes('impact')) {
        aiText = `### Change Impact Analysis Report

#### Scope: Altering \`userController.updateProfile\` / API \`PUT /api/v1/users/profile\`

Changing this service interface has downstream impacts across **3 modules**:

1. **Downstream API Clients**:
   - Gateway (\`gateway.go\`) expects profile update responses in standard wrapper object. Changing return schema will break API Gateway serialization.
2. **DB Lock Risks**:
   - Writes directly to database \`users\` table. Since \`users\` is highly queried, slow execution here increases lock contention across the database.
3. **Related Test Files**:
   - Requires updating \`user.test.ts\` unit suites.

#### Recommended Actions:
- Run tests: \`npm run test services/user/*\`
- Maintain API signature schema backwards compatibility.`;
      }
      else if (query.includes('netflix') || query.includes('scale')) {
        aiText = `### Netflix-Scale Architecture Recommendations for this SaaS platform

To scale this layout to Netflix size (10M+ concurrent reads), we must redesign the application with the following strategies:

#### 1. API Gateway Edge Services (Zuul/Spring Cloud style)
Replace simple \`gateway.go\` with a distributed Gateway cluster managed under Kubernetes, running custom edge filters for dynamic routing, rate-limiting, and metric logging.

#### 2. Cache-Aside + Write-Through Strategy (Redis/Memcached)
Route all profile and subscription check paths directly to **Redis clusters** in memory.
- Read operations look up Redis first.
- Write operations commit to PostgreSQL and invalidate cache key simultaneously.

#### 3. Database Sharding & Partitioning
PostgreSQL single DB will fail under extreme write metrics. 
- Shard the \`users\` table horizontally by Hash Range on User UUID.
- Maintain separate microservice databases to eliminate database-level tight coupling.`;
      }
      else {
        aiText = `### ArchitectAI X Repository twin analysis

I've scanned your request. Here are related code intelligence paths in your repository:
- **Languages**: TypeScript, Go, Python.
- **Classes**: User, Service API configurations.
- **DB Connector**: \`db.ts\` (Prisma connector).

Would you like me to generate a **Refactoring Plan** for circular dependencies or execute a **Database query index optimization script**?`;
      }

      const aiMsg: Message = {
        sender: 'ai',
        text: aiText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    }, 1000);
  };

  // Convert simple markdown styling in text for displays
  const formatText = (txt: string) => {
    return txt.split('\n').map((line, i) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h3 key={i} className="text-sm font-bold text-slate-200 mt-4 mb-2">{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('#### ')) {
        return <h4 key={i} className="text-xs font-bold text-indigo-400 mt-3 mb-1.5">{line.replace('#### ', '')}</h4>;
      }
      // Bullet list items
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        return <li key={i} className="text-xs text-slate-300 ml-4 list-disc py-0.5 leading-relaxed">{line.replace(/^[\-\*]\s+/, '')}</li>;
      }
      // Numbered list items
      if (/^\d+\.\s+/.test(line.trim())) {
        return <li key={i} className="text-xs text-slate-300 ml-4 list-decimal py-0.5 leading-relaxed">{line.replace(/^\d+\.\s+/, '')}</li>;
      }
      // Simple codeblocks (inside message blocks)
      if (line.startsWith('\`\`\`') && line.length < 5) {
        return null;
      }
      
      // Inline formatting replacements
      let formattedLine = line;
      // Bold syntax
      formattedLine = formattedLine.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Inline code
      formattedLine = formattedLine.replace(/\`(.*?)\`/g, '<code class="bg-slate-900 border border-slate-800 px-1 py-0.5 rounded text-[11px] font-mono text-cyan-400">$1</code>');

      return (
        <p 
          key={i} 
          className="text-xs text-slate-300 leading-relaxed min-h-[12px] py-0.5"
          dangerouslySetInnerHTML={{ __html: formattedLine || '&nbsp;' }}
        />
      );
    });
  };

  return (
    <div className="bg-[#070a13] border border-slate-800/80 rounded-2xl h-[480px] flex flex-col overflow-hidden shadow-2xl">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-800 bg-[#0f172a]/70 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-indigo-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-200">AI Architect Chat</h3>
            <p className="text-[10px] text-slate-500">Connected to Codebase Twin: SaaS Microservices Platform</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-950/40 border border-emerald-900/30 px-2 py-0.5 rounded-full">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="text-[8px] text-emerald-400 font-extrabold uppercase font-mono">Twin Ready</span>
        </div>
      </div>

      {/* Message History */}
      <div className="flex-grow p-4 overflow-y-auto space-y-4">
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            className={`flex items-start gap-3 max-w-[85%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div className={`p-1.5 rounded-lg border ${m.sender === 'user' ? 'bg-indigo-950/40 border-indigo-900/40 text-indigo-400' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
              {m.sender === 'user' ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4 text-indigo-400" />}
            </div>

            {/* Content box */}
            <div className={`p-4 rounded-2xl border text-xs space-y-1.5 ${m.sender === 'user' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-100 rounded-tr-none' : 'bg-slate-900/50 border-slate-850/80 text-slate-200 rounded-tl-none'}`}>
              <span className="text-[9px] text-slate-500 block font-mono">
                {m.sender === 'user' ? 'Developer' : 'ArchitectAI X'} • {m.timestamp}
              </span>
              
              {/* Check if line-by-line render is codeblock structure */}
              {m.text.includes('```\n') ? (
                <div className="space-y-2">
                  {formatText(m.text.split('```\n')[0])}
                  <pre className="bg-[#05070f] border border-slate-900 p-3 rounded-xl overflow-x-auto text-[10px] font-mono text-cyan-300 leading-relaxed shadow-inner">
                    <code>
                      {m.text.split('```\n')[1]?.split('\n```')[0]}
                    </code>
                  </pre>
                  {formatText(m.text.split('\n```')[1] || '')}
                </div>
              ) : (
                formatText(m.text)
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Presets / Suggestions Quick-clicks */}
      <div className="px-4 py-2 border-t border-slate-900 bg-slate-950/30 flex flex-wrap gap-2 overflow-x-auto whitespace-nowrap">
        {PRESET_QUERIES.map((p, i) => (
          <button
            key={i}
            onClick={() => handleSend(p.query)}
            className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-850 rounded-lg px-2.5 py-1 text-[10px] transition-all"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="p-3 border-t border-slate-800 bg-[#0c1222]/80 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about authentication flow, performance load paths..."
          className="flex-grow bg-[#05070f] border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-xs text-slate-200 rounded-xl px-4 py-3 outline-none transition-all placeholder:text-slate-600"
        />
        <button
          type="submit"
          className="bg-indigo-500 hover:bg-indigo-600 text-white p-3 rounded-xl shadow-lg shadow-indigo-500/15 transition-all flex items-center justify-center"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
