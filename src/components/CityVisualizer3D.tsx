import React, { useEffect, useRef, useState, useMemo, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Html, Sparkles, Billboard } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { FileNode, DbTable, CodebaseSchema } from '../utils/mockCodebaseData';
import { Info, Code, ShieldAlert, Cpu, Search, X, Check, Zap, Settings } from 'lucide-react';

interface CityVisualizer3DProps {
  codebase: CodebaseSchema;
  onSelectFile: (file: FileNode | null) => void;
  onUpdateCodebase?: (updated: CodebaseSchema) => void;
  isTourActive: boolean;
  onTourLog?: (log: string) => void;
  isChaosActive: boolean;
  chaosTargetName: string | null;
  traceConnection: { from: string; to: string } | null;
  onTraceComplete?: () => void;
}

// Color palettes for customization
const PALETTES = {
  cyan: {
    name: 'Cyber Neon Cyan',
    main: '#06b6d4',
    glow: '#22d3ee',
    bg: '#083344',
  },
  pink: {
    name: 'Laser Pink',
    main: '#ec4899',
    glow: '#f472b6',
    bg: '#4c0519',
  },
  amber: {
    name: 'Solar Amber',
    main: '#f59e0b',
    glow: '#fbbf24',
    bg: '#451a03',
  },
  emerald: {
    name: 'Matrix Green',
    main: '#10b981',
    glow: '#34d399',
    bg: '#064e3b',
  },
  purple: {
    name: 'Cyber Purple',
    main: '#a855f7',
    glow: '#c084fc',
    bg: '#3b0764',
  }
};

type PaletteKey = keyof typeof PALETTES;

const checkpoints = [
  { cam: new THREE.Vector3(22, 16, 22), look: new THREE.Vector3(0, 0, 0), log: "Gateway proxy scan initialized..." },
  { cam: new THREE.Vector3(12, 8, 12), look: new THREE.Vector3(-2, 2, -2), log: "Scanning UserService AST imports..." },
  { cam: new THREE.Vector3(-12, 10, 12), look: new THREE.Vector3(-8, 1, 8), log: "Checking Postgres connection parameters..." },
  { cam: new THREE.Vector3(15, 14, 15), look: new THREE.Vector3(4, 2, 4), log: "Analyzing billingService code complexity..." }
];

