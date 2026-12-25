import type { Workflow } from "@/types";

export interface ValidationError { code: string; message: string; }

export const workflowValidationService = {
  validate(wf: Workflow): ValidationError[] {
    const errors: ValidationError[] = [];
    const starts = wf.nodes.filter(n => n.type === "start");
    const ends = wf.nodes.filter(n => n.type === "end");
    if (starts.length === 0) errors.push({ code: "NO_START", message: "Start tugun mavjud emas." });
    if (starts.length > 1) errors.push({ code: "MULTI_START", message: "Faqat bitta Start tugun bo'lishi mumkin." });
    if (ends.length === 0) errors.push({ code: "NO_END", message: "End tugun mavjud emas." });

    // Reachability
    if (starts.length === 1) {
      const adj = new Map<string, string[]>();
      wf.connections.forEach(c => {
        if (!adj.has(c.source)) adj.set(c.source, []);
        adj.get(c.source)!.push(c.target);
      });
      const visited = new Set<string>();
      const queue = [starts[0].id];
      while (queue.length) {
        const cur = queue.shift()!;
        if (visited.has(cur)) continue;
        visited.add(cur);
        (adj.get(cur) ?? []).forEach(n => queue.push(n));
      }
      wf.nodes.forEach(n => {
        if (!visited.has(n.id)) errors.push({ code: "UNREACHABLE", message: `Tugun yetib bo'lmaydigan: ${n.data.label}` });
      });
      const reachableEnd = ends.some(e => visited.has(e.id));
      if (!reachableEnd) errors.push({ code: "END_UNREACHABLE", message: "Start'dan End'ga yo'l yo'q." });
    }

    // Invalid connections
    wf.connections.forEach(c => {
      if (!wf.nodes.find(n => n.id === c.source)) errors.push({ code: "BAD_SOURCE", message: `Manba tugun topilmadi: ${c.source}` });
      if (!wf.nodes.find(n => n.id === c.target)) errors.push({ code: "BAD_TARGET", message: `Maqsad tugun topilmadi: ${c.target}` });
    });
    return errors;
  },
};
