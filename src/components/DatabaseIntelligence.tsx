import React, { useState } from 'react';
import { Database, Search, ChevronRight, AlertCircle, Sparkles, Check } from 'lucide-react';
import { CodebaseSchema, DbTable } from '../utils/mockCodebaseData';

interface DatabaseIntelligenceProps {
  codebase: CodebaseSchema;
}

export default function DatabaseIntelligence({ codebase }: DatabaseIntelligenceProps) {
  const [selectedTable, setSelectedTable] = useState<DbTable | null>(
    codebase.tables.length > 0 ? codebase.tables[0] : null
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - Tables List */}
      <div className="lg:col-span-1 space-y-4">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 px-1">
          <Database className="h-4 w-4 text-purple-400" />
          Tables list ({codebase.tables.length})
        </h4>

        <div className="space-y-2">
          {codebase.tables.map(table => (
            <button
              key={table.name}
              onClick={() => setSelectedTable(table)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex items-center justify-between gap-3 ${selectedTable?.name === table.name ? 'bg-purple-500/10 border-purple-500/35' : 'bg-slate-900/40 border-slate-850 hover:bg-slate-900'}`}
            >
              <div className="space-y-1">
                <div className="font-bold text-slate-200">{table.name}</div>
                <div className="text-[10px] text-slate-500 font-mono">
                  {table.rows.toLocaleString()} rows | {table.columns.length} columns
                </div>
              </div>
              <div className="flex items-center gap-2">
                {table.missingIndex && (
                  <span className="text-[8px] bg-amber-950 text-amber-400 border border-amber-900/30 px-2 py-0.5 rounded-full font-bold">
                    MISSING INDEX
                  </span>
                )}
                <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Column - Table details & performance intelligence */}
      <div className="lg:col-span-2 space-y-6">
        {selectedTable ? (
          <div className="space-y-6">
            {/* Table Header and Schema details */}
            <div className="bg-[#0f172a]/20 border border-slate-850 p-6 rounded-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-200">Table: {selectedTable.name}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">Rows Count: {selectedTable.rows.toLocaleString()}</p>
                </div>
                <div className="bg-slate-900 px-3 py-1 rounded border border-slate-800 text-[10px] text-slate-400 font-mono">
                  Engine: InnoDB/PostgreSQL
                </div>
              </div>

              {/* Columns Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500">
                      <th className="py-2 px-3">Column</th>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3">Key Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedTable.columns.map((col, idx) => (
                      <tr key={idx} className="border-b border-slate-900/50 hover:bg-slate-900/20">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-300">{col.name}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px]">{col.type}</td>
                        <td className="py-2.5 px-3">
                          {col.isKey ? (
                            <span className="text-[9px] bg-blue-950 text-blue-400 border border-blue-900/40 px-2 py-0.5 rounded font-bold uppercase font-mono">PRIMARY KEY</span>
                          ) : col.name.endsWith('_id') ? (
                            <span className="text-[9px] bg-purple-950 text-purple-400 border border-purple-900/40 px-2 py-0.5 rounded font-bold uppercase font-mono">FOREIGN KEY</span>
                          ) : (
                            <span className="text-slate-600 text-[11px]">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Indexes & Performance warnings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Existing Indexes list */}
              <div className="bg-[#0f172a]/20 border border-slate-850 p-5 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Configured Indexes ({selectedTable.indexes.length})</h4>
                <div className="space-y-1.5">
                  {selectedTable.indexes.map((idx, i) => (
                    <div key={i} className="flex items-center gap-2 bg-[#05070f] border border-slate-900 p-2.5 rounded-lg text-xs font-mono text-slate-300">
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      {idx}
                    </div>
                  ))}
                </div>
              </div>

              {/* Database Performance warning */}
              <div className="bg-[#0f172a]/20 border border-slate-850 p-5 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  Query Optimization Suggestions
                </h4>

                {selectedTable.missingIndex ? (
                  <div className="space-y-3">
                    <div className="bg-amber-950/20 border border-amber-900/35 rounded-xl p-3.5 text-xs text-amber-200">
                      <span className="font-bold block mb-1">Missing index detected!</span>
                      High-frequency query filters search by key user columns. Primary queries scan tables linearly.
                    </div>
                    <div className="bg-[#05070f] border border-slate-850 p-3 rounded-lg text-[10px] text-slate-500 font-mono">
                      CREATE INDEX idx_{selectedTable.name}_user ON {selectedTable.name} (user_id);
                    </div>
                  </div>
                ) : (
                  <div className="border border-dashed border-slate-800 rounded-xl p-6 text-center text-xs text-slate-500 h-28 flex flex-col justify-center">
                    All tables optimized. No missing indexes detected.
                  </div>
                )}
              </div>
            </div>

            {/* N+1 Query Warning */}
            {selectedTable.nPlusOneQuery && (
              <div className="bg-red-950/20 border border-red-900/30 p-5 rounded-2xl space-y-2 animate-pulse-slow">
                <div className="text-xs font-bold text-red-300 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-red-400" />
                  Performance Alert: N+1 Query Loop Detected!
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed font-mono bg-[#05070f] p-3.5 rounded-xl border border-slate-900/80">
                  {selectedTable.nPlusOneQuery}
                </p>
                <div className="text-[10px] text-slate-500">
                  Fix: Eager load relations using Prisma `.include()` or custom SQL JOIN statements to run single consolidated query.
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full border border-dashed border-slate-800 rounded-2xl flex items-center justify-center text-xs text-slate-500 p-12">
            Select a table database schema from the left to view database intelligence details.
          </div>
        )}
      </div>
    </div>
  );
}
