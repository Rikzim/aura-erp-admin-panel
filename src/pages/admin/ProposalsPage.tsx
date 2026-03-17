import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../../services/api";
import { useAdminSearch } from "../../hooks/useAdminSearch";
import CrudPage from "../../components/admin/CrudPage";
import type { Column, FieldDef } from "../../types/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/* ── types ── */

interface Proposal {
    id: number;
    reference: string;
    client_id: number;
    section_id: number | null;
    status: string;
    notes: string;
    created_at: string;
    updated_at: string;
}

/* ── Proposals list page ── */

export default function ProposalsPage() {
    const { t } = useTranslation();
    const { loadSearchOptions, loadSingleOption } = useAdminSearch();

    const loadClients = (q: string) => loadSearchOptions("/clients", q);
    const loadSingleClient = (id: string) => loadSingleOption("/clients", id);
    const loadSections = (q: string) => loadSearchOptions("/sections", q);
    const loadSingleSection = (id: string) => loadSingleOption("/sections", id);

    const columns: Column<Proposal>[] = [
        { key: "id", label: t("admin.proposals.id") },
        { key: "reference", label: t("admin.proposals.reference"), render: (v) => <span className="font-mono text-xs font-bold">{String(v)}</span> },
        { key: "client_id", label: t("admin.proposals.client") },
        {
            key: "status",
            label: t("admin.proposals.status"),
            render: (v) => (
                <Badge variant="outline" className={`rounded-none text-[10px] uppercase tracking-tighter font-bold ${
                    v === 'draft' ? 'bg-slate-500/5 text-slate-600 border-slate-200' :
                    v === 'pending' ? 'bg-amber-500/5 text-amber-600 border-amber-200' :
                    v === 'approved' ? 'bg-emerald-500/5 text-emerald-600 border-emerald-200' :
                    v === 'rejected' ? 'bg-rose-500/5 text-rose-600 border-rose-200' : ''
                }`}>
                    {String(v)}
                </Badge>
            ),
        },
        {
            key: "created_at",
            label: t("admin.proposals.created"),
            render: (v) => <span className="text-xs text-muted-foreground">{new Date(String(v)).toLocaleDateString()}</span>,
        },
        {
            key: "id" as keyof Proposal,
            label: t("admin.proposals.items"),
            render: (_v, row) => <ItemsLink id={row.id} />,
        },
    ];

    const fields: FieldDef[] = [
        {
            name: "reference",
            label: t("admin.proposals.reference"),
            required: true,
        },
        {
            name: "client_id",
            label: t("admin.proposals.client"),
            type: "async-select",
            required: true,
            placeholder: t("admin.proposals.searchClient"),
            loadOptions: loadClients,
            loadSingleOption: loadSingleClient,
        },
        {
            name: "section_id",
            label: t("admin.proposals.section"),
            type: "async-select",
            placeholder: t("admin.proposals.searchSection"),
            loadOptions: loadSections,
            loadSingleOption: loadSingleSection,
        },
        {
            name: "status",
            label: t("admin.proposals.status"),
            type: "select",
            required: true,
            options: [
                { value: "draft", label: t("admin.proposals.statusDraft") },
                { value: "pending", label: t("admin.proposals.statusPending") },
                {
                    value: "approved",
                    label: t("admin.proposals.statusApproved"),
                },
                {
                    value: "rejected",
                    label: t("admin.proposals.statusRejected"),
                },
            ],
        },
        { name: "notes", label: t("admin.proposals.notes"), type: "textarea" },
    ];

    return (
        <CrudPage<Proposal>
            title={t("admin.proposals.title")}
            columns={columns}
            fields={fields}
            fetchAll={() => api.get<Proposal[]>("/proposals")}
            onCreate={(data) => api.post<Proposal>("/proposals", data)}
            onUpdate={(id, data) => api.put<Proposal>(`/proposals/${id}`, data)}
            onDelete={(id) => api.del(`/proposals/${id}`)}
        />
    );
}

function ItemsLink({ id }: { id: number }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    return (
        <Button
            variant="outline"
            size="sm"
            className="h-7 text-[10px] rounded-none uppercase font-bold tracking-tighter"
            onClick={(e) => {
                e.stopPropagation();
                navigate(`/admin/proposals/${id}/items`);
            }}
        >
            {t("admin.proposals.viewItems")}
        </Button>
    );
}

