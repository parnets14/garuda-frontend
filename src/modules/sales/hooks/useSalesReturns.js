// Data hooks for Sales Returns (goods returned by customers).
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../services";

export function useSalesReturns(params = {}) {
  return useQuery({
    queryKey: ["sales-returns", params],
    queryFn: async () => {
      const { data } = await api.get("/sales-returns", { params });
      return data.items || [];
    },
  });
}

export function useSalesReturn(id) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: ["sales-return", id],
    queryFn: async () => {
      const { data } = await api.get(`/sales-returns/${id}`);
      return data.item;
    },
  });
}

export function useNextSalesReturnNumber() {
  return useQuery({
    queryKey: ["sales-returns", "next-number"],
    queryFn: async () => {
      const { data } = await api.get("/sales-returns/next-number");
      return data.number;
    },
    staleTime: 0,
  });
}

export function useCreateSalesReturn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post("/sales-returns", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sales-returns"] });
      qc.invalidateQueries({ queryKey: ["inventory"] });
    },
  });
}

export default useSalesReturns;