function CameraController({ 
  isTourActive, 
  onTourLog, 
  selectedNodePos 
}: { 
  isTourActive: boolean; 
  onTourLog?: (log: string) => void; 
  selectedNodePos: THREE.Vector3 | null 
}) {
  const { camera } = useThree();
  const currentCheckpointIdx = useRef(0);
  const checkpointTimer = useRef(0);
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const prevTourActive = useRef(false);

  useFrame((state, delta) => {
    if (isTourActive) {
      if (!prevTourActive.current) {
        prevTourActive.current = true;
        currentCheckpointIdx.current = 0;
        checkpointTimer.current = 0;
        if (onTourLog) onTourLog(checkpoints[0].log);
      }

      checkpointTimer.current += delta;
      if (checkpointTimer.current >= 4.0) {
        checkpointTimer.current = 0;
        currentCheckpointIdx.current = (currentCheckpointIdx.current + 1) % checkpoints.length;
        if (onTourLog) {
          onTourLog(checkpoints[currentCheckpointIdx.current].log);
        }
      }

      const curr = checkpoints[currentCheckpointIdx.current];
      camera.position.lerp(curr.cam, 0.035);
      currentLookAt.current.lerp(curr.look, 0.035);
      camera.lookAt(currentLookAt.current);
    } else if (selectedNodePos) {
      const targetCamPos = new THREE.Vector3(selectedNodePos.x + 8, selectedNodePos.y + 6, selectedNodePos.z + 8);
      camera.position.lerp(targetCamPos, 0.05);
      currentLookAt.current.lerp(selectedNodePos, 0.05);
      camera.lookAt(currentLookAt.current);
    } else {
      if (prevTourActive.current) {
        prevTourActive.current = false;
      }
      const radius = 35;
      const angle = state.clock.elapsedTime * 0.03;
      camera.position.x = Math.sin(angle) * radius;
      camera.position.z = Math.cos(angle) * radius;
      camera.position.y = 20;
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
}

interface BuildingProps {
  file: FileNode;
  x: number;
  z: number;
  color: string;
  isChaosTarget: boolean;
  isSelected: boolean;
  onSelect: (file: FileNode) => void;
  onHover: (hovered: any | null) => void;
}

function Building({ file, x, z, color, isChaosTarget, isSelected, onSelect, onHover }: BuildingProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const baseHeight = Math.max(1.5, file.loc / 150);
  const widthSize = file.complexity === 'high' ? 2.5 : file.complexity === 'medium' ? 1.8 : 1.2;
  const [hovered, setHovered] = useState(false);
  const scaleY = useRef(0.05);
  const [animatedHeight, setAnimatedHeight] = useState(baseHeight);

  // Keep height state synchronized, and lerp smoothly if changed by code editor or refactoring
  useEffect(() => {
    if (scaleY.current >= 1.0) {
      setAnimatedHeight(baseHeight);
    }
  }, [baseHeight]);

  useFrame((state) => {
    // Elastic entrance scaling
    if (scaleY.current < 1.0) {
      scaleY.current = Math.min(1.0, scaleY.current + 0.04);
      setAnimatedHeight(scaleY.current * baseHeight);
    } else if (Math.abs(animatedHeight - baseHeight) > 0.02) {
      // Smooth lerp scaling for code size updates
      setAnimatedHeight(prev => THREE.MathUtils.lerp(prev, baseHeight, 0.1));
    }

    if (meshRef.current) {
      meshRef.current.scale.set(1, animatedHeight, 1);
      meshRef.current.position.y = animatedHeight / 2;

      const mat = meshRef.current.material as THREE.MeshPhysicalMaterial;
      if (isChaosTarget) {
        mat.color.set('#ef4444');
        mat.emissive.set('#991b1b');
        mat.emissiveIntensity = 0.5 + Math.sin(state.clock.elapsedTime * 12) * 0.45;
      } else {
        mat.color.set(color);
        mat.emissive.set(color);
        mat.emissiveIntensity = isSelected ? 1.6 : (hovered ? 0.95 : (file.vulnerabilities > 0 ? 0.6 : 0.15));
      }
    }
  });

  return (
    <group position={[x, 0, z]}>
      <mesh
        ref={meshRef}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect(file);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover({
            name: file.name,
            type: 'file',
            details: `Path: ${file.path} | Language: ${file.language.toUpperCase()}`,
            loc: file.loc,
            vulns: file.vulnerabilities
          });
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          setHovered(false);
          onHover(null);
          document.body.style.cursor = 'default';
        }}
      >
        <boxGeometry args={[widthSize, 1, widthSize]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.08}
          metalness={0.8}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
          transmission={0.45}
          thickness={1.5}
          ior={1.52}
          emissive={color}
          emissiveIntensity={file.vulnerabilities > 0 ? 0.6 : 0.15}
        />
      </mesh>

      <Billboard position={[0, animatedHeight + 0.8, 0]}>
        <Text
          fontSize={0.4}
          color="#e2e8f0"
        >
          {file.name}
        </Text>
      </Billboard>

      {file.vulnerabilities > 0 && (
        <mesh 
          rotation={[-Math.PI / 2, 0, 0]} 
          position={[0, animatedHeight + 0.2, 0]}
        >
          <ringGeometry args={[0.8, 1.0, 16]} />
          <meshBasicMaterial color="#ef4444" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

interface DatabaseTowerProps {
  table: DbTable;
  x: number;
  z: number;
  isSelected: boolean;
  onHover: (hovered: any | null) => void;
  onSelect: (table: DbTable) => void;
}

function DatabaseTower({ table, x, z, isSelected, onHover, onSelect }: DatabaseTowerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  return (
    <group 
      position={[x, 0, z]} 
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(table);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHover({
          name: `${table.name}_db`,
          type: 'database',
          details: `Rows: ${table.rows.toLocaleString()} | Indexes: ${table.indexes.length} | Columns: ${table.columns.length}`
        });
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        setHovered(false);
        onHover(null);
        document.body.style.cursor = 'default';
      }}
    >
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[2.0, 2.0, 2.2, 16]} />
        <meshPhysicalMaterial
          color={isSelected ? '#d8b4fe' : '#c084fc'}
          roughness={0.05}
          metalness={0.1}
          transmission={0.88}
          thickness={2.0}
          ior={1.5}
          transparent
          opacity={isSelected ? 0.75 : (hovered ? 0.45 : 0.25)}
          emissive={isSelected ? '#c084fc' : '#000000'}
          emissiveIntensity={isSelected ? 0.6 : 0}
        />
      </mesh>

      {[0, 1, 2].map((i) => (
        <group key={i} position={[0, 0.35 + i * 0.7, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[1.75, 1.75, 0.4, 16]} />
            <meshStandardMaterial
              color="#1e293b"
              metalness={0.9}
              roughness={0.15}
            />
          </mesh>

          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.8, 0.05, 8, 24]} />
            <meshBasicMaterial color={isSelected ? '#c084fc' : (hovered ? '#d8b4fe' : '#a855f7')} />
          </mesh>
        </group>
      ))}

      <Billboard position={[0, 2.8, 0]}>
        <Text
          fontSize={0.4}
          color="#c084fc"
        >
          {`${table.name}_db`}
        </Text>
      </Billboard>
    </group>
  );
}

interface ConnectionProps {
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  traceConnection: { from: string; to: string } | null;
  fromName: string;
  toName: string;
  activeNodeName: string | null;
  colorScheme: PaletteKey;
  onTraceComplete?: () => void;
  onHoverPath?: (info: any | null) => void;
  onClickPath?: () => void;
}

function Connection({ 
  fromPos, 
  toPos, 
  traceConnection, 
  fromName, 
  toName, 
  activeNodeName, 
  colorScheme, 
  onTraceComplete,
  onHoverPath,
  onClickPath
}: ConnectionProps) {
  const isTraced = traceConnection && traceConnection.from === fromName && traceConnection.to === toName;
  
  // Three continuous packets running at offset intervals
  const flowProgress1 = useRef(0.0);
  const flowProgress2 = useRef(0.33);
  const flowProgress3 = useRef(0.66);

  const packetRef1 = useRef<THREE.Mesh>(null);
  const packetRef2 = useRef<THREE.Mesh>(null);
  const packetRef3 = useRef<THREE.Mesh>(null);

  const tracerRef = useRef<THREE.Mesh>(null);
  const traceProgress = useRef(0);

  const [hovered, setHovered] = useState(false);

  const isActive = activeNodeName === fromName || activeNodeName === toName;
  const isAnyNodeActive = !!activeNodeName;

  const curve = useMemo(() => {
    const start = new THREE.Vector3(fromPos.x, fromPos.y + 0.2, fromPos.z);
    const end = new THREE.Vector3(toPos.x, toPos.y + 0.2, toPos.z);
    const maxHeight = Math.max(fromPos.y, toPos.y);
    const control = new THREE.Vector3((start.x + end.x) / 2, maxHeight + 3.0, (start.z + end.z) / 2);
    return new THREE.QuadraticBezierCurve3(start, control, end);
  }, [fromPos, toPos]);

  const midpoint = useMemo(() => {
    return curve.getPointAt(0.5);
  }, [curve]);

  useFrame((state, delta) => {
    // Flow speed of data packets
    const flowSpeed = isActive ? 0.25 : 0.12;
    flowProgress1.current = (flowProgress1.current + delta * flowSpeed) % 1.0;
    flowProgress2.current = (flowProgress2.current + delta * flowSpeed) % 1.0;
    flowProgress3.current = (flowProgress3.current + delta * flowSpeed) % 1.0;

    if (packetRef1.current) {
      packetRef1.current.position.copy(curve.getPointAt(flowProgress1.current));
    }
    if (packetRef2.current) {
      packetRef2.current.position.copy(curve.getPointAt(flowProgress2.current));
    }
    if (packetRef3.current) {
      packetRef3.current.position.copy(curve.getPointAt(flowProgress3.current));
    }

    if (isTraced && tracerRef.current) {
      traceProgress.current += delta * 0.65;
      if (traceProgress.current >= 1.0) {
        traceProgress.current = 0;
        if (onTraceComplete) onTraceComplete();
      } else {
        tracerRef.current.position.copy(curve.getPointAt(traceProgress.current));
      }
    } else {
      traceProgress.current = 0;
    }
  });

  const palette = PALETTES[colorScheme] || PALETTES.cyan;
  const pathColor = hovered ? '#ffffff' : (isActive ? palette.glow : (isAnyNodeActive ? '#111029' : palette.main));
  const emissiveColor = hovered ? '#ffffff' : (isActive ? palette.glow : (isAnyNodeActive ? '#050515' : palette.bg));
  const emissiveIntensity = hovered ? 3.0 : (isActive ? 2.5 : (isAnyNodeActive ? 0.02 : 0.4));
  const tubeRadius = hovered ? 0.14 : (isActive ? 0.1 : 0.045);
  const opacity = hovered ? 1.0 : (isActive ? 0.95 : (isAnyNodeActive ? 0.1 : 0.6));

  return (
    <group>
      {/* Raycasting collision mesh for easy hover/click */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          if (onHoverPath) {
            onHoverPath({
              name: `Dependency: ${fromName} ➔ ${toName}`,
              type: 'connection',
              details: `Call path from \`${fromName}\` to \`${toName}\`. Click to center viewport.`
            });
          }
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          if (onHoverPath) onHoverPath(null);
          document.body.style.cursor = 'default';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (onClickPath) onClickPath();
        }}
      >
        <tubeGeometry args={[curve, 32, 0.45, 8, false]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {/* Cyber API Tube road */}
      <mesh>
        <tubeGeometry args={[curve, 32, tubeRadius, 8, false]} />
        <meshPhysicalMaterial
          color={pathColor}
          roughness={0.1}
          metalness={0.9}
          clearcoat={1.0}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          transmission={0.4}
          thickness={0.5}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Standard data flow packets */}
      {(!isAnyNodeActive || isActive) && (
        <>
          <mesh ref={packetRef1}>
            <sphereGeometry args={[isActive ? 0.18 : 0.1, 8, 8]} />
            <meshBasicMaterial color={hovered ? '#ffffff' : palette.glow} toneMapped={false} />
            {isActive && <pointLight color={palette.glow} intensity={1} distance={3} />}
          </mesh>
          <mesh ref={packetRef2}>
            <sphereGeometry args={[isActive ? 0.18 : 0.1, 8, 8]} />
            <meshBasicMaterial color={hovered ? '#ffffff' : palette.glow} toneMapped={false} />
            {isActive && <pointLight color={palette.glow} intensity={1} distance={3} />}
          </mesh>
          <mesh ref={packetRef3}>
            <sphereGeometry args={[isActive ? 0.18 : 0.1, 8, 8]} />
            <meshBasicMaterial color={hovered ? '#ffffff' : palette.glow} toneMapped={false} />
            {isActive && <pointLight color={palette.glow} intensity={1} distance={3} />}
          </mesh>
        </>
      )}

      {/* Connection hover overlay tag */}
      {hovered && (
        <Html position={[midpoint.x, midpoint.y + 0.8, midpoint.z]} center>
          <div className="bg-slate-950/90 border border-slate-800 text-slate-200 px-3 py-1.5 rounded-lg shadow-2xl font-mono text-[10px] whitespace-nowrap pointer-events-none flex items-center gap-1.5 backdrop-blur-sm">
            <span className="text-slate-400">{fromName}</span>
            <span className="text-pink-500">➔</span>
            <span>{toName}</span>
          </div>
        </Html>
      )}

      {isTraced && (
        <mesh ref={tracerRef} position={[fromPos.x, fromPos.y + 0.2, fromPos.z]}>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshBasicMaterial color="#22d3ee" toneMapped={false} />
          <pointLight color="#22d3ee" intensity={2} distance={6} />
        </mesh>
      )}
    </group>
  );
}

