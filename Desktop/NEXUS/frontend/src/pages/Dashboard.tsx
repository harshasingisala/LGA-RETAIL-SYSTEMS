import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { universeApi, clearAuth } from '../lib/api';

const STATE_CONFIG: Record<string, { color: string; glow: string; label: string; pulse: boolean }> = {
  STRONG:      { color: '#4ade80', glow: 'rgba(74,222,128,0.5)',  label: 'Mastered',     pulse: false },
  IN_PROGRESS: { color: '#e0a24e', glow: 'rgba(224,162,78,0.5)', label: 'Learning',     pulse: true  },
  GAP:         { color: '#f87171', glow: 'rgba(248,113,113,0.5)', label: 'Gap',          pulse: true  },
  WEAK:        { color: '#fb923c', glow: 'rgba(251,146,60,0.5)',  label: 'Weak',         pulse: true  },
  LOCKED:      { color: '#374151', glow: 'rgba(55,65,81,0.3)',    label: 'Locked',       pulse: false },
  UNEXPLORED:  { color: '#6b7280', glow: 'rgba(107,114,128,0.3)', label: 'Unexplored',  pulse: false },
  MISCONCEPTION:{ color: '#c084fc', glow: 'rgba(192,132,252,0.5)','label': 'Misconception', pulse: true },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [changedNodes, setChangedNodes] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'map' | 'pack'>('map');
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    loadDashboard();
    // Check for recent result to highlight changed nodes
    const result = (() => { try { return JSON.parse(localStorage.getItem('nexus_last_result') || 'null'); } catch { return null; } })();
    if (result?.stateDelta) {
      setChangedNodes(new Set(Object.keys(result.stateDelta)));
      setTimeout(() => setChangedNodes(new Set()), 6000);
    }
  }, []);

  async function loadDashboard() {
    try {
      const d = await universeApi.getDashboard();
      if (d.redirectOnboarding) {
        navigate('/onboarding');
        return;
      }
      setData(d);
      if (d.mission?.gapNode && d.graph?.nodes) {
        const n = d.graph.nodes.find((nd: any) => nd.id === d.mission.gapNode);
        if (n) setSelectedNode(n);
      }
    } catch (err: any) {
      if (err.status === 401) { clearAuth(); navigate('/login'); return; }
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }

  const handleSignOut = () => {
    clearAuth();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07080b] starfield flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mx-auto" />
          <p className="font-mono text-xs text-amber-200/40 tracking-widest uppercase">Synchronizing Universe</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#07080b] flex items-center justify-center">
        <div className="text-center space-y-4 max-w-sm">
          <p className="text-red-400 font-mono text-sm">{error}</p>
          <button onClick={loadDashboard} className="text-amber-400 border border-amber-500/20 px-6 py-2 rounded-xl text-sm hover:border-amber-500/50 transition-colors">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { user, goal, graph, mission, journey, learningDNA, quote, misconceptions } = data;
  const nodes: any[] = graph?.nodes || [];
  const edges: [string,string][] = graph?.edges || [];

  // SVG canvas 700x480
  const W = 700, H = 480;
  const cx = (x: number) => W / 2 + x * 260;
  const cy = (y: number) => H / 2 + y * 190;

  return (
    <div className="min-h-screen bg-[#07080b] flex flex-col overflow-hidden" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Sidebar removed to avoid duplication with global Navbar */}

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="h-16 border-b border-amber-500/5 flex items-center justify-between px-8 shrink-0 bg-[#080910]/50 backdrop-blur-md">
          <div className="flex items-center gap-6">
            <div>
              <div className="text-[9px] font-mono text-amber-200/30 uppercase tracking-widest">Active Goal</div>
              <div className="text-sm font-serif text-white font-medium mt-0.5">{goal?.title}</div>
            </div>
          </div>
          {/* Tab Selector */}
          <div className="flex items-center gap-1 bg-[#0d0e12] border border-amber-500/10 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('map')}
              className={`px-4 py-1.5 rounded-lg text-xs font-mono tracking-wider transition-all duration-200 ${
                activeTab === 'map'
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold'
                  : 'text-amber-200/50 hover:text-white'
              }`}
            >
              ◉ MAP VIEW
            </button>
            <button
              onClick={() => setActiveTab('pack')}
              className={`px-4 py-1.5 rounded-lg text-xs font-mono tracking-wider transition-all duration-200 ${
                activeTab === 'pack'
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold'
                  : 'text-amber-200/50 hover:text-white'
              }`}
            >
              📦 LEARNING PACK
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Universe Panel */}
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {/* Changed nodes banner */}
            {changedNodes.size > 0 && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-amber-500/10 border border-amber-500/30 rounded-xl px-6 py-3 flex items-center gap-3 backdrop-blur-md">
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="font-mono text-xs text-amber-300 tracking-wide">Knowledge state updated — {changedNodes.size} concept{changedNodes.size > 1 ? 's' : ''} evolved</span>
              </div>
            )}

            {activeTab === 'map' ? (
              <>
                {/* SVG Universe */}
                <div className="flex-1 flex items-center justify-center p-4 select-none overflow-hidden">
                  <svg
                    ref={svgRef}
                    viewBox={`0 0 ${W} ${H}`}
                    className="w-full h-full max-w-3xl"
                    style={{ maxHeight: '460px' }}
                  >
                    {/* Subtle radial gradient background */}
                    <defs>
                      <radialGradient id="bg-glow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="rgba(224,162,78,0.04)" />
                        <stop offset="100%" stopColor="transparent" />
                      </radialGradient>
                      {nodes.map(n => {
                        const isActiveMisconception = misconceptions?.some((m: any) => m.conceptId === n.id && m.status === 'ACTIVE');
                        const displayState = isActiveMisconception ? 'MISCONCEPTION' : n.state;
                        const cfg = STATE_CONFIG[displayState] || STATE_CONFIG.UNEXPLORED;
                        return (
                          <radialGradient key={`grd-${n.id}`} id={`grd-${n.id}`} cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor={cfg.color} stopOpacity="0.9" />
                            <stop offset="100%" stopColor={cfg.color} stopOpacity="0.6" />
                          </radialGradient>
                        );
                      })}
                      <filter id="glow-filter">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                        <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                      </filter>
                    </defs>

                    <rect width={W} height={H} fill="url(#bg-glow)" rx="16" />

                    {/* Edges */}
                    {edges.map(([fromId, toId], i) => {
                      const from = nodes.find(n => n.id === fromId);
                      const to   = nodes.find(n => n.id === toId);
                      if (!from || !to) return null;
                      const isActive = selectedNode?.id === fromId || selectedNode?.id === toId;
                      return (
                        <line
                          key={i}
                          x1={cx(from.x)} y1={cy(from.y)}
                          x2={cx(to.x)}   y2={cy(to.y)}
                          stroke={isActive ? 'rgba(224,162,78,0.4)' : 'rgba(224,162,78,0.08)'}
                          strokeWidth={isActive ? 1.5 : 1}
                          strokeDasharray={from.state === 'IN_PROGRESS' || to.state === 'IN_PROGRESS' ? '4 6' : undefined}
                        />
                      );
                    })}

                    {/* Nodes */}
                    {nodes.map(node => {
                      const isActiveMisconception = misconceptions?.some((m: any) => m.conceptId === node.id && m.status === 'ACTIVE');
                      const displayState = isActiveMisconception ? 'MISCONCEPTION' : node.state;
                      const cfg = STATE_CONFIG[displayState] || STATE_CONFIG.UNEXPLORED;
                      const isSelected = selectedNode?.id === node.id;
                      const isChanged = changedNodes.has(node.id);
                      const isMission = mission?.gapNode === node.id;
                      const r = isSelected ? 13 : isMission ? 11 : 9;

                      return (
                        <g
                          key={node.id}
                          transform={`translate(${cx(node.x)},${cy(node.y)})`}
                          onClick={() => setSelectedNode(node)}
                          className="cursor-pointer"
                        >
                          {/* Changed node highlight ring */}
                          {isChanged && (
                            <circle r={r + 12} fill="none" stroke={cfg.color} strokeWidth="1.5" opacity="0.4"
                              style={{ animation: 'ping 1.5s ease-out 3' }}
                            />
                          )}

                          {/* Misconception interference ring */}
                          {isActiveMisconception && (
                            <>
                              <circle r={r + 6} fill="none" stroke="#c084fc" strokeWidth="1" strokeDasharray="3 3"
                                style={{ animation: 'spin 4s linear infinite' }}
                              />
                              <circle r={r + 9} fill="none" stroke="#c084fc" strokeWidth="1.2" opacity="0.7"
                                strokeDasharray="6 3"
                                style={{ animation: 'spin 6s linear infinite reverse' }}
                              />
                            </>
                          )}

                          {/* Pulse for active states */}
                          {cfg.pulse && (
                            <circle r={r + 8} fill={cfg.color} opacity="0.12"
                              style={{ animation: 'nodePulse 2.4s ease-in-out infinite' }}
                            />
                          )}

                          {/* Mission recommendation ring */}
                          {isMission && !isSelected && !isActiveMisconception && (
                            <circle r={r + 5} fill="none" stroke="#e0a24e" strokeWidth="1" opacity="0.5"
                              strokeDasharray="3 4"
                              style={{ animation: 'spin 10s linear infinite' }}
                            />
                          )}

                          {/* Selection ring */}
                          {isSelected && (
                            <circle r={r + 6} fill="none" stroke={cfg.color} strokeWidth="2" opacity="0.8" />
                          )}

                          {/* Main node circle */}
                          <circle
                            r={r}
                            fill={`url(#grd-${node.id})`}
                            filter={isSelected || isMission ? 'url(#glow-filter)' : undefined}
                          />

                          {/* Label */}
                          <text
                            y={-(r + 8)}
                            textAnchor="middle"
                            fontSize="9"
                            fontFamily="'Inter', sans-serif"
                            fontWeight="600"
                            fill={isSelected ? '#fff' : 'rgba(239,233,223,0.7)'}
                            letterSpacing="0.08em"
                            style={{ textTransform: 'uppercase' }}
                          >
                            {node.label}
                          </text>
                        </g>
                      );
                    })}

                    {/* State legend */}
                    <g transform={`translate(12, ${H - 80})`}>
                      {Object.entries(STATE_CONFIG).slice(0, 5).map(([state, cfg], i) => (
                        <g key={state} transform={`translate(0, ${i * 14})`}>
                          <circle cx="5" cy="4" r="4" fill={cfg.color} opacity="0.8" />
                          <text x="14" y="8" fontSize="8" fill="rgba(239,233,223,0.35)" fontFamily="'Inter', sans-serif">
                            {cfg.label}
                          </text>
                        </g>
                      ))}
                    </g>
                  </svg>
                </div>

                {/* Journey Timeline */}
                {journey?.steps && (
                  <div className="border-t border-amber-500/5 px-6 py-4 flex items-center gap-3 overflow-x-auto shrink-0">
                    <span className="text-[9px] font-mono text-amber-200/25 uppercase tracking-widest shrink-0">Timeline</span>
                    {journey.steps.map((step: any, i: number) => (
                      <div
                        key={step.id}
                        className={`shrink-0 border rounded-xl px-4 py-2.5 min-w-[120px] transition-all ${
                          step.phase === 'CURRENT'    ? 'border-amber-500/50 bg-amber-500/8'
                          : step.phase === 'COMPLETED' ? 'border-green-500/20 bg-green-500/5 opacity-60'
                          : 'border-amber-500/5 opacity-25'
                        }`}
                      >
                        <div className={`text-[8px] font-mono font-bold tracking-wider mb-1 ${
                          step.phase === 'CURRENT' ? 'text-amber-400'
                          : step.phase === 'COMPLETED' ? 'text-green-400'
                          : 'text-amber-200/30'
                        }`}>{step.phase}</div>
                        <div className="text-[10px] text-white font-medium leading-tight">{step.title}</div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              /* Learning Pack View */
              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                <div>
                  <h2 className="font-serif text-2xl text-white font-medium mb-1">Learning Pack</h2>
                  <p className="text-xs text-amber-200/40 font-mono tracking-widest uppercase">Your Adaptive Path</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Path Checklist */}
                  <div className="panel p-6 border-amber-500/10 bg-[#0d0e12] space-y-4">
                    <h3 className="text-xs font-mono text-amber-400/70 uppercase tracking-wider mb-2">Target Milestones</h3>
                    <div className="space-y-4">
                      {journey?.steps?.map((step: any, idx: number) => (
                        <div key={step.id} className="flex items-center gap-3 py-1">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center border text-xs font-mono ${
                            step.phase === 'COMPLETED' ? 'border-green-500/30 bg-green-500/10 text-green-400' :
                            step.phase === 'CURRENT' ? 'border-amber-500/40 bg-amber-500/10 text-amber-400 animate-pulse' :
                            'border-amber-500/5 bg-transparent text-amber-200/20'
                          }`}>
                            {step.phase === 'COMPLETED' ? '✓' : idx + 1}
                          </div>
                          <div>
                            <div className="text-xs text-white font-medium">{step.title}</div>
                            <span className="text-[9px] font-mono text-amber-200/30 uppercase">{step.phase}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Curated Resources */}
                  <div className="panel p-6 border-amber-500/10 bg-[#0d0e12] space-y-4">
                    <h3 className="text-xs font-mono text-amber-400/70 uppercase tracking-wider mb-2">Active Documentation</h3>
                    <div className="space-y-3">
                      <div className="border border-amber-500/10 bg-amber-500/5 p-4 rounded-xl space-y-1">
                        <div className="text-[10px] font-mono text-amber-400">REFERENCE GUIDE</div>
                        <div className="text-xs text-white font-semibold">Sensor Variance Specification Table</div>
                        <p className="text-[10px] text-amber-200/50 leading-relaxed font-light font-mono">Lookup values for standard IMU gyroscope drift offsets and temperature tuning coefficients.</p>
                      </div>
                      <div className="border border-amber-500/10 bg-amber-500/5 p-4 rounded-xl space-y-1">
                        <div className="text-[10px] font-mono text-amber-400">EQUATION BRIEF</div>
                        <div className="text-xs text-white font-semibold">1D Kalman Filter Derivation</div>
                        <p className="text-[10px] text-amber-200/50 leading-relaxed font-light font-mono">Step-by-step math for prediction covariance projection and gain update equations.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel */}
          <div className="w-80 shrink-0 border-l border-amber-500/5 flex flex-col overflow-y-auto bg-[#080910]">
            {/* Journey Progress & Stats */}
            <div className="p-5 border-b border-amber-500/5 bg-[#0b0c13]/40">
              <div className="text-[9px] font-mono text-amber-200/25 uppercase tracking-widest mb-3">JOURNEY PROGRESS</div>
              <div className="flex justify-between text-xs font-mono text-amber-200/40 mb-1.5">
                <span>Adaptive Level Progress</span>
                <span className="text-amber-400 font-bold">{journey?.progressPct || 0}%</span>
              </div>
              <div className="h-1.5 bg-amber-500/5 rounded-full overflow-hidden mb-4">
                <div className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full transition-all duration-1000" style={{ width: `${journey?.progressPct || 0}%` }} />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#0d0e12]/60 border border-green-500/10 rounded-lg p-2">
                  <div className="text-[10px] font-mono text-green-400 uppercase">Mastered</div>
                  <div className="text-base font-bold font-mono text-white mt-0.5">{journey?.conceptsMastered || 0}</div>
                </div>
                <div className="bg-[#0d0e12]/60 border border-amber-500/10 rounded-lg p-2">
                  <div className="text-[10px] font-mono text-amber-400 uppercase">Learning</div>
                  <div className="text-base font-bold font-mono text-white mt-0.5">{journey?.inProgress || 0}</div>
                </div>
                <div className="bg-[#0d0e12]/60 border border-red-500/10 rounded-lg p-2">
                  <div className="text-[10px] font-mono text-red-400 uppercase">Gaps</div>
                  <div className="text-base font-bold font-mono text-white mt-0.5">{journey?.gapsIdentified || 0}</div>
                </div>
              </div>
            </div>
            {/* Selected Node Info */}
            {selectedNode && (
              <div className="p-5 border-b border-amber-500/5">
                <div className="flex items-start justify-between mb-3">
                  <span
                    className="text-[9px] font-mono font-bold tracking-widest px-2.5 py-1 rounded-full border uppercase"
                    style={{
                      color: STATE_CONFIG[selectedNode.state]?.color || '#aaa',
                      borderColor: (STATE_CONFIG[selectedNode.state]?.color || '#aaa') + '40',
                      backgroundColor: (STATE_CONFIG[selectedNode.state]?.color || '#aaa') + '10',
                    }}
                  >
                    {STATE_CONFIG[selectedNode.state]?.label || selectedNode.state}
                  </span>
                </div>
                <h3 className="font-serif text-lg text-white font-semibold mb-1">{selectedNode.label}</h3>
                <p className="text-xs text-amber-200/50 leading-relaxed font-light">{selectedNode.sub}</p>
                {selectedNode.id === mission?.gapNode && (
                  <button
                    onClick={() => navigate('/mission')}
                    className="mt-4 w-full bg-gradient-to-r from-amber-500 to-amber-700 text-[#07080b] font-bold py-3 rounded-xl text-xs tracking-widest uppercase hover:brightness-110 transition-all"
                  >
                    Start Mission →
                  </button>
                )}
              </div>
            )}

            {/* NEXT ACTION Card */}
            {mission && (
              <div className="p-5 border-b border-amber-500/5">
                <div className="text-[9px] font-mono text-amber-400/60 tracking-[0.3em] uppercase mb-3">What Should I Do Right Now?</div>
                <h4 className="font-serif text-base text-white font-medium leading-snug mb-1">{mission.title}</h4>
                <p className="text-xs text-amber-200/40 font-light mb-1">Focus: <span className="text-amber-300">{mission.focus}</span></p>
                <p className="text-[10px] text-amber-200/30 font-mono mb-4">~{mission.recommendedMinutes} min</p>
                <button
                  onClick={() => navigate('/mission')}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-700 text-[#07080b] font-bold py-3.5 rounded-xl text-xs tracking-widest uppercase hover:brightness-110 transition-all shadow-[0_4px_20px_rgba(224,162,78,0.2)]"
                >
                  Execute Mission →
                </button>
              </div>
            )}

            {/* Active Misconceptions */}
            {misconceptions && misconceptions.length > 0 && (
              <div className="p-5 border-b border-purple-500/15 bg-purple-500/5 animate-fade-in">
                <div className="text-[9px] font-mono text-purple-400 tracking-[0.3em] uppercase mb-3 animate-pulse">⚠️ Misconception Detected</div>
                {misconceptions.map((mc: any) => (
                  <div key={mc.id} className="space-y-2">
                    <h5 className="text-white text-xs font-semibold uppercase font-mono">{mc.conceptLabel}</h5>
                    <p className="text-[11px] text-purple-200/70 font-light leading-relaxed">{mc.description}</p>
                    <div className="pt-2">
                      <button
                        onClick={() => navigate('/mission')}
                        className="w-full bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-mono py-2 rounded-lg text-[10px] tracking-widest uppercase transition-all"
                      >
                        Start Corrective Mission →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Learning DNA */}
            {learningDNA?.length > 0 && (
              <div className="p-5 border-b border-amber-500/5">
                <div className="text-[9px] font-mono text-amber-200/25 tracking-widest uppercase mb-3">Learning DNA</div>
                <div className="space-y-2">
                  {learningDNA.map((dna: any) => (
                    <div key={dna.id} className="flex items-start gap-2 text-xs text-amber-200/60 font-light leading-relaxed">
                      <span className="text-amber-500/50 mt-0.5 shrink-0">◆</span>
                      <span>{dna.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quote */}
            {quote && (
              <div className="p-5">
                <p className="text-xs italic text-amber-200/30 leading-relaxed">"{quote.text}"</p>
                <p className="text-[9px] font-mono text-amber-200/20 mt-2 text-right">— {quote.author}</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <style>{`
        @keyframes nodePulse { 0%,100% { opacity:0.12 } 50% { opacity:0.25 } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes ping { 0% { transform:scale(1);opacity:0.4 } 100% { transform:scale(2);opacity:0 } }
      `}</style>
    </div>
  );
}
