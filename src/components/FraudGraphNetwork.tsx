import React, { useState, useEffect } from 'react';
import { FraudGraphNode, FraudGraphEdge } from '../types/index';
import { Network, ShieldAlert, Cpu, AlertTriangle, Radio, Server, Phone, Landmark, MapPin } from 'lucide-react';

export const FraudGraphNetwork: React.FC = () => {
  const [nodes, setNodes] = useState<FraudGraphNode[]>([]);
  const [edges, setEdges] = useState<FraudGraphEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<FraudGraphNode | null>(null);

  useEffect(() => {
    fetch('/api/fraud-graph')
      .then(res => {
        const ct = res.headers.get('content-type');
        if (res.ok && ct && ct.includes('application/json')) {
          return res.json();
        }
        return null;
      })
      .then(data => {
        if (data?.nodes && data?.edges) {
          setNodes(data.nodes);
          setEdges(data.edges);
          setSelectedNode(data.nodes[0] || null);
        }
      })
      .catch(console.error);
  }, []);

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'PHONE_NUMBER':
        return <Phone className="w-4 h-4" />;
      case 'SIP_TRUNK':
        return <Server className="w-4 h-4" />;
      case 'VOICE_DNA_HASH':
        return <Cpu className="w-4 h-4" />;
      case 'MULE_ACCOUNT':
        return <Landmark className="w-4 h-4" />;
      case 'CELL_TOWER':
        return <Radio className="w-4 h-4" />;
      default:
        return <MapPin className="w-4 h-4" />;
    }
  };

  // Fixed visual layout positions for graph nodes
  const nodePositions: Record<string, { x: number; y: number }> = {
    'caller-mewat-01': { x: 300, y: 180 },
    'sip-trunk-alpha': { x: 120, y: 100 },
    'voice-hash-xtts-01': { x: 480, y: 80 },
    'mule-acc-01': { x: 480, y: 280 },
    'tower-deoghar': { x: 80, y: 260 },
    'target-suresh': { x: 300, y: 340 },
    'target-pooja': { x: 520, y: 180 },
    'mule-upi-02': { x: 200, y: 380 },
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm shadow-blue-500/50"></span>
          <h2 className="text-lg font-bold text-slate-100 font-sans tracking-tight">
            Graph Fraud Intelligence &amp; Cloned Voice Syndicate Topology
          </h2>
        </div>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Multi-hop correlation graph linking unauthenticated SIP proxies, Jamtara/Mewat cell tower clusters, synthetic vocoder fingerprint hashes, and mule accounts into a single national cyber defense intelligence view.
        </p>
      </div>

      {/* Interactive Visual Graph Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Graph Visualizer Panel */}
        <div className="lg:col-span-8 bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-300 uppercase tracking-wider font-semibold">
              Syndicate Cluster Map: Mewat-Jamtara Digital Arrest Gang #402
            </span>
            <span className="text-[11px] font-mono text-red-400 font-bold bg-red-950/60 px-3 py-1 rounded-full border border-red-800/80 shadow-sm">
              HIGH-CONFIDENCE EXTORTION RING
            </span>
          </div>

          {/* SVG Canvas */}
          <div className="relative w-full h-96 bg-[#0B0F17] rounded-xl border border-white/[0.08] overflow-hidden">
            <svg className="w-full h-full">
              {/* Render Edges */}
              {edges.map(edge => {
                const sourcePos = nodePositions[edge.source] || { x: 100, y: 100 };
                const targetPos = nodePositions[edge.target] || { x: 200, y: 200 };
                return (
                  <g key={edge.id}>
                    <line
                      x1={sourcePos.x}
                      y1={sourcePos.y}
                      x2={targetPos.x}
                      y2={targetPos.y}
                      stroke="#334155"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                    />
                    <circle
                      cx={(sourcePos.x + targetPos.x) / 2}
                      cy={(sourcePos.y + targetPos.y) / 2}
                      r={3}
                      fill="#ef4444"
                    />
                  </g>
                );
              })}

              {/* Render Nodes */}
              {nodes.map(node => {
                const pos = nodePositions[node.id] || { x: 200, y: 200 };
                const isSelected = selectedNode?.id === node.id;
                const isHighRisk = node.riskScore > 70;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={isSelected ? -22 : -18}
                      y={isSelected ? -22 : -18}
                      width={isSelected ? 44 : 36}
                      height={isSelected ? 44 : 36}
                      rx={8}
                      fill={isHighRisk ? '#3b0a0a' : '#111827'}
                      stroke={isSelected ? '#60a5fa' : isHighRisk ? '#ef4444' : '#3b82f6'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      className="transition-all hover:scale-105"
                    />
                    <text
                      textAnchor="middle"
                      dy={4}
                      fill="#ffffff"
                      fontSize={10}
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {node.riskScore}
                    </text>
                    <text
                      textAnchor="middle"
                      dy={32}
                      fill="#94a3b8"
                      fontSize={9}
                      fontFamily="sans-serif"
                    >
                      {node.label.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3.5 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>* Click any node to inspect risk indicators</span>
            <div className="flex items-center space-x-3">
              <span className="flex items-center gap-1.5 text-red-400"><span className="w-2 h-2 rounded-full bg-red-400"></span> Threat Node</span>
              <span className="flex items-center gap-1.5 text-blue-400"><span className="w-2 h-2 rounded-full bg-blue-400"></span> Target/Victim</span>
            </div>
          </div>
        </div>

        {/* Selected Node Details & Incident Report */}
        <div className="lg:col-span-4 space-y-6">
          {selectedNode ? (
            <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2.5 rounded-xl bg-[#0B0F17] border border-white/[0.08] text-blue-400">
                    {getNodeIcon(selectedNode.type)}
                  </div>
                  <div>
                    <h3 className="text-xs font-mono font-bold text-slate-200 uppercase">{selectedNode.type}</h3>
                    <div className="text-xs text-slate-400 font-mono">{selectedNode.id}</div>
                  </div>
                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
                  selectedNode.riskScore > 70 ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  RISK: {selectedNode.riskScore}/100
                </span>
              </div>

              <div>
                <div className="text-xs font-mono text-slate-400 mb-1">Entity Label / Identifier:</div>
                <div className="text-sm font-bold text-white font-mono bg-[#0B0F17] p-3 rounded-xl border border-white/[0.08]">
                  {selectedNode.label}
                </div>
              </div>

              <div>
                <div className="text-xs font-mono text-slate-400 mb-1">Intelligence &amp; Forensic Notes:</div>
                <p className="text-xs text-slate-300 bg-[#0B0F17] p-3.5 rounded-xl border border-white/[0.08] leading-relaxed">
                  {selectedNode.details}
                </p>
              </div>

              <div className="p-3.5 bg-red-950/30 border border-red-800/60 rounded-xl text-xs text-red-200 font-mono leading-relaxed">
                <strong>Enforcement Action:</strong> Telemetry flagged for automatic blocking across all National IMS / SIP Gateways (DOT/TRAI Compliance).
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 bg-[#111827] rounded-xl border border-white/[0.08]">
              Select a graph node to inspect forensic links.
            </div>
          )}

          {/* Known Cyber Crime Clusters in India */}
          <div className="bg-[#111827] border border-white/[0.08] rounded-xl p-5 shadow-xl shadow-black/40 space-y-3">
            <h3 className="text-xs font-mono font-semibold text-slate-200 uppercase tracking-wider">
              Monitored Indian Cybercrime Hotspots
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center p-2.5 rounded-xl bg-[#0B0F17] border border-white/[0.06]">
                <span className="text-slate-200">Mewat / Nuh Region (HR/RJ)</span>
                <span className="text-red-400 font-mono font-bold text-[11px]">84 Active Voip Trunks</span>
              </div>
              <div className="flex justify-between items-center p-2.5 rounded-xl bg-[#0B0F17] border border-white/[0.06]">
                <span className="text-slate-200">Jamtara &amp; Deoghar (JH)</span>
                <span className="text-red-400 font-mono font-bold text-[11px]">112 KYC Vishing Hubs</span>
              </div>
              <div className="flex justify-between items-center p-2.5 rounded-xl bg-[#0B0F17] border border-white/[0.06]">
                <span className="text-slate-200">Bharatpur / Alwar (RJ)</span>
                <span className="text-amber-400 font-mono font-bold text-[11px]">47 Digital Arrest Links</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