export default function CityVisualizer3D({
  codebase,
  onSelectFile,
  onUpdateCodebase,
  isTourActive,
  onTourLog,
  isChaosActive,
  chaosTargetName,
  traceConnection,
  onTraceComplete
}: CityVisualizer3DProps) {
  const [hoveredItem, setHoveredItem] = useState<{ name: string; type: string; details: string; loc?: number; vulns?: number } | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [selectedDbName, setSelectedDbName] = useState<string | null>(null);
  const [selectedNodePos, setSelectedNodePos] = useState<THREE.Vector3 | null>(null);
  
  // Custom states
  const [pathAesthetic, setPathAesthetic] = useState<PaletteKey>('cyan');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingFile, setEditingFile] = useState<FileNode | null>(null);
  const [editorCode, setEditorCode] = useState('');
  const [glitchFile, setGlitchFile] = useState<string | null>(null);

  // WebGL support fallback check
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglError(true);
      }
    } catch (e) {
      setWebglError(true);
    }
  }, []);

  // Compute building spatial layouts, connectors, and database coordinates
  const { buildings, databases, connections } = useMemo(() => {
    const langColors: Record<string, string> = {
      typescript: '#06b6d4',
      go: '#38bdf8',
      python: '#eab308',
      rust: '#f97316',
      java: '#f43f5e',
      csharp: '#8b5cf6'
    };

    const totalFiles = codebase.files.length;
    const gridCols = Math.ceil(Math.sqrt(totalFiles));
    const spacing = 7;
    const startX = -((gridCols - 1) * spacing) / 2;
    const startZ = -((gridCols - 1) * spacing) / 2;

    const buildingsList = codebase.files.map((file, index) => {
      const col = index % gridCols;
      const row = Math.floor(index / gridCols);
      const x = startX + col * spacing;
      const z = startZ + row * spacing;
      const color = langColors[file.language] || '#6366f1';
      return { file, x, z, color };
    });

    const databasesList = codebase.tables.map((table, index) => {
      const x = startX - 8 + (index * 6);
      const z = -startX + 8;
      return { table, x, z };
    });

    const connectionsList: Array<{
      fromName: string;
      toName: string;
      fromPos: THREE.Vector3;
      toPos: THREE.Vector3;
    }> = [];

    // 1. Standard file-to-file dependencies
    buildingsList.forEach((b) => {
      if (b.file.dependencies.length > 0) {
        b.file.dependencies.forEach((depName) => {
          const target = buildingsList.find((t) => t.file.name === depName);
          if (target) {
            connectionsList.push({
              fromName: b.file.name,
              toName: target.file.name,
              fromPos: new THREE.Vector3(b.x, Math.max(1.5, b.file.loc / 150), b.z),
              toPos: new THREE.Vector3(target.x, Math.max(1.5, target.file.loc / 150), target.z)
            });
          }
        });
      }
    });

    // 2. Connect DB files to Database Towers
    databasesList.forEach((dbTower) => {
      const dbFiles = buildingsList.filter(b => b.file.type === 'db' || b.file.name.toLowerCase().includes('db') || b.file.dependencies.includes('db.ts'));
      dbFiles.forEach((dbFile) => {
        connectionsList.push({
          fromName: dbFile.file.name,
          toName: `${dbTower.table.name}_db`,
          fromPos: new THREE.Vector3(dbFile.x, Math.max(1.5, dbFile.file.loc / 150), dbFile.z),
          toPos: new THREE.Vector3(dbTower.x, 2.2, dbTower.z)
        });
      });
    });

    return {
      buildings: buildingsList,
      databases: databasesList,
      connections: connectionsList
    };
  }, [codebase]);

  // Autocomplete search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const files = codebase.files.filter(f => f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q));
    const tables = codebase.tables.filter(t => t.name.toLowerCase().includes(q));
    return [
      ...files.map(f => ({ id: f.name, name: f.name, type: 'file' as const, file: f })),
      ...tables.map(t => ({ id: t.name, name: `${t.name}_db`, type: 'table' as const, table: t }))
    ];
  }, [searchQuery, codebase]);

  const handleSelectSearchResult = (result: any) => {
    setSearchQuery('');
    if (result.type === 'file') {
      setSelectedFileName(result.name);
      setSelectedDbName(null);
      const b = buildings.find(x => x.file.name === result.name);
      if (b) {
        const baseHeight = Math.max(1.5, b.file.loc / 150);
        setSelectedNodePos(new THREE.Vector3(b.x, baseHeight, b.z));
        onSelectFile(b.file);
      }
    } else {
      setSelectedDbName(result.table.name);
      setSelectedFileName(null);
      onSelectFile(null);
      const db = databases.find(x => x.table.name === result.table.name);
      if (db) {
        setSelectedNodePos(new THREE.Vector3(db.x, 1.1, db.z));
        setHoveredItem({
          name: `${result.table.name}_db`,
          type: 'database',
          details: `Columns: ${result.table.columns.map((c: any) => `${c.name} (${c.type})`).join(', ')} | Rows: ${result.table.rows.toLocaleString()}`,
          loc: undefined,
          vulns: undefined
        });
      }
    }
  };

  // Actions
  const handleFixVulnerability = (file: FileNode) => {
    if (!onUpdateCodebase) return;
    const updatedFiles = codebase.files.map(f => f.name === file.name ? { ...f, vulnerabilities: 0 } : f);
    const updatedVulns = codebase.vulnerabilities.filter(v => v.file !== file.path && !v.description.includes(file.name));
    onUpdateCodebase({ ...codebase, files: updatedFiles, vulnerabilities: updatedVulns });
    if (onTourLog) onTourLog(`[Security Fix] Cleared vulnerabilities in ${file.name}. Warnings resolved.`);
  };

  const handleRefactorFile = (file: FileNode) => {
    if (!onUpdateCodebase) return;
    const newLoc = Math.round(file.loc * 0.65);
    const updatedFiles = codebase.files.map(f => f.name === file.name ? {
      ...f,
      loc: newLoc,
      complexity: newLoc > 250 ? 'high' : (newLoc > 100 ? 'medium' : 'low') as any
    } : f);
    const updatedRefactorings = codebase.refactorings.filter(r => r.file !== file.path);
    onUpdateCodebase({ ...codebase, files: updatedFiles, refactorings: updatedRefactorings });
    if (onTourLog) onTourLog(`[Refactor Engine] Modularized ${file.name}. Size optimized down to ${newLoc} LOC.`);
  };

  const handleTriggerChaos = (file: FileNode) => {
    setGlitchFile(file.name);
    if (onTourLog) onTourLog(`[Chaos Trigger] Local memory overload simulated in ${file.name}. Rendering structural strain...`);
    setTimeout(() => {
      setGlitchFile(null);
    }, 4000);
  };

  // Generate dynamic mock code template
  const openCodeEditor = (file: FileNode) => {
    setEditingFile(file);
    let code = '';
    if (file.language === 'typescript') {
      code = `// File: ${file.path}
import { Request, Response } from 'express';
import { db } from '../../shared/db';
${file.dependencies.map(d => `import { ${d.replace(/\.[a-z]+$/, '')} } from '../${d.replace(/\.[a-z]+$/, '')}';`).join('\n')}

export class ${file.name.replace(/\.[a-z]+$/, '')} {
  private activeCount = 0;

  async handleRequest(req: Request, res: Response): Promise<void> {
    this.activeCount++;
    console.log("[AST Node Execution] Running handleRequest...");
    
    try {
      const data = await db.query("SELECT * FROM users WHERE status = 'active'");
      
      // Simulated business logic operations
      // LOC weight: ${file.loc} lines
      for (let i = 0; i < ${file.loc}; i++) {
        Math.random();
      }

      res.status(200).json({ status: "success", data });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  }
}`;
    } else if (file.language === 'go') {
      code = `// File: ${file.path}
package main

import (
	"fmt"
	"net/http"
)

// ${file.name} represents system handler
func MainHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Println("Capturing proxy stream logs...")
	// Simulated AST logic weight: ${file.loc} lines
	count := 0
	for i := 0; i < ${file.loc}; i++ {
		count++
	}
	w.WriteHeader(http.StatusOK)
	w.Write([]byte("HTTP/1.1 200 OK"))
}`;
    } else {
      code = `# File: ${file.path}
import os
import sys

def process_node():
    print("Executing python AST logic...")
    # Lines of code simulated: ${file.loc}
    for i in range(${file.loc}):
        _ = i * 2
    return {"status": "complete", "lines": ${file.loc}}
`;
    }
    setEditorCode(code);
  };

  const handleSaveCode = () => {
    if (!editingFile) return;
    const codeLines = editorCode.split('\n').length;
    const newLoc = Math.max(35, codeLines * 5); // scaled LOC

    const updatedFiles = codebase.files.map(f => f.name === editingFile.name ? {
      ...f,
      loc: newLoc,
      complexity: newLoc > 250 ? 'high' : (newLoc > 100 ? 'medium' : 'low') as any
    } : f);

    const updatedCodebase = {
      ...codebase,
      files: updatedFiles,
      totalLoc: codebase.totalLoc - editingFile.loc + newLoc
    };

    if (onUpdateCodebase) {
      onUpdateCodebase(updatedCodebase);
    }
    if (onTourLog) {
      onTourLog(`[Code Editor] Saved ${editingFile.name}. Calculated new size: ${newLoc} LOC.`);
    }
    setEditingFile(null);
  };

  // Lock details screen to hover or selected
  const activeNodeName = hoveredItem?.name || selectedFileName || (selectedDbName ? `${selectedDbName}_db` : null);
  const displayItem = hoveredItem || (selectedFileName ? (() => {
    const f = codebase.files.find(x => x.name === selectedFileName);
    return f ? {
      name: f.name,
      type: 'file',
      details: `Path: ${f.path} | Language: ${f.language.toUpperCase()}`,
      loc: f.loc,
      vulns: f.vulnerabilities
    } : null;
  })() : null) || (selectedDbName ? (() => {
    const t = codebase.tables.find(x => x.name === selectedDbName);
    return t ? {
      name: `${t.name}_db`,
      type: 'database',
      details: `Columns: ${t.columns.map(c => `${c.name} (${c.type})`).join(', ')} | Rows: ${t.rows.toLocaleString()}`,
      loc: undefined,
      vulns: undefined
    } : null;
  })() : null);

  if (webglError) {
    return (
      <div className="w-full h-full min-h-[450px] relative bg-[#05070f] flex flex-col items-center justify-center border border-slate-800 rounded-2xl overflow-hidden p-6">
        <div className="absolute top-4 left-4 bg-slate-900/80 border border-amber-500/20 px-3 py-1.5 rounded-full text-xs text-amber-400 flex items-center gap-2">
          <Info className="h-3.5 w-3.5 animate-spin-slow" />
          <span>WebGL Warning: Displaying Premium 2.5D Isometric Fallback City</span>
        </div>

        <div className="w-full max-w-2xl h-80 relative flex items-center justify-center">
          <svg viewBox="0 0 800 400" className="w-full h-full drop-shadow-[0_0_20px_rgba(99,102,241,0.1)]">
            <defs>
              <linearGradient id="typescriptGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#0891b2" />
              </linearGradient>
              <linearGradient id="goGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
              <linearGradient id="pythonGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#ca8a04" />
              </linearGradient>
              <linearGradient id="rustGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
              <linearGradient id="dbGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#9333ea" />
              </linearGradient>
              <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(99,102,241,0)" />
                <stop offset="50%" stopColor="rgba(6,182,212,0.6)" />
                <stop offset="100%" stopColor="rgba(99,102,241,0)" />
              </linearGradient>
            </defs>

            <path d="M 400 50 L 750 225 L 400 400 L 50 225 Z" fill="#070b19" stroke="#12182b" strokeWidth="2" />
            <path d="M 400 70 L 710 225 L 400 380 L 90 225 Z" fill="none" stroke="#1e293b" strokeDasharray="3,3" />

            <path d="M 120 220 L 400 120 L 680 220 L 400 320 Z" fill="none" stroke="url(#roadGrad)" strokeWidth="6" className="animate-pulse" />

            {traceConnection && (
              <circle r="6" fill="#22d3ee" className="glow-cyan">
                <animateMotion
                  dur="1.5s"
                  repeatCount="indefinite"
                  path="M 120 220 L 400 120 L 680 220 L 400 320 Z"
                />
              </circle>
            )}

            {codebase.files.map((file, idx) => {
              const cols = 4;
              const col = idx % cols;
              const row = Math.floor(idx / cols);

              const xOffset = (col - row) * 75 + 400;
              const yOffset = (col + row) * 45 + 130;

              const isChaosTarget = isChaosActive && chaosTargetName === file.name;
              const buildingHeight = Math.max(30, file.loc / 8);
              const buildingWidth = 24;

              const pointsTop = `${xOffset},${yOffset - buildingHeight} ${xOffset + buildingWidth},${yOffset - 12 - buildingHeight} ${xOffset},${yOffset - 24 - buildingHeight} ${xOffset - buildingWidth},${yOffset - 12 - buildingHeight}`;
              const pointsLeft = `${xOffset - buildingWidth},${yOffset - 12 - buildingHeight} ${xOffset},${yOffset - buildingHeight} ${xOffset},${yOffset} ${xOffset - buildingWidth},${yOffset - 12}`;
              const pointsRight = `${xOffset},${yOffset - buildingHeight} ${xOffset + buildingWidth},${yOffset - 12 - buildingHeight} ${xOffset + buildingWidth},${yOffset} ${xOffset},${yOffset}`;

              let fill = isChaosTarget ? '#ef4444' : 'url(#typescriptGrad)';
              if (!isChaosTarget) {
                if (file.language === 'python') fill = 'url(#pythonGrad)';
                if (file.language === 'go') fill = 'url(#goGrad)';
                if (file.language === 'rust') fill = 'url(#rustGrad)';
              }

              return (
                <g
                  key={file.name}
                  className={`cursor-pointer group/node transition-all ${isTourActive ? 'scale-105' : ''}`}
                  onClick={() => onSelectFile(file)}
                  onMouseEnter={() => setHoveredItem({ name: file.name, type: 'file', details: file.path, loc: file.loc, vulns: file.vulnerabilities })}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <polygon points={pointsLeft} fill={fill} opacity="0.75" stroke="#030712" strokeWidth="0.5" />
                  <polygon points={pointsRight} fill={fill} opacity="0.9" stroke="#030712" strokeWidth="0.5" />
                  <polygon points={pointsTop} fill={fill} stroke="#030712" strokeWidth="0.5" />

                  {file.vulnerabilities > 0 && (
                    <ellipse cx={xOffset} cy={yOffset - buildingHeight - 16} rx="12" ry="6" fill="none" stroke="#ef4444" strokeWidth="2" className="animate-bounce" />
                  )}

                  {isChaosTarget && (
                    <g className="animate-pulse">
                      <polygon points={pointsTop} fill="#f87171" opacity="0.9" />
                      <circle cx={xOffset} cy={yOffset - buildingHeight - 20} r="8" fill="#ef4444" />
                      <text x={xOffset} y={yOffset - buildingHeight - 17} textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">🔥</text>
                    </g>
                  )}

                  <text x={xOffset} y={yOffset - buildingHeight - 30} textAnchor="middle" fill="#e2e8f0" fontSize="10" className="opacity-0 group-hover/node:opacity-100 font-mono transition-opacity pointer-events-none">
                    {file.name}
                  </text>
                </g>
              );
            })}

            {codebase.tables.map((table, idx) => {
              const xOffset = 220 + idx * 160;
              const yOffset = 300;
              const dbHeight = 35;
              const dbRadius = 26;

              return (
                <g
                  key={table.name}
                  className="cursor-pointer group/node"
                  onMouseEnter={() => setHoveredItem({ name: table.name, type: 'database', details: `${table.rows.toLocaleString()} rows` })}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <path d={`M ${xOffset - dbRadius} ${yOffset - dbHeight} A ${dbRadius} 12 0 0 0 ${xOffset} ${yOffset - dbHeight + 12} L ${xOffset} ${yOffset + 12} A ${dbRadius} 12 0 0 1 ${xOffset - dbRadius} ${yOffset} Z`} fill="url(#dbGrad)" opacity="0.8" stroke="#000" strokeWidth="0.5" />
                  <path d={`M ${xOffset} ${yOffset - dbHeight + 12} A ${dbRadius} 12 0 0 0 ${xOffset + dbRadius} ${yOffset - dbHeight} L ${xOffset + dbRadius} ${yOffset} A ${dbRadius} 12 0 0 1 ${xOffset} ${yOffset + 12} Z`} fill="url(#dbGrad)" opacity="0.95" stroke="#000" strokeWidth="0.5" />
                  <ellipse cx={xOffset} cy={yOffset - dbHeight} rx={dbRadius} ry="12" fill="url(#dbGrad)" stroke="#000" strokeWidth="0.5" />
                  <text x={xOffset} y={yOffset - dbHeight - 15} textAnchor="middle" fill="#c084fc" fontSize="11" fontWeight="bold" className="opacity-0 group-hover/node:opacity-100 transition-opacity font-mono pointer-events-none">
                    {table.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[450px] relative bg-[#05070f] border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl">
      {/* 1. Orbit-Centered holographic search & control bar at Top Center */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[380px] bg-slate-950/85 backdrop-blur-md border border-slate-850 p-2.5 rounded-xl z-20 shadow-2xl flex flex-col gap-2 font-mono text-xs">
        <div className="flex items-center gap-2 relative">
          <Search className="h-4 w-4 text-slate-500 flex-shrink-0" />
          <input
            type="text"
            placeholder="🔍 Focus file / database..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 text-slate-105 text-xs px-2.5 py-1.5 rounded-lg outline-none focus:border-indigo-500/60"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2 text-slate-400 hover:text-slate-205">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Autocomplete suggestions dropdown */}
        {searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-slate-955 border border-slate-850 rounded-lg shadow-2xl max-h-48 overflow-y-auto z-30 p-1 flex flex-col gap-0.5 max-w-full">
            {searchResults.map((result) => (
              <button
                key={result.id}
                onClick={() => handleSelectSearchResult(result)}
                className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-indigo-600/30 flex items-center justify-between text-[11px] font-semibold text-slate-200 cursor-pointer"
              >
                <span className="truncate">{result.name}</span>
                <span className={`text-[8px] uppercase px-1.5 py-0.5 rounded font-bold ${result.type === 'file' ? 'bg-indigo-950 text-indigo-400' : 'bg-purple-950 text-purple-400'}`}>
                  {result.type}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. Visual Settings Panel (Aesthetic selection) */}
      <div className="absolute top-4 right-4 bg-slate-950/85 backdrop-blur-md border border-slate-850 p-2.5 rounded-xl z-20 shadow-2xl flex items-center gap-2 font-mono text-xs">
        <Settings className="h-3.5 w-3.5 text-slate-400 animate-spin-slow" />
        <select
          value={pathAesthetic}
          onChange={(e) => setPathAesthetic(e.target.value as PaletteKey)}
          className="bg-slate-900 border border-slate-800 text-slate-200 px-2 py-1 rounded outline-none text-[10px] cursor-pointer"
        >
          {Object.entries(PALETTES).map(([key, value]) => (
            <option key={key} value={key}>{value.name}</option>
          ))}
        </select>
      </div>

      <div className="absolute inset-0 w-full h-full">
        <Canvas
          shadows
          camera={{ position: [25, 20, 25], fov: 50 }}
          gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
        >
          <Suspense fallback={null}>
            <color attach="background" args={['#05070f']} />
            <fogExp2 attach="fog" args={['#05070f', 0.015]} />

            <ambientLight intensity={0.5} color="#1e293b" />
            <directionalLight
              castShadow
              position={[30, 40, 20]}
              intensity={2.5}
              color="#6366f1"
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
              shadow-camera-far={100}
              shadow-camera-left={-30}
              shadow-camera-right={30}
              shadow-camera-top={30}
              shadow-camera-bottom={-30}
            />
            <spotLight position={[-15, 25, -15]} intensity={5} angle={Math.PI / 6} penumbra={0.5} color="#06b6d4" />
            <spotLight position={[15, 25, -15]} intensity={4} angle={Math.PI / 6} penumbra={0.5} color="#a855f7" />

            <gridHelper args={[60, 60, '#1e293b', '#0f172a']} position={[0, 0.05, 0]} />
            
            <mesh 
              rotation={[-Math.PI / 2, 0, 0]} 
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFileName(null);
                setSelectedDbName(null);
                setSelectedNodePos(null);
                onSelectFile(null);
              }}
            >
              <planeGeometry args={[100, 100]} />
              <meshStandardMaterial color="#070a13" roughness={0.85} metalness={0.25} />
            </mesh>

            {/* Skyscrapers & context menus */}
            {buildings.map(({ file, x, z, color }) => {
              const isSelected = selectedFileName === file.name;
              const baseHeight = Math.max(1.5, file.loc / 150);
              
              return (
                <group key={file.name}>
                  <Building
                    file={file}
                    x={x}
                    z={z}
                    color={color}
                    isChaosTarget={(isChaosActive && chaosTargetName === file.name) || glitchFile === file.name}
                    isSelected={isSelected}
                    onSelect={(f) => {
                      setSelectedFileName(f.name);
                      setSelectedDbName(null);
                      setSelectedNodePos(new THREE.Vector3(x, baseHeight, z));
                      onSelectFile(f);
                    }}
                    onHover={setHoveredItem}
                  />

                  {/* Sleek holographic 3D action menu */}
                  {isSelected && (
                    <Html position={[x, baseHeight + 2.0, z]} center style={{ pointerEvents: 'auto' }}>
                      <div className="flex flex-col gap-1.5 bg-slate-950/95 border border-indigo-500/40 p-2.5 rounded-xl shadow-2xl w-44 font-mono text-[10px] backdrop-blur-md select-none leading-relaxed animate-fade-in z-20">
                        <div className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest text-center border-b border-slate-900 pb-1.5 mb-1 truncate">
                          {file.name}
                        </div>
                        
                        <button
                          onClick={(e) => { e.stopPropagation(); openCodeEditor(file); }}
                          className="flex items-center gap-2 w-full text-left bg-slate-900 hover:bg-indigo-600/80 text-slate-200 hover:text-white px-2.5 py-1.5 rounded border border-slate-800 transition-all cursor-pointer font-bold"
                        >
                          <Code className="h-3 w-3 text-cyan-400 flex-shrink-0" />
                          <span>Code Editor</span>
                        </button>

                        {file.vulnerabilities > 0 && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleFixVulnerability(file); }}
                            className="flex items-center gap-2 w-full text-left bg-slate-900 hover:bg-emerald-600/80 text-red-350 hover:text-white px-2.5 py-1.5 rounded border border-slate-800 transition-all cursor-pointer font-bold"
                          >
                            <ShieldAlert className="h-3 w-3 text-red-500 flex-shrink-0" />
                            <span>Fix Vulns</span>
                          </button>
                        )}

                        <button
                          onClick={(e) => { e.stopPropagation(); handleRefactorFile(file); }}
                          className="flex items-center gap-2 w-full text-left bg-slate-900 hover:bg-amber-600/80 text-amber-200 hover:text-white px-2.5 py-1.5 rounded border border-slate-800 transition-all cursor-pointer font-bold"
                        >
                          <Cpu className="h-3 w-3 text-amber-400 flex-shrink-0" />
                          <span>Refactor</span>
                        </button>

                        <button
                          onClick={(e) => { e.stopPropagation(); handleTriggerChaos(file); }}
                          className="flex items-center gap-2 w-full text-left bg-slate-900 hover:bg-purple-600/80 text-purple-200 hover:text-white px-2.5 py-1.5 rounded border border-slate-800 transition-all cursor-pointer font-bold"
                        >
                          <Zap className="h-3 w-3 text-purple-400 flex-shrink-0" />
                          <span>Inject Chaos</span>
                        </button>
                      </div>
                    </Html>
                  )}
                </group>
              );
            })}

            {/* Clickable database towers */}
            {databases.map(({ table, x, z }) => (
              <DatabaseTower
                key={table.name}
                table={table}
                x={x}
                z={z}
                isSelected={selectedDbName === table.name}
                onSelect={(table) => {
                  setSelectedDbName(table.name);
                  setSelectedFileName(null);
                  setSelectedNodePos(new THREE.Vector3(x, 1.1, z));
                  onSelectFile(null);
                }}
                onHover={setHoveredItem}
              />
            ))}

            {/* Glowing API Tube paths & hovers */}
            {connections.map((conn, idx) => (
              <Connection
                key={idx}
                {...conn}
                traceConnection={traceConnection}
                activeNodeName={activeNodeName}
                colorScheme={pathAesthetic}
                onTraceComplete={onTraceComplete}
                onHoverPath={setHoveredItem}
                onClickPath={() => {
                  const midpoint = conn.fromPos.clone().add(conn.toPos).multiplyScalar(0.5);
                  setSelectedNodePos(new THREE.Vector3(midpoint.x, midpoint.y + 1.5, midpoint.z));
                  setHoveredItem({
                    name: `Dependency: ${conn.fromName} ➔ ${conn.toName}`,
                    type: 'connection',
                    details: `Spline route showing API / import coupling between \`${conn.fromName}\` and \`${conn.toName}\`.`
                  });
                }}
              />
            ))}

            <Sparkles count={350} scale={[60, 20, 60]} size={5} speed={0.4} color={PALETTES[pathAesthetic].glow} noise={1} />

            <CameraController isTourActive={isTourActive} onTourLog={onTourLog} selectedNodePos={selectedNodePos} />
            <OrbitControls enableDamping dampingFactor={0.05} enabled={!isTourActive} />

            <EffectComposer>
              <Bloom luminanceThreshold={0.15} luminanceSmoothing={0.9} height={300} intensity={1.2} />
              <ChromaticAberration offset={new THREE.Vector2(0.001, 0.001)} radialModulation={false} modulationOffset={0} />
              <Vignette eskil={false} offset={0.1} darkness={1.1} />
            </EffectComposer>
          </Suspense>
        </Canvas>
      </div>

      <div className="absolute bottom-4 left-4 bg-slate-950/85 backdrop-blur-md border border-slate-850 p-3 rounded-xl max-w-xs pointer-events-none select-none text-xs text-slate-400 space-y-1 z-10 font-mono">
        <div className="text-slate-200 font-semibold flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-indigo-400" />
          Interactive 3D Navigation
        </div>
        <p>• Drag mouse to orbit / roll wheel to zoom</p>
        <p>• Hover/click highways to scan connections</p>
        <p>• Select database towers to scan tables</p>
        <p>• Click building to trigger holographic menu</p>
      </div>

      {/* Persistent Info Card on Selection / Hover */}
      {displayItem && (
        <div className="absolute top-16 right-4 bg-slate-950/90 backdrop-blur-lg border border-slate-850 p-4 rounded-xl shadow-2xl w-72 animate-fade-in z-10 space-y-3">
          <div className="flex items-start justify-between">
            <div className="min-w-0">
              <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border ${displayItem.type === 'database' ? 'bg-purple-900/60 text-purple-200 border-purple-800/40' : (displayItem.type === 'connection' ? 'bg-pink-900/60 text-pink-200 border-pink-800/40' : 'bg-indigo-900/60 text-indigo-200 border-indigo-850')}`}>
                {displayItem.type}
              </span>
              <h4 className="text-sm font-bold text-slate-200 mt-1 truncate">
                {displayItem.name}
              </h4>
            </div>
            {displayItem.type === 'file' && displayItem.loc !== undefined && (
              <div className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 flex-shrink-0">
                <Code className="h-3 w-3 text-cyan-400" />
                {displayItem.loc} LOC
              </div>
            )}
          </div>

          <p className="text-xs text-slate-400 font-mono break-words bg-slate-900/50 p-2.5 rounded border border-slate-900 leading-relaxed">
            {displayItem.details}
          </p>

          {displayItem.vulns !== undefined && displayItem.vulns > 0 && (
            <div className="bg-red-950/40 border border-red-900/30 rounded-lg p-2.5 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-red-400 flex-shrink-0" />
              <div className="text-[10px] text-red-200 font-semibold leading-relaxed">
                Detected {displayItem.vulns} security vulnerability! Fix it via building context menu.
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Glassmorphic Mock Code Editor Modal */}
      {editingFile && (
        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-8 z-40 animate-fade-in">
          <div className="bg-[#070b18] border border-slate-800 rounded-2xl w-full max-w-3xl flex flex-col shadow-2xl overflow-hidden max-h-[85vh]">
            {/* Modal Header */}
            <div className="bg-slate-900/60 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-7 w-7 rounded bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                  <Code className="h-4 w-4 text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-200">{editingFile.name}</h3>
                  <span className="text-[9px] text-slate-500 font-mono">{editingFile.path}</span>
                </div>
              </div>
              <button 
                onClick={() => setEditingFile(null)}
                className="text-slate-400 hover:text-slate-250 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Editor Textarea */}
            <div className="flex-grow p-6 flex flex-col gap-2 bg-[#05070f]">
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>IDE Code AST Emulator (JavaScript/Go/Python Syntax)</span>
                <span>Language: {editingFile.language.toUpperCase()}</span>
              </div>
              <textarea
                value={editorCode}
                onChange={(e) => setEditorCode(e.target.value)}
                className="flex-grow w-full bg-[#03050a] border border-slate-850 p-4 rounded-xl text-[11px] font-mono text-cyan-300 leading-relaxed outline-none focus:border-indigo-500/50 resize-none h-[400px]"
              />
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/40 flex items-center justify-end gap-3">
              <button
                onClick={() => setEditingFile(null)}
                className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer font-mono"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCode}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-indigo-500/10 cursor-pointer font-mono"
              >
                <Check className="h-3.5 w-3.5" />
                Save AST Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
