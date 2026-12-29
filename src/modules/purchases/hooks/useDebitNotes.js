// Data hooks for Debit Notes (accounting document raised against suppliers).
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../services";

export function useDebitNotes(params = {}) {
  return useQuery({
    queryKey: ["debit-notes", params],
    queryFn: async () => {
      const { data } = await api.get("/debit-notes", { params });
      return data.items || [];
    },
  });
}

export function useDebitNote(id) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: ["debit-note", id],
    queryFn: async () => {
      const { data } = await api.get(`/debit-notes/${id}`);
      return data.item;
    },
  });
}

export function useNextDebitNoteNumber() {
  return useQuery({
    queryKey: ["debit-notes", "next-number"],
    queryFn: async () => {
      const { data } = await api.get("/debit-notes/next-number");
      return data.number;
    },
    staleTime: 0,
  });
}

export function useCreateDebitNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post("/debit-notes", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["debit-notes"] }),
  });
}

export default useDebitNotes;
