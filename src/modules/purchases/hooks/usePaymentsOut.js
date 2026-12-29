// Data hooks for Payment Out (money paid to suppliers against purchase invoices).
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../services";

export function usePaymentsOut(params = {}) {
  return useQuery({
    queryKey: ["payments-out", params],
    queryFn: async () => {
      const { data } = await api.get("/payments-out", { params });
      return data.items || [];
    },
  });
}

// A supplier's open purchase invoices (unpaid / partial) with balance due on each.
export function useSupplierOutstanding(supplierId) {
  return useQuery({
    enabled: Boolean(supplierId),
    queryKey: ["payments-out", "outstanding", supplierId],
    queryFn: async () => {
      const { data } = await api.get("/payments-out/outstanding", { params: { supplier: supplierId } });
      return { items: data.items || [], totalOutstanding: data.totalOutstanding || 0 };
    },
  });
}

// Settle a single payment across one or more of a supplier's purchase invoices.
export function useSettlePaymentOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post("/payments-out/settle", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments-out"] });
      qc.invalidateQueries({ queryKey: ["purchases"] });
    },
  });
}

export default usePaymentsOut;
