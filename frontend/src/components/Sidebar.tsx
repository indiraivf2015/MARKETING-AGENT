
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  Megaphone,
  Users,
  PhoneCall,
  CalendarCheck,
  MessageCircle,
  Settings,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard, badge: "" },
  { href: "/research", label: "Research", icon: Search, badge: "1" },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone, badge: "2" },
  { href: "/leads", label: "Leads", icon: Users, badge: "" },
  { href: "/calls", label: "Calls", icon: PhoneCall, badge: "3" },
  { href: "/appointments", label: "Appointments", icon: CalendarCheck, badge: "4" },
  { href: "/followups", label: "Follow-ups", icon: MessageCircle, badge: "5" },
];

export function Sidebar() {
  const pathname = useLocation().pathname;

  return (
    <aside className="w-[228px] shrink-0 border-r border-border bg-surface flex flex-col">
      <div className="px-5 h-[60px] flex items-center border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="size-7 rounded-md bg-accent flex items-center justify-center">
            <Activity className="size-4 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <div className="text-[13px] font-medium leading-tight">MarketingManager</div>
            <div className="text-[10.5px] text-muted leading-tight font-mono">Indira IVF</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-2.5 space-y-0.5">
        <div className="px-2 pt-2 pb-1.5 text-[10px] font-medium text-subtle uppercase tracking-widest">Funnel</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors group",
                active ? "bg-surface-3 text-text" : "text-muted hover:text-text hover:bg-surface-2"
              )}
            >
              <Icon className="size-4 shrink-0" strokeWidth={1.75} />
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span
                  className={cn(
                    "text-[9.5px] font-mono px-1.5 py-0.5 rounded border",
                    active ? "border-border-strong text-muted bg-surface" : "border-border text-subtle"
                  )}
                >
                  A{item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div className="px-2 pt-5 pb-1.5 text-[10px] font-medium text-subtle uppercase tracking-widest">System</div>
        <Link
          to="/settings"
          className={cn(
            "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors",
            pathname === "/settings" ? "bg-surface-3 text-text" : "text-muted hover:text-text hover:bg-surface-2"
          )}
        >
          <Settings className="size-4" strokeWidth={1.75} />
          <span>Settings</span>
        </Link>
      </nav>

      <UserFooter />
    </aside>
  );
}

import { useAuthStore } from "@/lib/auth-store";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

function UserFooter() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const initials = (user?.name || "U K")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="p-3 border-t border-border">
      <div className="flex items-center gap-2.5 px-2 py-1.5">
        <div className="size-7 rounded-full bg-agent-3/15 text-agent-3 flex items-center justify-center text-[11px] font-medium">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[12px] font-medium truncate">{user?.name || "User"}</div>
          <div className="text-[10px] text-muted truncate font-mono">{user?.role?.toLowerCase() || "user"}</div>
        </div>
        <button
          onClick={handleLogout}
          className="text-muted hover:text-text p-1.5 rounded-md hover:bg-surface-2 transition-colors"
          title="Sign out"
        >
          <LogOut className="size-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
