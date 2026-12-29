// Data hooks for Credit Notes (accounting document issued to customers).
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../services";

export function useCreditNotes(params = {}) {
  return useQuery({
    queryKey: ["credit-notes", params],
    queryFn: async () => {
      const { data } = await api.get("/credit-notes", { params });
      return data.items || [];
    },
  });
}

export function useCreditNote(id) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: ["credit-note", id],
    queryFn: async () => {
      const { data } = await api.get(`/credit-notes/${id}`);
      return data.item;
    },
  });
}

export function useNextCreditNoteNumber() {
  return useQuery({
    queryKey: ["credit-notes", "next-number"],
    queryFn: async () => {
      const { data } = await api.get("/credit-notes/next-number");
      return data.number;
    },
    staleTime: 0,
  });
}

export function useCreateCreditNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post("/credit-notes", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["credit-notes"] }),
  });
}

export default useCreditNotes;
