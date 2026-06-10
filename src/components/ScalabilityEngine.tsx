import React, { useState } from 'react';
import { Activity, Server, Database, TrendingUp, AlertTriangle } from 'lucide-react';
import { CodebaseSchema } from '../utils/mockCodebaseData';

interface ScalabilityEngineProps {
  codebase: CodebaseSchema;
  isChaosActive: boolean;
  onTriggerChaos: () => void;
}

export default function ScalabilityEngine({ codebase, isChaosActive, onTriggerChaos }: ScalabilityEngineProps) {
  const [userCount, setUserCount] = useState<100 | 1000 | 10000 | 100000 | 1000000>(10000);

  // CPU, Memory, DB Load calculations based on userCount and codebase characteristics
  const calculateMetrics = () => {
    if (isChaosActive) {
      return {
        cpu: 98,
        memory: 48,
        dbConnections: 8400,
        avgLatency: 1450
      };
    }

    let multiplier = 1;
    if (userCount === 100) multiplier = 0.2;
    if (userCount === 1000) multiplier = 1.0;
    if (userCount === 10000) multiplier = 4.2;
    if (userCount === 100000) multiplier = 15.5;
    if (userCount === 1000000) multiplier = 68.0;

    // SaaS vs ML vs DeFi baseline shifts
    const isML = codebase.id === 'ai_ecommerce';
    const isDeFi = codebase.id === 'defi_engine';

    let cpu = Math.min(100, Math.round((isML ? 35 : isDeFi ? 15 : 20) * multiplier));
    let memory = Math.min(64, Math.round((isML ? 8 : isDeFi ? 2 : 4) * multiplier)); // GB
    let dbConnections = Math.round((isDeFi ? 1200 : 80) * multiplier);
    let avgLatency = Math.round((isML ? 300 : isDeFi ? 5 : 80) * (1 + (multiplier * 0.15)));

    return { cpu, memory, dbConnections, avgLatency };
  };

  const { cpu, memory, dbConnections, avgLatency } = calculateMetrics();

  // Alert/Warning conditions for high user numbers
  const getBottlenecks = () => {
    const list = [];
    if (isChaosActive) {
      list.push({
        title: "CRITICAL OUTAGE: Chaos Monkey Triggered",
        desc: "A service building has been taken offline. API Gateway is throwing 504 Gateway Timeouts. Health check metrics are failing.",
        type: "chaos"
      });
    }

    if (userCount >= 1000000) {
      list.push(
        { title: "Database Read Lock Contention", desc: "Monolithic postgres connections saturated. DB queues exceeding 800ms.", type: "db" },
        { title: "API Gateway Memory Leak", desc: "High request throughput is exhausting Go buffer allocations.", type: "gateway" },
        { title: "Network Bandwidth Saturated", desc: "Large JSON payloads in event sync are saturating available network bandwidth.", type: "network" }
      );
    } else if (userCount >= 100000) {
      list.push(
        { title: "N+1 Query Slowdowns", desc: "User subscriptions query in billing service is bottlenecking database threads.", type: "db" }
      );
    }
    return list;
  };

  const bottlenecks = getBottlenecks();

  return (
    <div className="space-y-6">
      {/* Simulation Slider Control */}
      <div className="bg-[#0f172a]/45 border border-slate-800 p-6 rounded-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
              <Activity className="h-5 w-5 text-indigo-400 animate-pulse" />
              Real-time Scalability Simulator
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Slide to simulate concurrent user loads and predict architectural bottlenecks.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onTriggerChaos}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${isChaosActive ? 'bg-red-650 hover:bg-red-650 text-white animate-pulse' : 'bg-slate-900 border border-slate-800 text-red-400 hover:bg-red-950/20'}`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {isChaosActive ? "Stop Chaos Monkey" : "Simulate Chaos Monkey"}
            </button>
            <div className="bg-indigo-950/40 border border-indigo-900/40 px-4 py-2 rounded-xl text-center">
              <span className="text-xs text-indigo-400 block font-mono">Simulated Traffic</span>
              <span className="text-xl font-extrabold text-indigo-300 font-mono">
                {userCount.toLocaleString()} Users
              </span>
            </div>
          </div>
        </div>

        {/* Custom Slider */}
        <div className="space-y-2 pt-2">
          <input
            type="range"
            min="0"
            max="4"
            step="1"
            value={userCount === 100 ? 0 : userCount === 1000 ? 1 : userCount === 10000 ? 2 : userCount === 100000 ? 3 : 4}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              const map: Record<number, 100 | 1000 | 10000 | 100000 | 1000000> = {
                0: 100, 1: 1000, 2: 10000, 3: 100000, 4: 1000000
              };
              setUserCount(map[val]);
            }}
            className="w-full accent-indigo-500 h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer border border-slate-800"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono font-bold px-1">
            <span>100</span>
            <span>1,000</span>
            <span>10,000</span>
            <span>100,000</span>
            <span>1M Users</span>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* CPU */}
        <div className="bg-[#0f172a]/30 border border-slate-850 p-4 rounded-xl space-y-3">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold">Predicted CPU Load</span>
            <Server className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-100 font-mono">{cpu}%</span>
            <span className="text-[10px] text-slate-500">Utilization</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
            <div 
              style={{ width: `${cpu}%` }} 
              className={`h-full rounded-full transition-all duration-300 ${cpu > 80 ? 'bg-red-500' : cpu > 50 ? 'bg-amber-500' : 'bg-cyan-500'}`} 
            />
          </div>
        </div>

        {/* Memory */}
        <div className="bg-[#0f172a]/30 border border-slate-850 p-4 rounded-xl space-y-3">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold">Memory Allocations</span>
            <Server className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-100 font-mono">{memory} GB</span>
            <span className="text-[10px] text-slate-500">of 64GB cluster</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
            <div 
              style={{ width: `${(memory / 64) * 100}%` }} 
              className="h-full bg-emerald-500 rounded-full transition-all duration-300" 
            />
          </div>
        </div>

        {/* Connections */}
        <div className="bg-[#0f172a]/30 border border-slate-850 p-4 rounded-xl space-y-3">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold">DB Connection Pool</span>
            <Database className="h-4 w-4 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-100 font-mono">{dbConnections}</span>
            <span className="text-[10px] text-slate-500">active threads</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
            <div 
              style={{ width: `${Math.min(100, (dbConnections / 10000) * 100)}%` }} 
              className="h-full bg-purple-500 rounded-full transition-all duration-300" 
            />
          </div>
        </div>

        {/* Latency */}
        <div className="bg-[#0f172a]/30 border border-slate-850 p-4 rounded-xl space-y-3">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold">Avg API Latency</span>
            <TrendingUp className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-100 font-mono">{avgLatency} ms</span>
            <span className="text-[10px] text-slate-500">round trip</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
            <div 
              style={{ width: `${Math.min(100, (avgLatency / 1500) * 100)}%` }} 
              className={`h-full rounded-full transition-all duration-300 ${avgLatency > 800 ? 'bg-red-500' : avgLatency > 200 ? 'bg-amber-500' : 'bg-indigo-500'}`} 
            />
          </div>
        </div>
      </div>

      {/* Bottlenecks vs Roadmaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Warning Alerts / Bottlenecks */}
        <div className="bg-[#0f172a]/20 border border-slate-850 p-6 rounded-2xl space-y-4">
          <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Predicted Bottlenecks ({bottlenecks.length})
          </h4>
          
          {bottlenecks.length > 0 ? (
            <div className="space-y-3">
              {bottlenecks.map((b, i) => (
                <div key={i} className="bg-amber-950/20 border border-amber-900/35 rounded-xl p-3.5 space-y-1">
                  <div className="text-xs font-bold text-amber-300">{b.title}</div>
                  <div className="text-[10px] text-slate-400 leading-relaxed">{b.desc}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-slate-800 rounded-xl p-8 text-center text-xs text-slate-500">
              No bottlenecks detected at this user load. Architecture is highly stable.
            </div>
          )}
        </div>

        {/* Scaling Roadmap */}
        <div className="bg-[#0f172a]/20 border border-slate-850 p-6 rounded-2xl space-y-4">
          <h4 className="text-sm font-bold text-slate-200">AI Scaling Recommendations</h4>
          
          <div className="space-y-4 relative pl-4 border-l border-slate-800">
            {/* Step 1 */}
            <div className="relative space-y-1">
              <span className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-indigo-500 ring-4 ring-[#0f172a]" />
              <div className="text-xs font-bold text-slate-200">Phase 1: Horizontal DB Scale (Read Replicas)</div>
              <p className="text-[10px] text-slate-400">Implement PgPool-II with 3 Read Replicas. Route all GET requests to replicas to reduce primary master locks.</p>
            </div>
            
            {/* Step 2 */}
            <div className="relative space-y-1">
              <span className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-indigo-500 ring-4 ring-[#0f172a]" />
              <div className="text-xs font-bold text-slate-200">Phase 2: Redis Invalidation Protocol</div>
              <p className="text-[10px] text-slate-400">Establish Redis Cache-Aside pattern on user profiles. Prevents direct user profile DB lookups under 100K loads.</p>
            </div>

            {/* Step 3 */}
            {userCount >= 100000 && (
              <div className="relative space-y-1 animate-fade-in">
                <span className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-cyan-400 ring-4 ring-[#0f172a]" />
                <div className="text-xs font-bold text-cyan-300">Phase 3: Event-Driven billing queues</div>
                <p className="text-[10px] text-slate-400">Migrate stripe webhook routes to background queues (RabbitMQ/Celery workers) to release API connection sockets instantly.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
