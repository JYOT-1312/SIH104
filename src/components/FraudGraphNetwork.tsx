import React, { useState, useEffect, useRef } from 'react';
import { FraudGraphNode, FraudGraphEdge } from '../types/index';
import { Network, ShieldAlert, Cpu, AlertTriangle, Radio, Server, Phone, Landmark, MapPin, Activity, ShieldCheck, ArrowRight } from 'lucide-react';

interface VisualNode extends FraudGraphNode {
  baseX: number;
  baseY: number;
  currentX: number;
  currentY: number;
  phaseOffset: number;
  radius: number;
}

const FALLBACK_NODES: FraudGraphNode[] = [
  { id: 'caller-mewat-01', label: '+91 22 2282 3400 (Spoofed CBI)', type: 'PHONE_NUMBER', riskScore: 98, details: 'Linked to 142 reported Digital Arrest extortion calls originating from Mewat/Jamtara VoIP clusters' },
  { id: 'sip-trunk-alpha', label: 'SIP Gateway 45.118.132.19', type: 'SIP_TRUNK', riskScore: 95, details: 'Rerouted unauthenticated VoIP traffic into domestic telco lines without P-Asserted-Identity' },
  { id: 'voice-hash-xtts-01', label: 'XTTS-v2 Vocoder Hash #9981', type: 'VOICE_DNA_HASH', riskScore: 94, details: 'Identical 192-dim vocoder phase signature across 8 CEO RTGS and executive wire fraud attempts' },
  { id: 'mule-acc-01', label: 'Mule Bank A/C: HDFC 5010049281', type: 'MULE_ACCOUNT', riskScore: 99, details: 'Recipient account in 3 cyber extortion cases (Deoghar cluster), rapid layer-2 exfiltration' },
  { id: 'tower-deoghar', label: 'Cell Tower #DEO-881 (Jamtara)', type: 'CELL_TOWER', riskScore: 89, details: 'High volume of short-duration outgoing vishing calls with randomized IMEIs' },
  { id: 'target-suresh', label: '+91 98201 54321 (Suresh Menon)', type: 'PHONE_NUMBER', riskScore: 12, details: 'Target Victim - Senior Citizen, Bangalore. Targeted with simulated CBI cyber arrest notice' },
  { id: 'target-pooja', label: '+91 97170 33211 (Pooja Iyer)', type: 'PHONE_NUMBER', riskScore: 10, details: 'Target Victim - Corporate Treasury Head, Apex FinTech India. Targeted with CEO voice clone' },
  { id: 'mule-upi-02', label: 'UPI: gov.clearance.escrow@icici', type: 'MULE_ACCOUNT', riskScore: 97, details: 'Impersonating Supreme Court / Judicial escrow account for immediate clearance' }
];

const FALLBACK_EDGES: FraudGraphEdge[] = [
  { id: 'e1', source: 'caller-mewat-01', target: 'target-suresh', label: 'Simulated Digital Arrest Call', threatType: 'Extortion Attempt', timestamp: '10:14 AM' },
  { id: 'e2', source: 'sip-trunk-alpha', target: 'caller-mewat-01', label: 'Injected Spoofed Caller ID', threatType: 'Protocol Spoofing', timestamp: '10:14 AM' },
  { id: 'e3', source: 'caller-mewat-01', target: 'voice-hash-xtts-01', label: 'Generated via XTTS-v2 Engine', threatType: 'Deepfake Synthesis', timestamp: '10:14 AM' },
  { id: 'e4', source: 'caller-mewat-01', target: 'mule-acc-01', label: 'Demanded Wire Transfer', threatType: 'Money Mule Exfiltration', timestamp: '10:18 AM' },
  { id: 'e5', source: 'tower-deoghar', target: 'sip-trunk-alpha', label: 'Originating Signal Relay', threatType: 'Network Routing', timestamp: '10:10 AM' },
  { id: 'e6', source: 'caller-mewat-01', target: 'mule-upi-02', label: 'Secondary Escrow Demand', threatType: 'UPI Extortion', timestamp: '10:20 AM' }
];

