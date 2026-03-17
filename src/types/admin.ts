import type { ReactNode } from "react";

export interface Column<T> {
  key: keyof T & string;
  label: string;
  render?: (value: T[keyof T], row: T) => ReactNode;
}

export type SelectOption = { value: string; label: string };

export interface FieldDef {
  name: string;
  label: string;
  type?:
    | "text"
    | "number"
    | "email"
    | "select"
    | "async-select"
    | "textarea"
    | "date";
  required?: boolean;
  options?: SelectOption[];
  loadOptions?: (inputValue: string) => Promise<SelectOption[]>;
  loadSingleOption?: (value: string) => Promise<SelectOption | null>;
  placeholder?: string;
}
