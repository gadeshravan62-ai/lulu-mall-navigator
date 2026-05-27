import { useMall } from "@/context/MallContext";
import { Moon, Sun, MapPin } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function AppHeader() {
  const { theme, toggleTheme, pinned } = useMall();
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
            <Link
              to="/"
              className="hidden xs:flex items-center gap-1 rounded-full bg-success/15 px-2 py-1 text-[11px] font-medium text-success"
            >
              <MapPin className="h-3 w-3" /> {pinned.slotId}
            </Link>
          )}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