export const FraudGraphNetwork: React.FC = () => {
  const [nodes, setNodes] = useState<FraudGraphNode[]>(FALLBACK_NODES);
  const [edges, setEdges] = useState<FraudGraphEdge[]>(FALLBACK_EDGES);
  const [selectedNode, setSelectedNode] = useState<FraudGraphNode | null>(FALLBACK_NODES[0]);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const visualNodesRef = useRef<VisualNode[]>([]);
  const draggingNodeRef = useRef<VisualNode | null>(null);
  const mousePosRef = useRef<{ x: number; y: number } | null>(null);
  const hoveredNodeRef = useRef<VisualNode | null>(null);

  // Default seed layout for 8 syndicate entities
  const initialEntityPositions: Record<string, { x: number; y: number }> = {
    'caller-mewat-01': { x: 360, y: 190 }, // Flagged High-confidence threat node
    'sip-trunk-alpha': { x: 170, y: 110 },
    'voice-hash-xtts-01': { x: 530, y: 100 },
    'mule-acc-01': { x: 530, y: 280 },
    'tower-deoghar': { x: 130, y: 270 },
    'target-suresh': { x: 360, y: 350 },
    'target-pooja': { x: 580, y: 200 },
    'mule-upi-02': { x: 230, y: 370 },
  };

  useEffect(() => {
    // Initialize visual nodes immediately from fallback
    const initVNodes = (nodeList: FraudGraphNode[]) => {
      return nodeList.map((n: FraudGraphNode, idx: number) => {
        const seed = initialEntityPositions[n.id] || { x: 200 + (idx % 3) * 160, y: 120 + Math.floor(idx / 3) * 120 };
        return {
          ...n,
          baseX: seed.x,
          baseY: seed.y,
          currentX: seed.x,
          currentY: seed.y,
          phaseOffset: idx * 0.9,
          radius: n.riskScore > 90 ? 24 : n.riskScore > 70 ? 20 : 18,
        };
      });
    };

    visualNodesRef.current = initVNodes(FALLBACK_NODES);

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
          setSelectedNode(data.nodes[0] || FALLBACK_NODES[0]);
          visualNodesRef.current = initVNodes(data.nodes);
        }
      })
      .catch(() => {
        // Safe fallback already set
      });
  }, []);

  // Force-directed / harmonic animation loop with hover glow & interactive effects
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let startTime = performance.now();

    const render = (currentTime: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const t = (currentTime - startTime) * 0.0015;

      ctx.fillStyle = '#050B14';
      ctx.fillRect(0, 0, w, h);

      // Draw background cyber grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 35) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 35) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const vNodes = visualNodesRef.current;
      if (vNodes.length === 0) {
        animRef.current = requestAnimationFrame(render);
        return;
      }

      // Update positions with gentle harmonic drifting unless dragged
      vNodes.forEach(node => {
        if (draggingNodeRef.current?.id === node.id && mousePosRef.current) {
          node.currentX = mousePosRef.current.x;
          node.currentY = mousePosRef.current.y;
        } else {
          const oscX = Math.sin(t * 0.9 + node.phaseOffset) * 12 + Math.cos(t * 0.4 + node.phaseOffset * 2) * 5;
          const oscY = Math.cos(t * 0.7 + node.phaseOffset) * 10 + Math.sin(t * 0.5 + node.phaseOffset * 1.5) * 4;
          node.currentX = node.baseX + oscX;
          node.currentY = node.baseY + oscY;
        }
      });

      const currentHoveredId = hoveredNodeRef.current?.id;

      // 1. Draw connecting edges
      edges.forEach((edge, edgeIdx) => {
        const source = vNodes.find(n => n.id === edge.source);
        const target = vNodes.find(n => n.id === edge.target);
        if (!source || !target) return;

        const isHighThreatEdge = source.riskScore > 70 || target.riskScore > 70;
        const isConnectedToSelected = selectedNode && (source.id === selectedNode.id || target.id === selectedNode.id);
        const isConnectedToHovered = currentHoveredId && (source.id === currentHoveredId || target.id === currentHoveredId);

        // Line
        ctx.beginPath();
        ctx.moveTo(source.currentX, source.currentY);
        ctx.lineTo(target.currentX, target.currentY);
        
        if (isConnectedToHovered || isConnectedToSelected) {
          ctx.strokeStyle = isHighThreatEdge ? 'rgba(239, 68, 68, 0.85)' : 'rgba(56, 189, 248, 0.85)';
          ctx.lineWidth = 2.4;
        } else {
          ctx.strokeStyle = isHighThreatEdge ? 'rgba(239, 68, 68, 0.35)' : 'rgba(56, 189, 248, 0.25)';
          ctx.lineWidth = isHighThreatEdge ? 1.5 : 1.2;
        }

        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated traveling packet pulse
        const packetProgress = (t * 0.8 + edgeIdx * 0.25) % 1;
        const packetX = source.currentX + (target.currentX - source.currentX) * packetProgress;
        const packetY = source.currentY + (target.currentY - source.currentY) * packetProgress;

        ctx.beginPath();
        ctx.arc(packetX, packetY, isConnectedToHovered ? 4 : 3, 0, Math.PI * 2);
        ctx.fillStyle = isHighThreatEdge ? '#ef4444' : '#38bdf8';
        ctx.shadowColor = isHighThreatEdge ? '#ef4444' : '#38bdf8';
        ctx.shadowBlur = isConnectedToHovered ? 12 : 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // 2. Draw circular nodes
      vNodes.forEach(node => {
        const isSelected = selectedNode?.id === node.id;
        const isHovered = currentHoveredId === node.id;
        const isPrimaryThreat = node.riskScore >= 95; // Flagged Mewat threat actor
        const isThreat = node.riskScore > 70;

        const effectiveRadius = isHovered ? node.radius + 3 : node.radius;

        // Flagged High-Confidence Threat Node Pulsing Red Rings
        if (isPrimaryThreat) {
          const pulse1 = (t * 22) % 36;
          const alpha1 = Math.max(0, 1 - pulse1 / 36);
          ctx.beginPath();
          ctx.arc(node.currentX, node.currentY, effectiveRadius + pulse1, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(239, 68, 68, ${alpha1 * 0.7})`;
          ctx.lineWidth = 2;
          ctx.stroke();

          const pulse2 = ((t * 22) + 18) % 36;
          const alpha2 = Math.max(0, 1 - pulse2 / 36);
          ctx.beginPath();
          ctx.arc(node.currentX, node.currentY, effectiveRadius + pulse2, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(239, 68, 68, ${alpha2 * 0.5})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Hover glowing outer halo
        if (isHovered && !isSelected) {
          ctx.beginPath();
          ctx.arc(node.currentX, node.currentY, effectiveRadius + 8, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Selection ring
        if (isSelected) {
          ctx.beginPath();
          ctx.arc(node.currentX, node.currentY, effectiveRadius + 6, 0, Math.PI * 2);
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Base Node Circle
        ctx.beginPath();
        ctx.arc(node.currentX, node.currentY, effectiveRadius, 0, Math.PI * 2);
        ctx.fillStyle = isPrimaryThreat ? '#3b0a0a' : isThreat ? '#1f1315' : '#0c1a2e';
        ctx.fill();

        ctx.strokeStyle = isHovered ? '#ffffff' : isPrimaryThreat ? '#ef4444' : isThreat ? '#f43f5e' : '#38bdf8';
        ctx.lineWidth = isSelected ? 3 : isHovered ? 3 : isPrimaryThreat ? 2.5 : 2;
        ctx.shadowColor = isHovered ? '#60a5fa' : isPrimaryThreat ? 'rgba(239, 68, 68, 0.8)' : isThreat ? 'rgba(244, 63, 94, 0.5)' : 'rgba(56, 189, 248, 0.5)';
        ctx.shadowBlur = isHovered ? 18 : isPrimaryThreat ? 12 : 6;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Center Risk Score Text
        ctx.fillStyle = '#ffffff';
        ctx.font = isHovered ? 'bold 12px monospace' : 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${node.riskScore}`, node.currentX, node.currentY);

        // Node Label Pill underneath
        const labelText = node.label.split(' ')[0];
        ctx.font = '10px sans-serif';
        const textWidth = ctx.measureText(labelText).width;
        
        ctx.fillStyle = isHovered ? 'rgba(15, 23, 42, 0.95)' : 'rgba(11, 15, 23, 0.85)';
        ctx.fillRect(node.currentX - textWidth / 2 - 4, node.currentY + effectiveRadius + 4, textWidth + 8, 14);
        ctx.strokeStyle = isHovered ? 'rgba(96, 165, 250, 0.6)' : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(node.currentX - textWidth / 2 - 4, node.currentY + effectiveRadius + 4, textWidth + 8, 14);

        ctx.fillStyle = isHovered ? '#ffffff' : isThreat ? '#fca5a5' : '#93c5fd';
        ctx.textBaseline = 'top';
        ctx.fillText(labelText, node.currentX, node.currentY + effectiveRadius + 5);

        // Primary threat banner badge
        if (isPrimaryThreat) {
          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 8px monospace';
          ctx.fillText('▲ PRIMARY THREAT', node.currentX, node.currentY - effectiveRadius - 8);
        }
      });

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [edges, selectedNode]);

  // Handle canvas mouse interaction (click to select, drag to reposition, hover feedback)
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const clicked = visualNodesRef.current.find(node => {
      const dist = Math.hypot(node.currentX - x, node.currentY - y);
      return dist <= node.radius + 10;
    });

    if (clicked) {
      setSelectedNode(clicked);
      draggingNodeRef.current = clicked;
      mousePosRef.current = { x, y };
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    // Detect hovered node
    const hovered = visualNodesRef.current.find(node => {
      const dist = Math.hypot(node.currentX - x, node.currentY - y);
      return dist <= node.radius + 10;
    });

    if (hovered) {
      canvas.style.cursor = 'pointer';
      hoveredNodeRef.current = hovered;
      setHoveredNodeId(hovered.id);
    } else {
      canvas.style.cursor = draggingNodeRef.current ? 'grabbing' : 'default';
      hoveredNodeRef.current = null;
      setHoveredNodeId(null);
    }

    if (draggingNodeRef.current) {
      mousePosRef.current = { x, y };
    }
  };

  const handleCanvasMouseUp = () => {
    if (draggingNodeRef.current && mousePosRef.current) {
      draggingNodeRef.current.baseX = mousePosRef.current.x;
      draggingNodeRef.current.baseY = mousePosRef.current.y;
    }
    draggingNodeRef.current = null;
    mousePosRef.current = null;
  };

  const handleCanvasMouseLeave = () => {
    hoveredNodeRef.current = null;
    setHoveredNodeId(null);
    draggingNodeRef.current = null;
  };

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
            <span className="text-[11px] font-mono text-red-400 font-bold bg-red-950/60 px-3 py-1 rounded-full border border-red-800/80 shadow-sm animate-pulse flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              HIGH-CONFIDENCE EXTORTION RING
            </span>
          </div>

          {/* Interactive Force-Directed Canvas with Initializing Skeleton */}
          <div className="relative w-full h-96 bg-[#050B14] rounded-xl border border-white/[0.08] overflow-hidden">
            {isLoading && (
              <div className="absolute inset-0 bg-[#050B14]/95 backdrop-blur-xs flex flex-col items-center justify-center z-10 font-mono text-xs text-blue-400 gap-3">
                <Activity className="w-6 h-6 animate-spin text-blue-400" />
                <span>Initializing Syndicate Cluster Map &amp; Neural Graph Topology...</span>
              </div>
            )}

            <canvas
              ref={canvasRef}
              width={720}
              height={384}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseLeave}
              className="w-full h-full block select-none"
            />

            {hoveredNodeId && (
              <div className="absolute bottom-3 left-3 bg-[#0B0F17]/90 border border-blue-500/40 px-3 py-1.5 rounded-lg text-xs font-mono text-blue-200 pointer-events-none flex items-center gap-1.5 shadow-lg backdrop-blur-xs">
                <span>Click node to isolate entity intelligence &amp; links</span>
                <ArrowRight className="w-3 h-3 text-blue-400" />
              </div>
            )}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
            <span>* Hover or click any node to isolate entity intelligence and forensic evidence</span>
            <div className="flex items-center space-x-3">
              <span className="flex items-center gap-1.5 text-red-400"><span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span> Flagged Origin (Pulsing)</span>
              <span className="flex items-center gap-1.5 text-rose-400"><span className="w-2 h-2 rounded-full bg-rose-400"></span> Threat Node</span>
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

