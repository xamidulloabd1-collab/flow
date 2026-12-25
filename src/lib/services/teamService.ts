import { db } from "@/lib/db/schema";
import { uid } from "@/lib/utils/id";
import type { TeamMember } from "@/types";

export const teamService = {
  listByWorkspace: (workspaceId: string) => db.teamMembers.where("workspaceId").equals(workspaceId).toArray(),
  async create(input: Partial<TeamMember> & { workspaceId: string }): Promise<TeamMember> {
    const m: TeamMember = {
      id: uid("mem"),
      workspaceId: input.workspaceId,
      name: input.name ?? "Yangi a'zo",
      role: input.role ?? "member",
      avatar: input.avatar ?? "👤",
      email: input.email ?? "demo@flowdesk.local",
      department: input.department ?? "General",
      skills: input.skills ?? [],
      active: input.active ?? true,
    };
    await db.teamMembers.add(m);
    return m;
  },
  async update(id: string, patch: Partial<TeamMember>) { await db.teamMembers.update(id, patch); },
  async remove(id: string) { await db.teamMembers.delete(id); },
};
