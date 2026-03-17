import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Users,
  Package,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Clock,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import { api } from "../../services/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/* ── Mock Data for Aesthetics ── */
const CHART_DATA = [
  { name: "Jan", sales: 4200 },
  { name: "Feb", sales: 3800 },
  { name: "Mar", sales: 5100 },
  { name: "Apr", sales: 4800 },
  { name: "May", sales: 6200 },
  { name: "Jun", sales: 5800 },
];

interface DashboardStats {
  usersCount: number;
  productsCount: number;
  proposalsCount: number;
  ordersCount: number;
  revenue: number;
  pendingCount: number;
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [latestOrders, setLatestOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [users, products, proposals, orders] = await Promise.all([
          api.get<any[]>("/users"),
          api.get<any[]>("/products"),
          api.get<any[]>("/proposals"),
          api.get<any[]>("/orders"),
        ]);

        const pending = orders.filter((o) => o.status === "pending").length;
        // Mock revenue logic based on order count for visual impact
        const revenue = orders.length * 1250.5; 

        setStats({
          usersCount: users.length,
          productsCount: products.length,
          proposalsCount: proposals.length,
          ordersCount: orders.length,
          revenue,
          pendingCount: pending,
        });

        setLatestOrders(orders.slice(0, 5));
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-7">
          <Skeleton className="col-span-4 h-[400px]" />
          <Skeleton className="col-span-3 h-[400px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {t("admin.dashboard.title")}
        </h1>
        <p className="text-muted-foreground italic">
          {t("admin.dashboard.subtitle")}
        </p>
      </div>

      {/* KPI Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title={t("admin.dashboard.revenue")}
          value={`€${stats?.revenue.toLocaleString()}`}
          icon={DollarSign}
          trend="+12.5%"
          trendType="up"
          description="Total value from closed orders"
        />
        <StatCard
          title={t("admin.dashboard.newUsers")}
          value={stats?.usersCount.toString() || "0"}
          icon={Users}
          trend="+2"
          trendType="up"
          description="Registered system operators"
        />
        <StatCard
          title={t("admin.dashboard.pendingOrders")}
          value={stats?.pendingCount.toString() || "0"}
          icon={Clock}
          trend="-5%"
          trendType="down"
          description="Awaiting production start"
        />
        <StatCard
          title={t("admin.dashboard.products")}
          value={stats?.productsCount.toString() || "0"}
          icon={Package}
          trend="0%"
          trendType="neutral"
          description="Items in digital catalogue"
        />
      </div>

      {/* Main Grid */}
      <div className="grid gap-4 md:grid-cols-7">
        {/* Sales Chart */}
        <Card className="col-span-full border-none shadow-sm md:col-span-4 rounded-none">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold uppercase tracking-widest text-muted-foreground/50">
                   {t("admin.dashboard.salesPerformance")}
                </CardTitle>
                <CardDescription>Monthly revenue overview</CardDescription>
              </div>
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="name"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `€${value}`}
                  />
                  <Tooltip
                     cursor={{ fill: "hsl(var(--accent))", opacity: 0.1 }}
                     contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0px"
                     }}
                  />
                  <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[0, 0, 0, 0]}>
                     {CHART_DATA.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={index === CHART_DATA.length - 1 ? "hsl(var(--primary))" : "hsl(var(--primary) / 0.6)"} />
                     ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Latest Orders Table */}
        <Card className="col-span-full border-none shadow-sm md:col-span-3 rounded-none">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold uppercase tracking-widest text-muted-foreground/50">
                 {t("admin.dashboard.latestOrders")}
              </CardTitle>
              <CardDescription>Recently placed production orders</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
                <Link to="/admin/orders" className="text-xs text-primary font-bold">
                    {t("admin.dashboard.viewAll")}
                </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="relative w-full overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-muted">
                    <TableHead className="w-[100px] text-[10px] uppercase font-bold tracking-tighter">Reference</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-tighter">Status</TableHead>
                    <TableHead className="text-right text-[10px] uppercase font-bold tracking-tighter">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {latestOrders.map((order) => (
                    <TableRow key={order.id} className="cursor-pointer transition-colors hover:bg-muted/50">
                      <TableCell className="font-mono text-xs font-medium">{order.reference}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`rounded-none text-[10px] uppercase tracking-tighter bg-primary/10 text-primary border-none`}>
                           {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                  {latestOrders.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                            No recent orders found.
                        </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, trendType, description }: any) {
  return (
    <Card className="border-none shadow-sm rounded-none group transition-all hover:bg-accent/5">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
          {title}
        </CardTitle>
        <div className="p-2 transition-colors group-hover:text-primary">
            <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        <div className="flex items-center gap-2 mt-1">
          <div className={`flex items-center text-[10px] font-bold ${
            trendType === 'up' ? 'text-emerald-500' : 
            trendType === 'down' ? 'text-rose-500' : 'text-muted-foreground'
          }`}>
            {trendType === 'up' ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : 
             trendType === 'down' ? <ArrowDownRight className="h-3 w-3 mr-0.5" /> : null}
            {trend}
          </div>
          <p className="text-[10px] text-muted-foreground line-clamp-1 italic">
             {description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

