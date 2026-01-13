import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertLead } from "@shared/routes";

export function useLeads() {
  return useQuery({
    queryKey: [api.leads.list.path],
    queryFn: async () => {
      const res = await fetch(api.leads.list.path);
      if (!res.ok) throw new Error("Failed to fetch leads");
      return api.leads.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertLead) => {
      const res = await fetch(api.leads.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create lead");
      return api.leads.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leads.list.path] });
    },
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "New" | "Contacted" | "In Progress" | "Converted" | "Lost" }) => {
      const url = buildUrl(api.leads.updateStatus.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return api.leads.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leads.list.path] });
    },
  });
}

export function useLeadNotes(leadId: number) {
  return useQuery({
    queryKey: [api.leads.getNotes.path, leadId],
    queryFn: async () => {
      const url = buildUrl(api.leads.getNotes.path, { id: leadId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch notes");
      return api.leads.getNotes.responses[200].parse(await res.json());
    },
    enabled: !!leadId,
  });
}

export function useAddLeadNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ leadId, content }: { leadId: number; content: string }) => {
      const url = buildUrl(api.leads.addNote.path, { id: leadId });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Failed to add note");
      return api.leads.addNote.responses[201].parse(await res.json());
    },
    onSuccess: (_, { leadId }) => {
      queryClient.invalidateQueries({ queryKey: [api.leads.getNotes.path, leadId] });
    },
  });
}
