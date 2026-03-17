import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../../services/api";
import { useAdminSearch } from "../../hooks/useAdminSearch";
import CrudPage from "../../components/admin/CrudPage";
import type { Column, FieldDef } from "../../types/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/* ── types ── */

interface Order {
    id: number;
    reference: string;
    proposal_id: number | null;
    client_id: number;
    section_id: number | null;
    status: string;
    due_date: string | null;
    created_at: string;
    updated_at: string;
}

/* ── Orders list page ── */

export default function OrdersPage() {
    const { t } = useTranslation();

    const { loadSearchOptions, loadSingleOption } = useAdminSearch();

    const loadProposalOptions = (q: string) => loadSearchOptions("/proposals", q, "reference");
    const loadSingleProposal = (id: string) => loadSingleOption("/proposals", id, "reference");
    const loadClientOptions = (q: string) => loadSearchOptions("/clients", q);
    const loadSingleClient = (id: string) => loadSingleOption("/clients", id);
    const loadSectionOptions = (q: string) => loadSearchOptions("/sections", q);
    const loadSingleSection = (id: string) => loadSingleOption("/sections", id);

    const columns: Column<Order>[] = [
        { key: "id", label: t("admin.orders.id") },
        { key: "reference", label: t("admin.orders.reference"), render: (v) => <span className="font-mono text-xs font-bold">{String(v)}</span> },
        { key: "client_id", label: t("admin.orders.client") },
        {
            key: "status",
            label: t("admin.orders.status"),
            render: (v) => (
                <Badge variant="outline" className={`rounded-none text-[10px] uppercase tracking-tighter font-bold ${
                    v === 'pending' ? 'bg-amber-500/5 text-amber-600 border-amber-200' :
                    v === 'in_production' ? 'bg-cyan-500/5 text-cyan-600 border-cyan-200' :
                    v === 'completed' ? 'bg-emerald-500/5 text-emerald-600 border-emerald-200' :
                    v === 'delivered' ? 'bg-blue-500/5 text-blue-600 border-blue-200' : ''
                }`}>
                    {String(v)}
                </Badge>
            ),
        },
        {
            key: "due_date",
            label: t("admin.orders.dueDate"),
            render: (v) => (v ? <span className="text-xs text-muted-foreground">{new Date(String(v)).toLocaleDateString()}</span> : <span className="text-muted-foreground italic">—</span>),
        },
        {
            key: "id" as keyof Order,
            label: t("admin.orders.items"),
            render: (_v, row) => <ItemsLink id={row.id} />,
        },
    ];

    const fields: FieldDef[] = [
        {
            name: "reference",
            label: t("admin.orders.reference"),
            required: true,
        },
        {
            name: "proposal_id",
            label: t("admin.orders.proposal"),
            type: "async-select",
            placeholder: t("admin.orders.searchProposal"),
            loadOptions: loadProposalOptions,
            loadSingleOption: loadSingleProposal,
        },
        {
            name: "client_id",
            label: t("admin.orders.client"),
            type: "async-select",
            required: true,
            placeholder: t("admin.orders.searchClient"),
            loadOptions: loadClientOptions,
            loadSingleOption: loadSingleClient,
        },
        {
            name: "section_id",
            label: t("admin.orders.section"),
            type: "async-select",
            placeholder: t("admin.orders.searchSection"),
            loadOptions: loadSectionOptions,
            loadSingleOption: loadSingleSection,
        },
        {
            name: "status",
            label: t("admin.orders.status"),
            type: "select",
            required: true,
            options: [
                { value: "pending", label: t("admin.orders.statusPending") },
                {
                    value: "in_production",
                    label: t("admin.orders.statusInProduction"),
                },
                {
                    value: "completed",
                    label: t("admin.orders.statusCompleted"),
                },
                {
                    value: "delivered",
                    label: t("admin.orders.statusDelivered"),
                },
            ],
        },
        { name: "due_date", label: t("admin.orders.dueDate"), type: "date" },
    ];

    return (
        <CrudPage<Order>
            title={t("admin.orders.title")}
            columns={columns}
            fields={fields}
            fetchAll={() => api.get<Order[]>("/orders")}
            onCreate={(data) => api.post<Order>("/orders", data)}
            onUpdate={(id, data) => api.put<Order>(`/orders/${id}`, data)}
            onDelete={(id) => api.del(`/orders/${id}`)}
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
                navigate(`/admin/orders/${id}/items`);
            }}
        >
            {t("admin.orders.viewItems")}
        </Button>
    );
}

