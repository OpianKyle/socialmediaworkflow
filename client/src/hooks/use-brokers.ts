import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertBrokerProfile } from "@shared/routes";

export function useBrokers() {
  return useQuery({
    queryKey: [api.brokers.list.path],
    queryFn: async () => {
      const res = await fetch(api.brokers.list.path);
      if (!res.ok) throw new Error("Failed to fetch brokers");
      return api.brokers.list.responses[200].parse(await res.json());
    },
  });
}

export function useBroker(id: string | number) {
  return useQuery({
    queryKey: [api.brokers.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.brokers.get.path, { id: id.toString() });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch broker");
      return api.brokers.get.responses[200].parse(await res.json());
    },
    enabled: !!id && id !== "0",
  });
}

export function useCreateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertBrokerProfile) => {
      const res = await fetch(api.brokers.createProfile.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create profile");
      return api.brokers.createProfile.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.brokers.list.path] });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertBrokerProfile>) => {
      const url = buildUrl(api.brokers.updateProfile.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return api.brokers.updateProfile.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.brokers.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.brokers.get.path, data.id] });
    },
  });
}
