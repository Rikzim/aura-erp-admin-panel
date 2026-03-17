import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
    Loader2,
    Calendar as CalendarIcon,
    User,
    Package,
    ClipboardList,
    Clock,
    Search,
    X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "../../services/api";
import { Calendar } from "@/components/ui/calendar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/* ── Types ── */

interface OrderItem {
    id: number;
    order_id: number;
    product_id: number;
    product_name: string;
    unit: string;
    quantity: number;
    unit_price: number;
    notes: string | null;
}

interface Order {
    id: number;
    reference: string;
    proposal_id: number | null;
    client_id: number;
    client_name?: string;
    section_id: number | null;
    section_name?: string;
    proposal_reference?: string;
    status: string;
    due_date: string | null;
    created_at: string;
    updated_at: string;
    items?: OrderItem[];
}

interface Client {
    id: number;
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    vat_number?: string;
}

interface Section {
    id: number;
    name: string;
    description?: string;
}

/* ── Helpers ── */

function dateKey(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatFullDate(dateStr: string | null | undefined) {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

const SECTION_COLORS: string[] = [
    "#06b6d4", // cyan
    "#6366f1", // indigo
    "#f59e0b", // amber
    "#10b981", // emerald
    "#ef4444", // red
    "#8b5cf6", // violet
    "#ec4899", // pink
    "#f97316", // orange
    "#14b8a6", // teal
];

function getSectionColor(sectionId: number | null): string {
    if (sectionId == null) return "#94a3b8";
    return SECTION_COLORS[(sectionId - 1) % SECTION_COLORS.length];
}

function hexToRgba(hex: string, alpha: number): string {
    const h = hex.replace("#", "");
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const STATUS_COLOR: Record<string, string> = {
    draft: "#6b7280",
    pending: "#f59e0b",
    approved: "#10b981",
    in_production: "#06b6d4", // Cyan
    completed: "#10b981",
    delivered: "#06b6d4",
    rejected: "#ef4444",
};

const ORDER_STATUSES = [
    "all",
    "draft",
    "pending",
    "approved",
    "in_production",
    "completed",
    "delivered",
    "rejected",
];

/* ── Order Calendar Page ── */

export default function OrderCalendarPage() {
    const { t } = useTranslation();
    const today = useMemo(() => new Date(), []);
    const [orders, setOrders] = useState<Order[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [sections, setSections] = useState<Section[]>([]);
    const [loading, setLoading] = useState(true);
    
    /* Selection and Filtering */
    const [date, setDate] = useState<Date | undefined>(today);
    const [searchQuery, setSearchQuery] = useState("");

    /* Side panel state */
    const [panelOrder, setPanelOrder] = useState<Order | null>(null);
    const [panelLoading, setPanelLoading] = useState(false);
    const [panelClosing, setPanelClosing] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let ignore = false;
        Promise.all([
            api.get<Order[]>("/orders"),
            api.get<Client[]>("/clients"),
            api.get<Section[]>("/sections"),
            api.get<OrderItem[]>("/order-items"),
        ])
            .then(([o, c, s, allItems]) => {
                if (ignore) return;
                setClients(c);
                setSections(s);

                const itemsByOrder = new Map<number, OrderItem[]>();
                for (const item of allItems) {
                    if (!itemsByOrder.has(item.order_id)) {
                        itemsByOrder.set(item.order_id, []);
                    }
                    itemsByOrder.get(item.order_id)!.push(item);
                }

                const withItems = o.map((order) => ({
                    ...order,
                    items: itemsByOrder.get(order.id) ?? [],
                }));
                setOrders(withItems);
            })
            .catch(console.error)
            .finally(() => {
                if (!ignore) setLoading(false);
            });
        return () => {
            ignore = true;
        };
    }, []);

    const clientMap = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients]);
    const sectionMap = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections]);

    const clientName = useCallback((id: number) => clientMap.get(id)?.name ?? `#${id}`, [clientMap]);
    const sectionName = useCallback((id: number | null) => id ? (sectionMap.get(id)?.name ?? `#${id}`) : "—", [sectionMap]);
    const productCode = (id: number) => `P${String(id).padStart(3, "0")}`;

    const selectedDateKey = date ? dateKey(date) : "";
    
    const filteredOrders = useMemo(() => {
        let result = orders;
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(o => 
                o.reference.toLowerCase().includes(q) || 
                clientName(o.client_id).toLowerCase().includes(q)
            );
        }
        return result;
    }, [orders, searchQuery, clientName]);

    const displayOrders = useMemo(() => {
        if (!date) return filteredOrders.slice(0, 20);
        return filteredOrders.filter(o => dateKey(new Date(o.due_date ?? o.created_at)) === selectedDateKey);
    }, [filteredOrders, date, selectedDateKey]);

    const upcomingOrders = useMemo(() => {
        const todayCopy = new Date(today);
        todayCopy.setHours(0, 0, 0, 0);
        return orders
            .filter(o => new Date(o.due_date ?? o.created_at) >= todayCopy)
            .sort((a, b) => new Date(a.due_date ?? a.created_at).getTime() - new Date(b.due_date ?? b.created_at).getTime())
            .slice(0, 10);
    }, [orders, today]);

    /* Side Panel Logic */
    const openPanel = useCallback(async (order: Order) => {
        setPanelClosing(false);
        setPanelLoading(true);
        setPanelOrder(order);
        try {
            const full = await api.get<Order>(`/orders/${order.id}`);
            setPanelOrder(full);
        } catch { /* Error fallback */ }
        finally { setPanelLoading(false); }
    }, []);

    const closePanel = useCallback(() => {
        setPanelClosing(true);
        setTimeout(() => {
            setPanelOrder(null);
            setPanelClosing(false);
        }, 300);
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                <Loader2 size={32} className="animate-spin text-primary" />
                <span className="text-sm font-medium text-muted-foreground">{t("admin.calendar.loadingCalendar", "Loading calendar...")}</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-2xl font-bold tracking-tight">{t("admin.calendar.ordersTitle", "Orders Calendar")}</h1>
                <p className="text-sm text-muted-foreground">Manage your production schedule and upcoming appointments.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Calendar */}
                <div className="lg:col-span-5 space-y-6">
                    <Card className="rounded-none border-muted bg-card shadow-sm p-4">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            className="rounded-none border-none p-0 w-full"
                            classNames={{
                                months: "w-full space-y-4",
                                month: "w-full space-y-4",
                                caption: "flex justify-center pt-1 relative items-center mb-4",
                                caption_label: "text-sm font-bold uppercase tracking-widest",
                                nav: "space-x-1 flex items-center",
                                nav_button: "h-8 w-8 bg-transparent p-0 opacity-50 hover:opacity-100",
                                nav_button_previous: "absolute left-1",
                                nav_button_next: "absolute right-1",
                                table: "w-full border-collapse space-y-1",
                                head_row: "flex w-full justify-between",
                                head_cell: "text-muted-foreground w-9 font-bold text-[10px] uppercase tracking-widest text-center",
                                row: "flex w-full mt-2 justify-between",
                                cell: "text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
                                day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-accent rounded-none transition-colors",
                                day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground font-bold",
                                day_today: "bg-accent/50 text-accent-foreground font-bold",
                                day_outside: "text-muted-foreground opacity-30",
                                day_disabled: "text-muted-foreground opacity-30",
                            }}
                        />
                        
                        <div className="mt-8 pt-6 border-t border-muted">
                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Legend</h3>
                            <div className="flex flex-wrap gap-x-4 gap-y-2">
                                {ORDER_STATUSES.filter(s => s !== "all").map(s => (
                                    <div key={s} className="flex items-center gap-1.5">
                                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_COLOR[s] }} />
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{t(`status.${s}`, s)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>

                    <Card className="rounded-none border-muted bg-card shadow-sm p-6">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Search Orders</h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                            <Input 
                                placeholder="Ref or Client..." 
                                className="pl-9 rounded-none bg-muted/20 border-muted h-9 text-xs"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </Card>
                </div>

                {/* Right Column: List */}
                <Card className="lg:col-span-7 flex flex-col rounded-none border-muted bg-card shadow-sm h-[680px]">
                    <CardHeader className="border-b bg-muted/5 py-4 px-6 flex flex-row items-center justify-between space-y-0">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                            {date ? `${t("admin.calendar.agenda", "Agenda")} — ${formatFullDate(date.toISOString())}` : "Upcoming Orders"}
                        </CardTitle>
                        <Badge variant="outline" className="rounded-none font-bold tabular-nums">
                            {displayOrders.length} {t("admin.calendar.orders", "Orders")}
                        </Badge>
                    </CardHeader>
                    
                    <ScrollArea className="flex-1">
                        <div className="p-6 space-y-4">
                            {(displayOrders.length > 0 ? displayOrders : upcomingOrders).map((o: Order) => (
                                <div 
                                    key={o.id} 
                                    className="group relative border border-muted bg-card hover:border-primary/40 transition-all p-4 rounded-none cursor-pointer"
                                    onClick={() => openPanel(o)}
                                >
                                    <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: getSectionColor(o.section_id) }} />
                                    <div className="flex flex-col gap-3">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <h4 className="font-bold text-sm tracking-tight">{clientName(o.client_id)}</h4>
                                                <p className="text-[11px] font-mono font-bold text-muted-foreground uppercase">{o.reference}</p>
                                            </div>
                                            <Badge 
                                                className="rounded-none text-[10px] font-bold tracking-wider" 
                                                style={{ 
                                                    backgroundColor: hexToRgba(STATUS_COLOR[o.status] ?? "#6b7280", 0.1), 
                                                    color: STATUS_COLOR[o.status],
                                                    border: `1px solid ${STATUS_COLOR[o.status]}20`
                                                }}
                                            >
                                                {t(`status.${o.status}`, o.status)}
                                            </Badge>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 text-xs">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Package size={12} />
                                                <span className="truncate">{sectionName(o.section_id)}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Clock size={12} />
                                                <span className="tabular-nums font-medium">{formatFullDate(o.due_date)}</span>
                                            </div>
                                        </div>

                                        {o.items && o.items.length > 0 && (
                                            <div className="pt-3 border-t border-muted/50 space-y-1">
                                                {o.items.slice(0, 2).map((item: OrderItem, idx: number) => (
                                                    <div key={idx} className="flex items-center justify-between text-[11px] text-muted-foreground">
                                                        <span className="truncate">{item.product_name}</span>
                                                        <span className="font-bold tabular-nums ml-2">x{item.quantity}</span>
                                                    </div>
                                                ))}
                                                {o.items.length > 2 && (
                                                    <p className="text-[10px] text-primary font-bold uppercase tracking-wider mt-1 hover:underline">
                                                        + {o.items.length - 2} {t("admin.calendar.more", "items")}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {(displayOrders.length === 0 && upcomingOrders.length === 0) && (
                                <div className="flex flex-col items-center justify-center py-20 text-muted-foreground italic text-sm">
                                    No orders found.
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </Card>
            </div>

            {/* Side Panel */}
            {panelOrder && (
                <>
                    <div 
                        className={cn("fixed inset-0 z-[100] bg-black/40 transition-opacity duration-300", 
                        panelClosing ? "opacity-0" : "opacity-100")} 
                        onClick={closePanel} 
                    />
                    <div 
                        ref={panelRef}
                        className={cn("fixed right-0 top-0 h-full w-full max-w-md bg-card shadow-[0_0_50px_rgba(0,0,0,0.2)] z-[101] transform transition-transform duration-300 ease-in-out border-l border-muted", 
                        panelClosing ? "translate-x-full" : "translate-x-0")}
                    >
                        <div className="flex items-center justify-between p-6 border-b border-muted">
                            <div className="flex items-center gap-3">
                                <div className="h-6 w-1 rounded-full" style={{ backgroundColor: getSectionColor(panelOrder.section_id) }} />
                                <div>
                                    <h2 className="text-lg font-bold tracking-tight">{panelOrder.reference}</h2>
                                    <span className="text-xs text-muted-foreground font-medium">{clientName(panelOrder.client_id)}</span>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={closePanel} className="h-8 w-8 hover:bg-muted">
                                <X size={18} />
                            </Button>
                        </div>

                        {panelLoading ? (
                            <div className="flex flex-col items-center justify-center h-[200px] gap-3 text-muted-foreground">
                                <Loader2 size={24} className="animate-spin" />
                                <span className="text-xs">{t("common.loading", "Loading details...")}</span>
                            </div>
                        ) : (
                            <ScrollArea className="h-[calc(100vh-81px)]">
                                <div className="p-6 space-y-8">
                                    {/* General Info */}
                                    <section>
                                        <h3 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">
                                            <ClipboardList size={14} /> Information
                                        </h3>
                                        <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                                            {[
                                                { label: "Client", value: panelOrder.client_name ?? clientName(panelOrder.client_id), icon: User },
                                                { label: "Section", value: panelOrder.section_name ?? sectionName(panelOrder.section_id), icon: Package },
                                                { label: "Due Date", value: formatFullDate(panelOrder.due_date), icon: CalendarIcon },
                                                { label: "Created", value: formatFullDate(panelOrder.created_at), icon: Clock },
                                            ].map((item, idx) => (
                                                <div key={idx} className="space-y-1">
                                                    <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block">{item.label}</span>
                                                    <div className="flex items-center gap-2 text-sm font-medium">
                                                        <item.icon size={14} className="text-muted-foreground" />
                                                        {item.value}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    {/* Items */}
                                    <section>
                                        <h3 className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">
                                            <div className="flex items-center gap-2">
                                                <Package size={14} /> Order Items
                                            </div>
                                            <Badge variant="secondary" className="rounded-none text-[10px]">{panelOrder.items?.length || 0}</Badge>
                                        </h3>
                                        <div className="space-y-2">
                                            {panelOrder.items?.map((item, idx) => (
                                                <div key={item.id} className="border border-muted p-3 bg-muted/10 group">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="text-[10px] font-mono font-bold text-muted-foreground">#{idx + 1}</span>
                                                        <span className="text-xs font-bold tabular-nums">€{Number(item.unit_price).toFixed(2)}</span>
                                                    </div>
                                                    <h4 className="text-sm font-bold mb-1">{item.product_name}</h4>
                                                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                                                        <span>{productCode(item.product_id)}</span>
                                                        <span className="font-bold">x{item.quantity} {item.unit}</span>
                                                    </div>
                                                    {item.notes && (
                                                        <p className="mt-3 pt-2 border-t border-muted/40 text-[11px] text-muted-foreground italic leading-relaxed">
                                                            {item.notes}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    {/* Totals */}
                                    <section className="bg-primary/5 border border-primary/20 p-4">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold uppercase tracking-widest">Grand Total</span>
                                            <span className="text-lg font-bold tabular-nums">
                                                €{panelOrder.items?.reduce((sum, i) => sum + (Number(i.quantity) * Number(i.unit_price)), 0).toFixed(2)}
                                            </span>
                                        </div>
                                    </section>
                                </div>
                            </ScrollArea>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
