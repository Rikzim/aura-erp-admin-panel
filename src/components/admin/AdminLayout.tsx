import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Globe,
  LayoutDashboard,
  Users,
  Package,
  FileText,
  CalendarDays,
  ClipboardList,
  History,
  BarChart3,
  Menu,
  ChevronDown,
  Settings,
  LogOut,
  ShieldCheck,
  Building2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import AuraLogo from "../AuraLogo";

/* ── Nav type definitions ── */

type NavItem = {
  labelKey: string;
  to: string;
  icon: React.ComponentType<{ size?: number }>;
};

type NavGroup = {
  labelKey: string;
  icon: React.ComponentType<{ size?: number }>;
  children: NavItem[];
};

type NavSeparator = { separator: string };

type NavEntry = NavItem | NavGroup | NavSeparator;

function isNavGroup(entry: NavEntry): entry is NavGroup {
  return "children" in entry;
}

function isSeparator(entry: NavEntry): entry is NavSeparator {
  return "separator" in entry;
}

/* ── Nav structure ── */

const NAV: NavEntry[] = [
  {
    labelKey: "admin.nav.dashboard",
    to: "/admin",
    icon: LayoutDashboard,
  },
  {
    labelKey: "admin.nav.calendar",
    to: "/admin/orders/calendar",
    icon: CalendarDays,
  },
  {
    labelKey: "admin.nav.proposals",
    to: "/admin/proposals",
    icon: FileText,
  },
  {
    labelKey: "admin.nav.orders",
    icon: ClipboardList,
    children: [
      {
        labelKey: "admin.nav.orders",
        to: "/admin/orders",
        icon: ClipboardList,
      },
      {
        labelKey: "admin.nav.products",
        to: "/admin/products",
        icon: Package,
      },
    ],
  },
  {
    labelKey: "admin.nav.clients",
    to: "/admin/clients",
    icon: Users,
  },
  {
    labelKey: "admin.nav.statistics",
    to: "/admin/statistics",
    icon: BarChart3,
  },
  {
    labelKey: "admin.nav.auditLog",
    to: "/admin/audit-log",
    icon: History,
  },
  { separator: "Management" },
  {
    labelKey: "admin.nav.users",
    to: "/admin/users",
    icon: ShieldCheck,
  },
];

export default function AdminLayout() {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const isActive = (to: string) =>
    to === "/admin" ? pathname === "/admin" : pathname.startsWith(to);

  const isGroupActive = (group: NavGroup) =>
    group.children.some((child) => isActive(child.to));

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  useEffect(() => {
    NAV.forEach((entry) => {
      if (isNavGroup(entry) && isGroupActive(entry)) {
        setExpandedGroups((prev) => ({ ...prev, [entry.labelKey]: true }));
      }
    });
  }, [pathname]);

  const handleLogout = () => navigate("/logout");
  const handleSettings = () => navigate("/admin");

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <div className="space-y-1 px-3 py-4">
      {NAV.map((entry, idx) => {
        if (isSeparator(entry)) {
          return (
            <div key={`sep-${idx}`} className="mt-6 mb-2 px-4 flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                {entry.separator}
              </span>
            </div>
          );
        }

        if (isNavGroup(entry)) {
          const expanded = expandedGroups[entry.labelKey] ?? isGroupActive(entry);
          const Icon = entry.icon;
          return (
            <div key={entry.labelKey} className="space-y-1">
              <button
                onClick={() => toggleGroup(entry.labelKey)}
                className={`flex w-full items-center justify-between px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${
                  isGroupActive(entry) ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{t(entry.labelKey)}</span>
                </div>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                />
              </button>
              {expanded && (
                <div className="mt-1 space-y-1 pl-9">
                  {entry.children.map((child) => {
                    const ChildIcon = child.icon;
                    return (
                      <Link
                        key={child.to}
                        to={child.to}
                        onClick={onClick}
                        className={`flex items-center gap-3 px-3 py-1.5 text-sm transition-colors hover:text-primary ${
                          isActive(child.to)
                            ? "font-semibold text-primary"
                            : "text-muted-foreground"
                        }`}
                      >
                        <ChildIcon size={16} />
                        <span>{t(child.labelKey)}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        }

        const Icon = entry.icon;
        return (
          <Link
            key={entry.to}
            to={entry.to}
            onClick={onClick}
            className={`flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${
              isActive(entry.to)
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground"
            }`}
          >
            <Icon size={18} />
            <span className="flex-1 text-left">{t(entry.labelKey)}</span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col border-r bg-card lg:flex">
        <div className="flex h-16 items-center px-6">
          <Link to="/admin" className="flex items-center gap-2">
            <AuraLogo size={28} color="hsl(var(--primary))" />
            <span className="font-heading text-lg font-bold tracking-tight text-foreground">
              Aura ERP
            </span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto border-t">
          <NavLinks />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex h-16 items-center justify-between border-b bg-card px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <div className="flex h-16 items-center px-6 border-b">
                   <Link to="/admin" className="flex items-center gap-2">
                      <AuraLogo size={26} color="hsl(var(--primary))" />
                      <span className="font-heading text-lg font-bold tracking-tight text-foreground">
                        Aura ERP
                      </span>
                    </Link>
                </div>
                <NavLinks />
              </SheetContent>
            </Sheet>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-semibold text-foreground">
                Gift Solutions Ltd
              </span>
              <Badge variant="outline" className="hidden sm:inline-flex text-[10px] uppercase">
                Enterprise
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                const newLang = i18n.language === "en-US" ? "pt-PT" : "en-US";
                i18n.changeLanguage(newLang);
              }}
              title={i18n.language === "en-US" ? "Português" : "English"}
            >
              <Globe className="h-5 w-5" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 gap-2 px-2 hover:bg-accent focus-visible:ring-0">
                  <Avatar className="h-7 w-7 rounded-none">
                    <AvatarFallback className="rounded-none bg-primary/10 text-[10px] text-primary">
                      AD
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden text-left lg:block">
                    <p className="text-xs font-semibold leading-none">Henrik Admin</p>
                    <p className="text-[10px] text-muted-foreground leading-none">Super User</p>
                  </div>
                  <ChevronDown className="h-3 w-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-none">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">Henrik Admin</p>
                    <p className="text-xs leading-none text-muted-foreground truncate">
                      henrik@aura-erp.com
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSettings} className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>{t("admin.nav.settings") || "Settings"}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-destructive focus:bg-destructive focus:text-destructive-foreground"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{t("admin.nav.logout") || "Logout"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-muted/30 p-4 lg:p-8">
          <div className="mx-auto max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

