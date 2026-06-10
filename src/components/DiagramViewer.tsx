import React, { useState, useRef, useMemo } from 'react';
import { ZoomIn, ZoomOut, Maximize, Search } from 'lucide-react';
import { CodebaseSchema, FileNode } from '../utils/mockCodebaseData';

interface DiagramViewerProps {
  codebase: CodebaseSchema;
}

type DiagramType = 'hld' | 'component' | 'sequence' | 'er';

export default function DiagramViewer({ codebase }: DiagramViewerProps) {
  const [activeTab, setActiveTab] = useState<DiagramType>('hld');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Mouse drag handler for panning
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetZoomPan = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleZoom = (factor: number) => {
    setZoom(prev => Math.min(3, Math.max(0.5, prev + factor)));
  };

  // 1. Compute dynamic HLD variables
  const hldData = useMemo(() => {
    // Select top 4 files (services/controllers)
    const services = codebase.files
      .filter(f => f.type === 'service' || f.type === 'controller' || f.type === 'route')
      .slice(0, 4);

    // Fallback if not enough files
    while (services.length < 4 && services.length < codebase.files.length) {
      const nextFile = codebase.files.find(f => !services.includes(f));
      if (nextFile) services.push(nextFile);
      else break;
    }

    return {
      services,
      dbTablesName: codebase.tables.map(t => t.name).join(', ')
    };
  }, [codebase]);

  // 2. Compute dynamic Component Dependency variables
  const componentData = useMemo(() => {
    // Select top 5 complex files to display
    const topFiles = [...codebase.files]
      .sort((a, b) => b.loc - a.loc)
      .slice(0, 5);

    // Static layout coordinates for the 5 components
    const coords = [
      { x: 80, y: 100 },   // Component 1 (Gateway/Ingress)
      { x: 360, y: 100 },  // Component 2 (Core logic)
      { x: 640, y: 100 },  // Component 3 (Helper logic)
      { x: 220, y: 280 },  // Component 4 (Database Access)
      { x: 500, y: 280 }   // Component 5 (Messaging/Broker)
    ];

    const nodes = topFiles.map((file, idx) => ({
      file,
      x: coords[idx]?.x || 100,
      y: coords[idx]?.y || 100,
      label: file.type.toUpperCase()
    }));

    // Find dependency connections between the selected nodes
    const links: Array<{ fromIdx: number; toIdx: number }> = [];
    nodes.forEach((source, fromIdx) => {
      source.file.dependencies.forEach(depName => {
        const toIdx = nodes.findIndex(n => n.file.name === depName);
        if (toIdx !== -1 && fromIdx !== toIdx) {
          links.push({ fromIdx, toIdx });
        }
      });
    });

    return { nodes, links };
  }, [codebase]);

  // 3. Compute dynamic Sequence Flow
  const sequenceData = useMemo(() => {
    const api = codebase.apis[0] || {
      method: 'GET',
      path: '/api/v1/health',
      handler: 'gateway.health',
      avgLatency: 15
    };

    // Parse service name from handler
    const handlerParts = api.handler.split('.');
    const serviceName = handlerParts[0] || 'service';

    return {
      api,
      serviceName
    };
  }, [codebase]);

  // 4. Database ERD Layout
  const erdData = useMemo(() => {
    const tables = codebase.tables.slice(0, 3); // Max 3 tables for clean layout
    
    const tableNodes = tables.map((table, idx) => {
      const x = 70 + idx * 270;
      const y = 100;
      return { table, x, y };
    });

    // Detect foreign keys dynamically (e.g. session table having user_id -> user table)
    const links: Array<{ fromIdx: number; toIdx: number }> = [];
    tableNodes.forEach((node, idx) => {
      node.table.columns.forEach(col => {
        if (col.name.endsWith('_id')) {
          const targetTableName = col.name.replace('_id', '') + 's'; // simple pluralization e.g. user -> users
          const targetIdx = tableNodes.findIndex(t => t.table.name === targetTableName || t.table.name.startsWith(col.name.replace('_id', '')));
          if (targetIdx !== -1 && idx !== targetIdx) {
            links.push({ fromIdx: targetIdx, toIdx: idx });
          }
        }
      });
    });

    return { tableNodes, links };
  }, [codebase]);

  // Render SVG based on selected diagram type
  const renderDiagram = () => {
    const lowerSearch = searchQuery.toLowerCase();

    switch (activeTab) {
      case 'hld':
        return (
          <svg width="900" height="500" className="select-none font-sans">
            <defs>
              <linearGradient id="purpleG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <linearGradient id="indigoG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#4f46e5" />
              </linearGradient>
              <linearGradient id="cyanG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#0891b2" />
              </linearGradient>
            </defs>

            {/* Title */}
            <text x="450" y="30" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" letterSpacing="2">
              HIGH-LEVEL ARCHITECTURE: {codebase.name.toUpperCase()}
            </text>

            {/* Clients */}
            <g transform="translate(60, 220)">
              <rect width="100" height="60" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
              <text x="50" y="35" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">Client / App</text>
              <circle cx="50" cy="15" r="4" fill="#06b6d4" />
            </g>

            {/* Load Balancer / Gateway */}
            <g transform="translate(220, 220)">
              <rect width="100" height="60" rx="8" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
              <text x="50" y="30" textAnchor="middle" fill="#a5b4fc" fontSize="10" fontWeight="bold">API GATEWAY</text>
              <text x="50" y="45" textAnchor="middle" fill="#6366f1" fontSize="9" fontFamily="mono">Reverse Proxy</text>
            </g>

            {/* Microservices Container box */}
            <rect x="380" y="80" width="330" height="340" rx="16" fill="#0f172a" stroke="#1e293b" strokeWidth="2" strokeDasharray="5,5" />
            <text x="545" y="105" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="bold">ACTIVE SERVICE CLUSTER</text>

            {/* Dynamic Services Mapping */}
            {hldData.services.map((svc, idx) => {
              const x = idx % 2 === 0 ? 410 : 560;
              const y = idx < 2 ? 140 : 250;
              const isMatch = !searchQuery || svc.name.toLowerCase().includes(lowerSearch);

              return (
                <g key={svc.name} transform={`translate(${x}, ${y})`} className={isMatch ? 'opacity-100' : 'opacity-20'}>
                  <rect width="120" height="60" rx="8" fill="url(#cyanG)" opacity="0.9" />
                  <text x="60" y="28" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">{svc.name}</text>
                  <text x="60" y="44" textAnchor="middle" fill="#e0f2fe" fontSize="9" fontFamily="mono">{svc.language.toUpperCase()} | {svc.loc} LOC</text>
                </g>
              );
            })}

            {/* Database PostgreSQL */}
            <g transform="translate(485, 360)">
              <rect width="130" height="50" rx="8" fill="#1e293b" stroke="#a855f7" strokeWidth="1.5" />
              <text x="65" y="25" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">Database (PBR)</text>
              <text x="65" y="40" textAnchor="middle" fill="#c084fc" fontSize="8" fontFamily="mono" textLength="110">{hldData.dbTablesName || 'Tables'}</text>
            </g>

            {/* Connections lines */}
            {/* Client -> Gateway */}
            <path d="M 160 250 L 220 250" fill="none" stroke="#475569" strokeWidth="2" />

            {/* Gateway -> Dynamic Services (Dynamic Curve routing) */}
            {hldData.services.map((svc, idx) => {
              const targetX = idx % 2 === 0 ? 410 : 560;
              const targetY = (idx < 2 ? 140 : 250) + 30; // Vertical center of the service box

              // Render smooth cubic curves connecting Gateway (320, 250) to the Service left edge
              return (
                <path
                  key={svc.name}
                  d={`M 320 250 C 370 250, 360 ${targetY}, ${targetX} ${targetY}`}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="2"
                  opacity={!searchQuery || svc.name.toLowerCase().includes(lowerSearch) ? 1 : 0.2}
                />
              );
            })}

            {/* Services -> Database (Dynamic curve routing to top of DB box) */}
            {hldData.services.map((svc, idx) => {
              const srcX = idx % 2 === 0 ? 410 + 60 : 560 + 60;
              const srcY = (idx < 2 ? 140 : 250) + 60; // bottom center of service box

              return (
                <path
                  key={svc.name + '-db'}
                  d={`M ${srcX} ${srcY} C ${srcX} 340, 550 340, 550 360`}
                  fill="none"
                  stroke="#0891b2"
                  strokeWidth="1.5"
                  strokeDasharray="3,3"
                  opacity={!searchQuery || svc.name.toLowerCase().includes(lowerSearch) ? 0.75 : 0.15}
                />
              );
            })}
          </svg>
        );

      case 'component':
        return (
          <svg width="900" height="500" className="select-none font-sans">
            <text x="450" y="30" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" letterSpacing="2">
              CODEBASE COMPONENT DEPENDENCIES
            </text>

            {/* Dynamic Link Paths */}
            {componentData.links.map((link, idx) => {
              const from = componentData.nodes[link.fromIdx];
              const to = componentData.nodes[link.toIdx];
              if (!from || !to) return null;

              const isMatch = (!searchQuery || from.file.name.toLowerCase().includes(lowerSearch)) &&
                              (!searchQuery || to.file.name.toLowerCase().includes(lowerSearch));

              // Clean orthogonal edge-to-edge connection points to prevent lines cutting through boxes
              let startX = from.x + 90;
              let startY = from.y + 40;
              let endX = to.x + 90;
              let endY = to.y + 40;

              if (to.x > from.x + 180) {
                // Connecting right edge to left edge
                startX = from.x + 180;
                startY = from.y + 40;
                endX = to.x;
                endY = to.y + 40;
              } else if (from.x > to.x + 180) {
                // Connecting left edge to right edge
                startX = from.x;
                startY = from.y + 40;
                endX = to.x + 180;
                endY = to.y + 40;
              } else if (to.y > from.y + 80) {
                // Connecting bottom edge to top edge
                startX = from.x + 90;
                startY = from.y + 80;
                endX = to.x + 90;
                endY = to.y;
              } else if (from.y > to.y + 80) {
                // Connecting top edge to bottom edge
                startX = from.x + 90;
                startY = from.y;
                endX = to.x + 90;
                endY = to.y + 80;
              }

              const controlX1 = startX + (endX - startX) * 0.5;
              const controlY1 = startY;
              const controlX2 = startX + (endX - startX) * 0.5;
              const controlY2 = endY;

              return (
                <path
                  key={idx}
                  d={`M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`}
                  fill="none"
                  stroke={isMatch ? '#3b82f6' : '#1e293b'}
                  strokeWidth={isMatch ? 2 : 1}
                  strokeDasharray={idx % 2 === 0 ? 'none' : '4,4'}
                />
              );
            })}

            {/* Dynamic Component Node rects */}
            {componentData.nodes.map((node) => {
              const isMatch = !searchQuery || node.file.name.toLowerCase().includes(lowerSearch);

              return (
                <g key={node.file.name} transform={`translate(${node.x}, ${node.y})`} className={isMatch ? 'opacity-100' : 'opacity-20'}>
                  <rect width="180" height="80" rx="6" fill="#0f172a" stroke={node.file.complexity === 'high' ? '#f43f5e' : '#06b6d4'} strokeWidth="2" />
                  <text x="15" y="25" fill="#06b6d4" fontSize="9" fontWeight="bold">{node.label}</text>
                  <text x="15" y="46" fill="#f8fafc" fontSize="12" fontWeight="600">{node.file.name}</text>
                  <text x="15" y="65" fill="#475569" fontSize="9">{node.file.language.toUpperCase()} | complexity: {node.file.complexity}</text>
                </g>
              );
            })}
          </svg>
        );

      case 'sequence':
        return (
          <svg width="900" height="500" className="select-none font-sans">
            <text x="450" y="30" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" letterSpacing="2">
              API FLOW: {sequenceData.api.method} {sequenceData.api.path}
            </text>

            {/* Lifelines */}
            <g transform="translate(100, 60)">
              <line x1="50" y1="40" x2="50" y2="400" stroke="#334155" strokeWidth="2" strokeDasharray="4,4" />
              <rect width="100" height="40" rx="4" fill="#1e293b" stroke="#475569" />
              <text x="50" y="25" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">Browser Client</text>
            </g>

            <g transform="translate(320, 60)">
              <line x1="50" y1="40" x2="50" y2="400" stroke="#334155" strokeWidth="2" strokeDasharray="4,4" />
              <rect width="100" height="40" rx="4" fill="#1e293b" stroke="#4f46e5" />
              <text x="50" y="25" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">API Gateway</text>
            </g>

            <g transform="translate(540, 60)">
              <line x1="50" y1="40" x2="50" y2="400" stroke="#334155" strokeWidth="2" strokeDasharray="4,4" />
              <rect width="100" height="40" rx="4" fill="#1e293b" stroke="#0891b2" />
              <text x="50" y="25" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">{sequenceData.serviceName}</text>
            </g>

            <g transform="translate(760, 60)">
              <line x1="50" y1="40" x2="50" y2="400" stroke="#334155" strokeWidth="2" strokeDasharray="4,4" />
              <rect width="100" height="40" rx="4" fill="#1e293b" stroke="#a855f7" />
              <text x="50" y="25" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">Database Layer</text>
            </g>

            {/* Sequence Steps */}
            {/* Step 1: Client -> Gateway */}
            <path d="M 150 140 L 370 140" fill="none" stroke="#6366f1" strokeWidth="2" />
            <text x="260" y="132" textAnchor="middle" fill="#a5b4fc" fontSize="10">1. {sequenceData.api.method} {sequenceData.api.path}</text>

            {/* Step 2: Gateway -> Service */}
            <path d="M 370 190 L 590 190" fill="none" stroke="#6366f1" strokeWidth="2" />
            <text x="480" y="182" textAnchor="middle" fill="#a5b4fc" fontSize="10">2. Delegate to {sequenceData.api.handler}</text>

            {/* Step 3: Service -> Database */}
            <path d="M 590 245 L 810 245" fill="none" stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="3,3" />
            <text x="700" y="237" textAnchor="middle" fill="#c084fc" fontSize="10">3. Query SQL Transaction tables</text>

            {/* Step 4: Database -> Service */}
            <path d="M 810 295 L 590 295" fill="none" stroke="#10b981" strokeWidth="1.5" />
            <text x="700" y="287" textAnchor="middle" fill="#a7f3d0" fontSize="10">4. Return payload</text>

            {/* Step 5: Service -> Client */}
            <path d="M 590 355 L 150 355" fill="none" stroke="#059669" strokeWidth="2" />
            <text x="370" y="347" textAnchor="middle" fill="#6ee7b7" fontSize="10">5. HTTP 200 OK Response (avg: {sequenceData.api.avgLatency}ms)</text>
          </svg>
        );

      case 'er':
        return (
          <svg width="900" height="500" className="select-none font-sans">
            <text x="450" y="30" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" letterSpacing="2">
              DATABASE RELATIONSHIP DIAGRAM (ERD)
            </text>

            {/* Connecting lines for foreign keys */}
            {erdData.links.map((link, idx) => {
              const from = erdData.tableNodes[link.fromIdx];
              const to = erdData.tableNodes[link.toIdx];
              if (!from || !to) return null;

              const startX = from.x + 200;
              const startY = from.y + 70;
              const endX = to.x;
              const endY = to.y + 70;

              return (
                <g key={idx}>
                  <path d={`M ${startX} ${startY} L ${endX} ${endY}`} fill="none" stroke="#4f46e5" strokeWidth="2" />
                  <text x={startX + 15} y={startY - 6} fill="#818cf8" fontSize="11" fontWeight="bold">1</text>
                  <text x={endX - 25} y={endY - 6} fill="#818cf8" fontSize="11" fontWeight="bold">0..*</text>
                </g>
              );
            })}

            {/* Dynamic Table Nodes */}
            {erdData.tableNodes.map((node) => {
              const isMatch = !searchQuery || node.table.name.toLowerCase().includes(lowerSearch);

              return (
                <g key={node.table.name} transform={`translate(${node.x}, ${node.y})`} className={isMatch ? 'opacity-100' : 'opacity-20'}>
                  <rect width="200" height="170" rx="6" fill="#0b0f19" stroke={node.table.missingIndex ? '#f43f5e' : '#334155'} strokeWidth="1.5" />
                  <rect width="200" height="30" rx="6" fill="#1e293b" />
                  <text x="100" y="20" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
                    Table: {node.table.name}
                  </text>

                  {/* Render Table Columns */}
                  {node.table.columns.map((col, idx) => {
                    const isKey = col.isKey;
                    const isFK = col.name.endsWith('_id') && !isKey;
                    let color = '#94a3b8';
                    let marker = '';
                    if (isKey) {
                      color = '#38bdf8';
                      marker = '[PK] ';
                    } else if (isFK) {
                      color = '#c084fc';
                      marker = '[FK] ';
                    }

                    return (
                      <text key={col.name} x="15" y={55 + idx * 22} fill={color} fontSize="11" fontFamily="mono">
                        {marker}{col.name} ({col.type})
                      </text>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        );
    }
  };

  return (
    <div className="w-full h-full bg-[#070a13] border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col shadow-xl">
      {/* Tab controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md">
        <div className="flex bg-[#05070f] p-1 rounded-xl border border-slate-850">
          <button
            onClick={() => { setActiveTab('hld'); resetZoomPan(); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'hld' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            System Design (HLD)
          </button>
          <button
            onClick={() => { setActiveTab('component'); resetZoomPan(); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'component' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Components
          </button>
          <button
            onClick={() => { setActiveTab('sequence'); resetZoomPan(); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'sequence' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Sequence Flow
          </button>
          <button
            onClick={() => { setActiveTab('er'); resetZoomPan(); }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'er' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Database ERD
          </button>
        </div>

        {/* Zoom, pan & search controls */}
        <div className="flex items-center gap-3">
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search components..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#05070f] border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-xs text-slate-300 rounded-lg pl-9 pr-4 py-2 w-48 outline-none transition-all placeholder:text-slate-600"
            />
          </div>

          <div className="flex items-center bg-[#05070f] rounded-lg border border-slate-850 p-1">
            <button onClick={() => handleZoom(0.1)} className="p-1.5 hover:bg-slate-900 rounded text-slate-400 hover:text-slate-200" title="Zoom In">
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => handleZoom(-0.1)} className="p-1.5 hover:bg-slate-900 rounded text-slate-400 hover:text-slate-200" title="Zoom Out">
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button onClick={resetZoomPan} className="p-1.5 hover:bg-slate-900 rounded text-slate-400 hover:text-slate-200" title="Reset view">
              <Maximize className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* SVG Canvas Board with Drag and Scroll capabilities */}
      <div 
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="flex-grow min-h-[400px] overflow-hidden relative cursor-grab active:cursor-grabbing bg-[radial-gradient(#0f172a_1px,transparent_1px)] [background-size:16px_16px] flex items-center justify-center"
      >
        <div 
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
            transformOrigin: 'center center'
          }}
        >
          {renderDiagram()}
        </div>

        {/* Legend Indicator */}
        <div className="absolute bottom-4 right-4 bg-slate-950/80 border border-slate-850 px-3 py-1.5 rounded-lg text-[10px] text-slate-400 flex items-center gap-4 z-10 font-mono">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded bg-cyan-400"></span> Service / File
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded bg-indigo-500"></span> Routing / Traffic
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded bg-purple-500"></span> Event Queue
          </div>
        </div>
      </div>
    </div>
  );
}
