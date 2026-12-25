"use client";
import { useCallback, useState } from "react";
import { ReactFlow, Background, Controls, MiniMap, addEdge, useNodesState, useEdgesState,
  type Node, type Edge, type Connection } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db/schema";
import { useAppStore } from "@/store/appStore";
import { workflowService } from "@/lib/services/workflowService";
import { workflowValidationService } from "@/lib/services/workflowValidationService";
import { workflowExecutionService } from "@/lib/services/workflowExecutionService";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/store/toastStore";
import type { WorkflowNode, Workflow, WorkflowExecution } from "@/types";
import { uid } from "@/lib/utils/id";
import { Play, Save, AlertTriangle } from "lucide-react";

const nodeColors: Record<string, string> = {
  start: "#3DDC97", task: "#7C5CFF", approval: "#FF7A45",
  condition: "#FFD166", delay: "#4F9DFF", notification: "#FF3D71", end: "#22C55E",
};

function FlowNode({ data }: { data: { label: string; type: string } }) {
  return (
    <div className="px-3 py-2 rounded-lg border-2 bg-graphite text-warmwhite text-xs font-medium"
      style={{ borderColor: nodeColors[data.type] ?? "#fff", minWidth: 120 }}>
      <div className="text-[10px] uppercase tracking-wider opacity-60">{data.type}</div>
      <div>{data.label}</div>
    </div>
  );
}
const nodeTypes = { default: FlowNode };

export default function WorkflowStudioPage() {
  const wsId = useAppStore(s => s.currentWorkspaceId);
  const workflows = useLiveQuery(() => wsId ? db.workflows.where("workspaceId").equals(wsId).toArray() : [], [wsId]) ?? [];
  const [selectedId, setSelectedId] = useState<string>("");
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [wfName, setWfName] = useState("Yangi workflow");
  const [simOpen, setSimOpen] = useState(false);
  const [simInput, setSimInput] = useState('{"days":"7"}');
  const [simResult, setSimResult] = useState<WorkflowExecution | null>(null);

  const onConnect = useCallback((c: Connection) => {
    setEdges(eds => addEdge({ ...c, id: uid("e") }, eds));
  }, [setEdges]);

  function loadWorkflow(id: string) {
    setSelectedId(id);
    const wf = workflows.find(w => w.id === id);
    if (!wf) return;
    setWfName(wf.name);
    setNodes(wf.nodes.map(n => ({ id: n.id, position: n.position, data: { ...n.data, type: n.type }, type: "default" })));
    setEdges(wf.connections.map(c => ({ id: c.id, source: c.source, target: c.target, sourceHandle: c.sourceHandle, type: "smoothstep" })));
  }

  function addNode(type: WorkflowNode["type"], label: string) {
    const id = uid("n");
    setNodes(ns => [...ns, { id, position: { x: Math.random() * 400 + 100, y: Math.random() * 200 + 100 }, data: { label, type } }]);
  }

  function buildWorkflow(): Workflow {
    return {
      id: selectedId || uid("wf"),
      workspaceId: wsId ?? "",
      name: wfName, description: "",
      nodes: nodes.map(n => ({
        id: n.id, type: (n.data as { type?: string }).type as WorkflowNode["type"] ?? "task",
        position: n.position, data: { label: String(n.data.label ?? ""), config: {} },
      })),
      connections: edges.map(e => ({ id: e.id, source: e.source, target: e.target, sourceHandle: e.sourceHandle ?? undefined })),
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
  }

  async function save() {
    if (!wsId) return;
    const wf = buildWorkflow();
    const errors = workflowValidationService.validate(wf);
    if (errors.length > 0) {
      toast("Validatsiya: " + errors[0].message);
      return;
    }
    if (selectedId) await workflowService.update(selectedId, wf);
    else { const created = await workflowService.create(wf); setSelectedId(created.id); }
    toast("Workflow saqlandi");
  }

  async function simulate() {
    if (!wsId) return;
    const wf = buildWorkflow();
    const errors = workflowValidationService.validate(wf);
    if (errors.length > 0) { toast("Validatsiya: " + errors[0].message); return; }
    try {
      const input = JSON.parse(simInput) as Record<string, string>;
      const res = await workflowExecutionService.simulate(wf, input);
      setSimResult(res);
    } catch (e) {
      toast("Xato: " + (e instanceof Error ? e.message : "noma'lum"));
    }
  }

  if (!wsId) return <div className="text-white/60">Ish maydoni tanlanmagan.</div>;

  return (
    <div className="h-[calc(100vh-7rem)] flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold">Workflow Studio</h1>
        <select value={selectedId} onChange={e => loadWorkflow(e.target.value)}
          className="bg-graphite border border-white/10 rounded-lg px-3 py-1.5 text-sm">
          <option value="">— Yangi —</option>
          {workflows.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <input value={wfName} onChange={e => setWfName(e.target.value)}
          className="bg-graphite border border-white/10 rounded-lg px-3 py-1.5 text-sm" placeholder="Workflow nomi" />
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setSimOpen(true)}><Play size={14} className="mr-1" /> Simulyatsiya</Button>
          <Button size="sm" onClick={save}><Save size={14} className="mr-1" /> Saqlash</Button>
        </div>
      </div>

      <div className="flex gap-1 flex-wrap">
        {(["start", "task", "approval", "condition", "delay", "notification", "end"] as const).map(tp => (
          <button key={tp} onClick={() => addNode(tp, tp.charAt(0).toUpperCase() + tp.slice(1))}
            className="text-xs px-3 py-1 rounded border"
            style={{ borderColor: nodeColors[tp], color: nodeColors[tp] }}>+ {tp}</button>
        ))}
      </div>

      <div className="flex-1 bg-graphite/30 rounded-2xl overflow-hidden border border-white/10">
        <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
          onConnect={onConnect} nodeTypes={nodeTypes} fitView
          proOptions={{ hideAttribution: true }}>
          <Background color="#ffffff11" gap={20} />
          <Controls />
          <MiniMap nodeColor={(n) => nodeColors[(n.data as { type?: string }).type ?? "task"] ?? "#7C5CFF"} pannable />
        </ReactFlow>
      </div>

      <Modal open={simOpen} onClose={() => { setSimOpen(false); setSimResult(null); }} title="Workflow simulyatsiyasi">
        <div className="space-y-3">
          <div>
            <label className="text-xs text-white/60">Trigger ma&apos;lumotlari (JSON)</label>
            <textarea value={simInput} onChange={e => setSimInput(e.target.value)}
              className="w-full bg-ink border border-white/10 rounded-lg px-3 py-2 text-sm font-mono h-24 mt-1" />
          </div>
          <Button onClick={simulate} className="w-full">Simulyatsiyani ishga tushirish</Button>
          {simResult && (
            <div className="max-h-64 overflow-y-auto space-y-2 mt-3">
              {simResult.steps.map((s, i) => (
                <div key={i} className="bg-ink border border-white/10 rounded-lg p-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-mint" />
                    <span className="font-semibold text-warmwhite">{s.label}</span>
                    <span className="text-white/40 uppercase text-[10px]">{s.nodeType}</span>
                  </div>
                  <div className="text-white/60 mt-1">{s.detail}</div>
                </div>
              ))}
              <div className="text-xs text-mint flex items-center gap-1"><AlertTriangle size={12} /> Simulyatsiya tugadi — barcha harakatlar simulyatsiya sifatida belgilangan.</div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
