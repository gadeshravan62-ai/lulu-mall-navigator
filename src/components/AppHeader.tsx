import { useMall } from "@/context/MallContext";
import { useAuth } from "@/context/AuthContext";
import { Moon, Sun, MapPin, LogOut } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";

function getInitials(name?: string | null, email?: string | null) {
  if (name && name.trim()) {
    return name.trim().split(/\s+/).slice(0, 2).map((s) => s[0]!.toUpperCase()).join("");
  }
  return (email?.[0] ?? "U").toUpperCase();
}

export function AppHeader() {
  const { theme, toggleTheme, pinned } = useMall();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  async function handleLogout() {
    setOpen(false);
    await signOut();
    navigate({ to: "/auth" });
  }

  const initials = getInitials(profile?.full_name, user?.email);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold">
            L
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">LuLu Mall</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Hyderabad · Smart Assist</div>
          </div>
        </Link>
        <div className="flex items-center gap-1">
          {pinned && (
            <span className="hidden xs:flex items-center gap-1 rounded-full bg-success/15 px-2 py-1 text-[11px] font-medium text-success">
              <MapPin className="h-3 w-3" /> {pinned.slotId}
            </span>
          )}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {user && (
            <div className="relative" ref={ref}>
              <button
                onClick={() => setOpen((o) => !o)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary hover:bg-primary/25"
                aria-label="Account menu"
              >
                {initials}
              </button>
              {open && (
                <div className="absolute right-0 top-11 z-40 w-56 overflow-hidden rounded-xl border border-border bg-card shadow-xl">
                  <div className="border-b border-border p-3">
                    <div className="text-sm font-semibold">{profile?.full_name || "Account"}</div>
                    <div className="truncate text-[11px] text-muted-foreground">{user.email}</div>
                    {profile?.vehicle_plate && (
                      <div className="mt-1 inline-block rounded bg-muted px-2 py-0.5 text-[10px] font-mono">
                        {profile.vehicle_plate}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
