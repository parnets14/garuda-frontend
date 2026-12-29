// Data hooks for Purchase Returns (goods returned to suppliers).
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../services";

export function usePurchaseReturns(params = {}) {
  return useQuery({
    queryKey: ["purchase-returns", params],
    queryFn: async () => {
      const { data } = await api.get("/purchase-returns", { params });
      return data.items || [];
    },
  });
}

export function usePurchaseReturn(id) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: ["purchase-return", id],
    queryFn: async () => {
      const { data } = await api.get(`/purchase-returns/${id}`);
      return data.item;
    },
  });
}

export function useNextPurchaseReturnNumber() {
  return useQuery({
    queryKey: ["purchase-returns", "next-number"],
    queryFn: async () => {
      const { data } = await api.get("/purchase-returns/next-number");
      return data.number;
    },
    staleTime: 0,
  });
}

export function useCreatePurchaseReturn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post("/purchase-returns", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["purchase-returns"] });
      qc.invalidateQueries({ queryKey: ["inventory"] });
    },
  });
}

export default usePurchaseReturns;
