import React, { useState } from 'react';
import { Shield, ShieldAlert, CheckCircle, AlertOctagon, HelpCircle, Code } from 'lucide-react';
import { CodebaseSchema, SecurityVulnerability } from '../utils/mockCodebaseData';

interface SecurityAuditorProps {
  codebase: CodebaseSchema;
}

export default function SecurityAuditor({ codebase }: SecurityAuditorProps) {
  const [selectedVuln, setSelectedVuln] = useState<SecurityVulnerability | null>(
    codebase.vulnerabilities.length > 0 ? codebase.vulnerabilities[0] : null
  );

  // Calculate dynamic security score based on number and severity of vulnerabilities
  const calculateRiskScore = () => {
    if (codebase.vulnerabilities.length === 0) return 100;
    
    let penalty = 0;
    codebase.vulnerabilities.forEach(v => {
      if (v.severity === 'critical') penalty += 35;
      if (v.severity === 'high') penalty += 20;
      if (v.severity === 'medium') penalty += 10;
      if (v.severity === 'low') penalty += 5;
    });

    return Math.max(10, 100 - penalty);
  };

  const score = calculateRiskScore();

  const getScoreColor = (s: number) => {
    if (s > 80) return 'text-emerald-400 border-emerald-500/20 bg-emerald-950/20';
    if (s > 50) return 'text-amber-400 border-amber-500/20 bg-amber-950/20';
    return 'text-red-400 border-red-500/20 bg-red-950/20';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Columns - Risk Score & Vulnerabilities List */}
      <div className="lg:col-span-1 space-y-6">
        {/* Risk Score */}
        <div className={`border p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 ${getScoreColor(score)}`}>
          <Shield className="h-10 w-10" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Security Health Score</h3>
            <span className="text-5xl font-extrabold font-mono block mt-1">{score}/100</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed max-w-[200px]">
            {score === 100 
              ? 'Excellent! No high risk vulnerabilities detected in the repository AST.'
              : `Vulnerabilities detected. Resolve critical risk items to recover safety score.`}
          </p>
        </div>

        {/* Vulnerabilities List */}
        <div className="bg-[#0f172a]/20 border border-slate-850 p-4 rounded-2xl space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-red-400" />
            Vulnerabilities ({codebase.vulnerabilities.length})
          </h4>

          {codebase.vulnerabilities.length > 0 ? (
            <div className="space-y-2">
              {codebase.vulnerabilities.map(v => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVuln(v)}
                  className={`w-full text-left p-3 rounded-xl border transition-all text-xs flex justify-between items-start gap-2 ${selectedVuln?.id === v.id ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-900/40 border-slate-850 hover:bg-slate-900'}`}
                >
                  <div className="space-y-1 truncate">
                    <span className="font-mono text-[9px] text-slate-500 block">{v.id}</span>
                    <div className="font-bold text-slate-200 truncate">{v.type}</div>
                    <div className="text-[10px] text-slate-400 truncate font-mono">{v.file}</div>
                  </div>
                  <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full ${v.severity === 'critical' ? 'bg-red-950 text-red-400 border border-red-900/30' : v.severity === 'high' ? 'bg-amber-950 text-amber-400 border border-amber-900/30' : 'bg-slate-800 text-slate-300'}`}>
                    {v.severity}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-slate-800 rounded-xl p-8 text-center text-xs text-slate-500">
              Clean repository. No vulnerabilities found.
            </div>
          )}
        </div>
      </div>

      {/* Right Column - Vulnerability Detail Panel */}
      <div className="lg:col-span-2">
        {selectedVuln ? (
          <div className="bg-[#0f172a]/20 border border-slate-850 rounded-2xl p-6 space-y-6 h-full flex flex-col">
            <div className="flex flex-wrap justify-between items-start gap-4">
              <div>
                <span className="text-xs font-mono text-indigo-400">{selectedVuln.id}</span>
                <h3 className="text-lg font-bold text-slate-200 mt-1">{selectedVuln.type}</h3>
              </div>
              <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${selectedVuln.severity === 'critical' ? 'bg-red-950 text-red-400 border border-red-900/30' : 'bg-amber-950 text-amber-400 border border-amber-900/30'}`}>
                {selectedVuln.severity} SEVERITY
              </span>
            </div>

            {/* Affected File Location */}
            <div className="bg-[#05070f] border border-slate-850 p-3 rounded-xl flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">{selectedVuln.file} : L{selectedVuln.line}</span>
              <span className="text-[10px] text-slate-600">AST Nodes: CallExpression</span>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Vulnerability Details</h4>
              <p className="text-sm text-slate-300 leading-relaxed bg-[#05070f]/50 p-4 rounded-xl border border-slate-900">
                {selectedVuln.description}
              </p>
            </div>

            {/* Remediation Guide */}
            <div className="space-y-3 flex-grow">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 text-emerald-400" />
                Remediation Solution
              </h4>
              <div className="bg-[#05070f] border border-emerald-950/40 p-4 rounded-xl space-y-2">
                <p className="text-xs text-emerald-200/90 leading-relaxed font-semibold">
                  {selectedVuln.remediation}
                </p>
                <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                  <span>Recommendation verified by ArchitectAI Core</span>
                  <span>Autofix available via Refactor Agent</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full border border-dashed border-slate-800 rounded-2xl flex items-center justify-center text-xs text-slate-500 p-12">
            Select a vulnerability from the left list to audit details.
          </div>
        )}
      </div>
    </div>
  );
}
