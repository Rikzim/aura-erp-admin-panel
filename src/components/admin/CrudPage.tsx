import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useTranslation } from "react-i18next";
import { sileo } from "sileo";
import {
  Pencil,
  Trash2,
  Plus,
  Loader2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Search,
  Check,
  ChevronsUpDown,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { Column, FieldDef, SelectOption } from "../../types/admin";

interface CrudPageProps<T extends { id: number | string }> {
  title: string;
  columns: Column<T>[];
  fields: FieldDef[];
  fetchAll: () => Promise<T[]>;
  onCreate: (data: Record<string, unknown>) => Promise<T>;
  onUpdate: (id: string | number, data: Record<string, unknown>) => Promise<T>;
  onDelete: (id: string | number) => Promise<unknown>;
  readOnly?: boolean;
  pageSize?: number;
}

export default function CrudPage<T extends { id: number | string }>({
  title,
  columns,
  fields,
  fetchAll,
  onCreate,
  onUpdate,
  onDelete,
  readOnly = false,
  pageSize = 10,
}: CrudPageProps<T>) {
  const { t } = useTranslation();
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | number | null>(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    fetchAll()
      .then((data) => {
        if (!ignore) setRows(data);
      })
      .catch((e: unknown) => {
        if (!ignore)
          sileo.error({
            title: t("admin.crud.loadFailed"),
            description: e instanceof Error ? e.message : undefined,
          });
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => { ignore = true; };
  }, [fetchAll, refreshKey, t]);

  const openCreate = () => {
    setEditing(null);
    setFormData({});
    setPanelOpen(true);
  };

  const openEdit = (row: T) => {
    setEditing(row);
    const data: Record<string, unknown> = {};
    for (const f of fields) {
      data[f.name] = (row as Record<string, unknown>)[f.name] ?? "";
    }
    setFormData(data);
    setPanelOpen(true);

    for (const f of fields) {
      if (f.type === "async-select" && f.loadSingleOption) {
        const rawVal = (row as Record<string, unknown>)[f.name];
        if (rawVal != null && rawVal !== "") {
          f.loadSingleOption(String(rawVal)).then((opt) => {
            if (opt) {
              setFormData((prev) => ({
                ...prev,
                [`${f.name}__label`]: opt.label,
              }));
            }
          });
        }
      }
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const cleanData = Object.fromEntries(
      Object.entries(formData).filter(([k]) => !k.endsWith("__label")),
    );
    try {
      if (editing) {
        await onUpdate(editing.id, cleanData);
      } else {
        await onCreate(cleanData);
      }
      setPanelOpen(false);
      load();
      sileo.success({
        title: t("admin.crud.successTitle"),
        description: editing
          ? t("admin.crud.updateDescription")
          : t("admin.crud.createDescription"),
      });
    } catch (e: unknown) {
      sileo.error({
        title: t("admin.crud.saveFailed"),
        description: e instanceof Error ? e.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId == null) return;
    try {
      await onDelete(deleteId);
      setDeleteId(null);
      load();
    } catch (e: unknown) {
      sileo.error({
        title: t("admin.crud.deleteFailed"),
        description: e instanceof Error ? e.message : undefined,
      });
    }
  };

  const filtered = useMemo(() => {
    if (!search) return rows;
    const s = search.toLowerCase();
    return rows.filter((row) =>
      columns.some((c) => {
        const v = (row as Record<string, unknown>)[c.key];
        return v != null && String(v).toLowerCase().includes(s);
      })
    );
  }, [rows, search, columns]);

  useEffect(() => { setCurrentPage(1); }, [search, rows.length]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const pageButtons = useMemo(() => {
    const buttons: (number | "…")[] = [];
    for (let p = 1; p <= totalPages; p++) {
      if (p === 1 || p === totalPages || Math.abs(p - safePage) <= 1) {
        buttons.push(p);
      } else if (buttons[buttons.length - 1] !== "…") {
        buttons.push("…");
      }
    }
    return buttons;
  }, [totalPages, safePage]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("common.search")}
              className="pl-9 rounded-none bg-card"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {!readOnly && (
            <Button onClick={openCreate} className="gap-2 rounded-none">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">{t("common.new")}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Main Table Card */}
      <div className="rounded-none border-none bg-card shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-sm text-muted-foreground italic">
            {t("admin.crud.noRecords")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50 border-muted">
                  {columns.map((c) => (
                    <TableHead key={c.key} className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
                      {c.label}
                    </TableHead>
                  ))}
                  {!readOnly && <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest text-muted-foreground pr-6">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((row) => (
                  <TableRow key={row.id} className="group transition-colors border-muted">
                    {columns.map((c) => (
                      <TableCell key={c.key} className="text-sm">
                        {c.render
                          ? c.render(row[c.key], row)
                          : String(row[c.key] ?? "—")}
                      </TableCell>
                    ))}
                    {!readOnly && (
                      <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-1 opacity-10 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            onClick={() => openEdit(row)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteId(row.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between py-2">
          <p className="text-xs text-muted-foreground">
            {t("admin.crud.paginationInfo", {
              from: (safePage - 1) * pageSize + 1,
              to: Math.min(safePage * pageSize, filtered.length),
              total: filtered.length,
            })}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-none border-muted"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {pageButtons.map((btn, i) =>
              btn === "…" ? (
                <span key={`ellipsis-${i}`} className="px-2 text-muted-foreground">…</span>
              ) : (
                <Button
                  key={btn}
                  variant={btn === safePage ? "default" : "outline"}
                  className={`h-8 w-8 rounded-none border-muted text-xs ${btn === safePage ? "" : "text-muted-foreground hover:bg-accent"}`}
                  onClick={() => setCurrentPage(btn)}
                >
                  {btn}
                </Button>
              )
            )}
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-none border-muted"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Side Form Sheet */}
      <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
        <SheetContent className="w-full sm:max-w-md p-0 rounded-none border-none shadow-2xl flex flex-col">
          <SheetHeader className="p-6 border-b bg-muted/20">
            <SheetTitle className="text-xl font-bold">
               {editing
                  ? t("admin.crud.editTitle", { resource: title })
                  : t("admin.crud.newTitle", { resource: title })}
            </SheetTitle>
            <SheetDescription>
                Complete current information to {editing ? 'update' : 'create'} the record.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {fields.map((f) => (
              <div key={f.name} className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block">
                    {f.label} {f.required && <span className="text-destructive font-bold">*</span>}
                </label>
                
                {f.type === "async-select" ? (
                  <AsyncCombobox
                    field={f}
                    value={String(formData[f.name] ?? "")}
                    label={String(formData[`${f.name}__label`] ?? formData[f.name] ?? "")}
                    onChange={(val, lbl) => setFormData(prev => ({
                        ...prev,
                        [f.name]: val,
                        [`${f.name}__label`]: lbl,
                    }))}
                  />
                ) : f.type === "select" ? (
                  <Select
                    value={String(formData[f.name] ?? "")}
                    onValueChange={(val) => setFormData(prev => ({ ...prev, [f.name]: val }))}
                  >
                    <SelectTrigger className="w-full rounded-none border-muted focus:ring-0">
                      <SelectValue placeholder="Select…" />
                    </SelectTrigger>
                    <SelectContent className="rounded-none border-muted">
                        {f.options?.map(opt => (
                            <SelectItem key={opt.value} value={opt.value} className="rounded-none focus:bg-accent cursor-pointer">
                                {opt.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                ) : f.type === "textarea" ? (
                  <textarea
                    className="flex min-h-[100px] w-full border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 rounded-none font-sans"
                    placeholder={f.placeholder}
                    value={String(formData[f.name] ?? "")}
                    onChange={(e) => setFormData(prev => ({ ...prev, [f.name]: e.target.value }))}
                  />
                ) : (
                  <Input
                    className="rounded-none h-10 font-sans"
                    type={f.type ?? "text"}
                    placeholder={f.placeholder}
                    value={String(formData[f.name] ?? "")}
                    onChange={(e) => setFormData(prev => ({
                        ...prev,
                        [f.name]: f.type === "number" 
                          ? (e.target.value === "" ? "" : Number(e.target.value))
                          : e.target.value,
                      }))
                    }
                  />
                )}
              </div>
            ))}
          </div>

          <SheetFooter className="p-6 border-t bg-muted/10 gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setPanelOpen(false)} className="rounded-none">
                {t("common.cancel")}
            </Button>
            <Button onClick={handleSave} disabled={saving} className="rounded-none gap-2">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? t("common.update") : t("common.create")}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Sheet */}
      <Sheet open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <SheetContent side="right" className="w-full sm:max-w-sm p-0 rounded-none border-none flex flex-col">
           <SheetHeader className="p-6 border-b bg-destructive/5">
                <SheetTitle className="text-destructive font-bold flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    {t("admin.crud.confirmDelete")}
                </SheetTitle>
           </SheetHeader>
           <div className="flex-1 p-8 space-y-4">
               <p className="text-sm text-center text-muted-foreground leading-relaxed">
                   {t("admin.crud.deleteMessage")}
               </p>
           </div>
           <SheetFooter className="p-6 border-t bg-muted/5 gap-2 sm:gap-0">
                <Button variant="ghost" onClick={() => setDeleteId(null)} className="rounded-none">
                    {t("common.cancel")}
                </Button>
                <Button variant="destructive" onClick={handleDelete} className="rounded-none gap-2">
                    <Trash2 className="h-4 w-4" />
                    {t("common.delete")}
                </Button>
           </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function AsyncCombobox({ 
  field, 
  value, 
  label, 
  onChange 
}: { 
  field: FieldDef; 
  value: string; 
  label: string; 
  onChange: (val: string, lbl: string) => void 
}) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (open && field.loadOptions) {
      setLoading(true);
      field.loadOptions(search).then((opts) => {
        setOptions(opts);
        setLoading(false);
      });
    }
  }, [open, search, field]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between rounded-none border-muted h-10 px-3 font-normal font-sans"
        >
          <span className="truncate">{value ? label : (field.placeholder ?? "Search…")}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 rounded-none border-muted" align="start">
        <Command className="rounded-none font-sans" shouldFilter={false}>
          <CommandInput 
            placeholder="Search…" 
            className="h-9 font-sans" 
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className="rounded-none">
            <CommandEmpty className="py-6 text-center text-xs text-muted-foreground font-sans italic">
                {loading ? "Searching…" : "No results found."}
            </CommandEmpty>
            <CommandGroup>
              {options.map((opt) => (
                <CommandItem
                  key={opt.value}
                  value={opt.value}
                  onSelect={() => {
                    onChange(opt.value, opt.label);
                    setOpen(false);
                  }}
                  className="rounded-none cursor-pointer font-sans"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === opt.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {opt.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
