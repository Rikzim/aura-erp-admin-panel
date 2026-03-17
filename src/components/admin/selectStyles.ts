import type { StylesConfig, GroupBase } from "react-select";

export type SelectOption = { value: string; label: string };

export const selectStyles: StylesConfig<
  SelectOption,
  false,
  GroupBase<SelectOption>
> = {
  control: (base, state) => ({
    ...base,
    backgroundColor: "var(--admin-bg)",
    borderColor: state.isFocused
      ? "var(--admin-accent)"
      : "var(--admin-border)",
    boxShadow: state.isFocused
      ? "0 0 0 3px var(--admin-accent-rgb-15)"
      : "none",
    borderRadius: "var(--admin-radius)",
    minHeight: "36px",
    fontSize: "13px",
    fontFamily: "inherit",
    cursor: "pointer",
    "&:hover": { borderColor: "var(--admin-accent)" },
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "var(--admin-surface)",
    border: "1px solid var(--admin-border)",
    borderRadius: "var(--admin-radius)",
    boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
    zIndex: 9999,
  }),
  menuList: (base) => ({
    ...base,
    padding: "4px",
    maxHeight: "220px",
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "var(--admin-accent)"
      : state.isFocused
        ? "var(--admin-surface-hover)"
        : "transparent",
    color: state.isSelected ? "#fff" : "var(--admin-text)",
    borderRadius: 0,
    fontSize: "13px",
    fontFamily: "inherit",
    padding: "7px 10px",
    cursor: "pointer",
    "&:active": { backgroundColor: "var(--admin-accent-rgb-15)" },
  }),
  singleValue: (base) => ({
    ...base,
    color: "var(--admin-text)",
    fontSize: "13px",
  }),
  placeholder: (base) => ({
    ...base,
    color: "var(--admin-text-muted)",
    fontSize: "13px",
  }),
  input: (base) => ({
    ...base,
    color: "var(--admin-text)",
    fontSize: "13px",
    fontFamily: "inherit",
  }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  indicatorSeparator: () => ({ display: "none" }),
  dropdownIndicator: (base) => ({
    ...base,
    color: "var(--admin-text-muted)",
    padding: "0 8px",
    "&:hover": { color: "var(--admin-text)" },
  }),
  clearIndicator: (base) => ({
    ...base,
    color: "var(--admin-text-muted)",
    "&:hover": { color: "var(--admin-danger)" },
  }),
  noOptionsMessage: (base) => ({
    ...base,
    color: "var(--admin-text-muted)",
    fontSize: "13px",
  }),
};
