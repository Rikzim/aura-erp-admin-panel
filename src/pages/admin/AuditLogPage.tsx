import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Search, History } from "lucide-react";

import { api } from "../../services/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

interface AuditEntry {
  id: number;
  user_id: number | null;
  entity_type: string;
  entity_id: number;
  action: string;
  old_value: unknown;
  new_value: unknown;
  created_at: string;
}

export default function AuditLogPage() {
  const { t } = useTranslation();
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get<AuditEntry[]>("/audit-log?limit=200")
      .then(setEntries)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!search) return entries;
    const s = search.toLowerCase();
    return entries.filter((e) =>
      e.entity_type.toLowerCase().includes(s) ||
      e.action.toLowerCase().includes(s) ||
      String(e.entity_id).includes(s)
    );
  }, [entries, search]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight">{t("admin.auditLog.title")}</h1>
            <p className="text-sm text-muted-foreground italic">System-wide traceability and change history.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("admin.auditLog.filter")}
            className="pl-9 rounded-none bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card className="rounded-none border-none shadow-sm overflow-hidden">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-muted-foreground italic">
               <History className="h-8 w-8 opacity-20" />
               <p className="text-sm">{t("admin.auditLog.noEntries")}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50 border-muted">
                    <TableHead className="w-[80px] text-[10px] uppercase font-bold tracking-widest">ID</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">{t("admin.auditLog.entity")}</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">{t("admin.auditLog.action")}</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Changes</TableHead>
                    <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest pr-6">{t("admin.auditLog.date")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((e) => (
                    <TableRow key={e.id} className="border-muted hover:bg-muted/30">
                      <TableCell className="font-mono text-[11px] text-muted-foreground">#{e.id}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                            <span className="text-xs font-bold uppercase tracking-tight text-foreground">{e.entity_type}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">ID: {e.entity_id}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`rounded-none text-[10px] uppercase tracking-tighter border-muted font-bold ${
                            e.action === 'create' ? 'bg-emerald-500/5 text-emerald-600 border-emerald-200' :
                            e.action === 'update' ? 'bg-cyan-500/5 text-cyan-600 border-cyan-200' :
                            e.action === 'delete' ? 'bg-rose-500/5 text-rose-600 border-rose-200' : ''
                        }`}>
                          {e.action}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-2 max-w-md py-2">
                           {e.old_value && (
                               <div className="flex flex-col gap-1">
                                   <span className="text-[9px] uppercase font-bold text-muted-foreground/60 italic">Previous</span>
                                   <pre className="text-[10px] font-mono bg-muted/40 p-2 border border-muted overflow-x-auto whitespace-pre-wrap max-h-24">
                                       {JSON.stringify(e.old_value as any, null, 2)}
                                   </pre>
                               </div>
                           )}
                           {e.new_value && (
                               <div className="flex flex-col gap-1">
                                   <span className="text-[9px] uppercase font-bold text-cyan-600/60 italic">Current</span>
                                   <pre className="text-[10px] font-mono bg-cyan-500/[0.03] p-2 border border-cyan-100 overflow-x-auto whitespace-pre-wrap max-h-24">
                                       {JSON.stringify(e.new_value as any, null, 2)}
                                   </pre>
                               </div>
                           )}
                           {!e.old_value && !e.new_value && <span className="text-xs text-muted-foreground italic">—</span>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-[11px] text-muted-foreground pr-6">
                        {new Date(e.created_at).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

