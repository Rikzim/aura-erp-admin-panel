import { useCallback } from "react";
import { api } from "../services/api";
import type { SelectOption } from "../types/admin";

export function useAdminSearch() {
  const loadSearchOptions = useCallback(
    async (
      endpoint: string,
      inputValue: string,
      labelKey: string = "name",
    ): Promise<SelectOption[]> => {
      const params = new URLSearchParams({ q: inputValue, limit: "25" });
      const results = await api.get<any[]>(`${endpoint}/search?${params}`);
      return results.map((item) => ({
        value: String(item.id),
        label: String(item[labelKey]),
      }));
    },
    [],
  );

  const loadSingleOption = useCallback(
    async (
      endpoint: string,
      value: string,
      labelKey: string = "name",
    ): Promise<SelectOption | null> => {
      try {
        const item = await api.get<any>(`${endpoint}/${value}`);
        return { value: String(item.id), label: String(item[labelKey]) };
      } catch {
        return null;
      }
    },
    [],
  );

  return { loadSearchOptions, loadSingleOption };
}
