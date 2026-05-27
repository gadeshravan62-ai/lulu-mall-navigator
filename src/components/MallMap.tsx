import { useMemo, useState } from "react";
import { STORES, FLOOR_LABELS, FLOOR_ORDER, TRANSIT, type Store } from "@/data/stores";
import { useMall } from "@/context/MallContext";
import { Search, ArrowRight, Navigation } from "lucide-react";

type Endpoint = { kind: "store"; id: string } | { kind: "car" };

const CATS = ["All", "Hypermarket", "Fashion", "Food & Dining", "Entertainment", "Electronics"] as const;

export function MallMap() {
  const { pinned } = useMall();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [from, setFrom] = useState<Endpoint | null>(null);
  const [to, setTo] = useState<Endpoint | null>(null);

  const filtered = useMemo(
    () =>
      STORES.filter(
        (s) =>
          (cat === "All" || s.category === cat) &&
          s.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [query, cat],
  );

  const fromStore = from?.kind === "store" ? STORES.find((s) => s.id === from.id) : null;
  const toStore = to?.kind === "store" ? STORES.find((s) => s.id === to.id) : null;
  const fromIsCar = from?.kind === "car";
  const toIsCar = to?.kind === "car";

  // Route plan: list of floors traversed
  const route = useMemo(() => {
    if (!from || !to) return null;
    const startFloor = fromIsCar ? "G" : fromStore!.floor;
    const endFloor = toIsCar ? "G" : toStore!.floor;
    const startIdx = FLOOR_ORDER.indexOf(startFloor as Store["floor"]);
    const endIdx = FLOOR_ORDER.indexOf(endFloor as Store["floor"]);
    const dir = startIdx === endIdx ? 0 : startIdx < endIdx ? 1 : -1;
    const floors: Store["floor"][] = [];
    for (let i = startIdx; dir === 0 ? i === startIdx : dir > 0 ? i <= endIdx : i >= endIdx; i += dir || 1) {
      floors.push(FLOOR_ORDER[i]);
      if (dir === 0) break;
    }
    return { floors, startFloor, endFloor };
  }, [from, to, fromIsCar, toIsCar, fromStore, toStore]);

  function endpointLabel(e: Endpoint | null) {
    if (!e) return "Select…";
    if (e.kind === "car") return pinned ? `My Car · ${pinned.slotId}` : "My Car (not pinned)";
    return STORES.find((s) => s.id === e.id)?.name ?? "—";
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-semibold">Mall Directory & Route</h2>
        <p className="text-xs text-muted-foreground">Search stores and plan your indoor walk.</p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search stores…"
          className="w-full rounded-xl border border-input bg-card py-2.5 pl-9 pr-3 text-sm focus:border-primary focus:outline-none"
        />
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
              cat === c
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card">
        <ul className="divide-y divide-border">
          {filtered.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{s.name}</div>
                <div className="text-[11px] text-muted-foreground">
                  {s.category} · {FLOOR_LABELS[s.floor]}
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setFrom({ kind: "store", id: s.id })}
                  className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium hover:bg-muted/70"
                >
                  From
                </button>
                <button
                  onClick={() => setTo({ kind: "store", id: s.id })}
                  className="rounded-md bg-primary/15 px-2 py-1 text-[11px] font-medium text-primary hover:bg-primary/25"
                >
                  To
                </button>
              </div>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="p-4 text-center text-xs text-muted-foreground">No stores match.</li>
          )}
        </ul>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Plan Route
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="mb-1 text-[10px] text-muted-foreground">From</div>
            <div className="rounded-lg bg-muted px-2 py-1.5 text-xs">{endpointLabel(from)}</div>
          </div>
          <div>
            <div className="mb-1 text-[10px] text-muted-foreground">To</div>
            <div className="rounded-lg bg-muted px-2 py-1.5 text-xs">{endpointLabel(to)}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFrom({ kind: "car" })}
            disabled={!pinned}
            className="flex-1 rounded-lg border border-border px-2 py-1.5 text-[11px] font-medium disabled:opacity-50"
          >
            From My Car
          </button>
          <button
            onClick={() => setTo({ kind: "car" })}
            disabled={!pinned}
            className="flex-1 rounded-lg border border-border px-2 py-1.5 text-[11px] font-medium disabled:opacity-50"
          >
            To My Car
          </button>
        </div>
      </div>

      {route && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Navigation className="h-3.5 w-3.5 text-primary" />
            Route: {route.floors.map((f) => FLOOR_LABELS[f]).join(" → ")}
          </div>
          {route.floors.map((f, idx) => {
            const isStart = idx === 0;
            const isEnd = idx === route.floors.length - 1;
            const startPt = isStart
              ? fromIsCar
                ? TRANSIT
                : { x: fromStore!.x, y: fromStore!.y }
              : TRANSIT;
            const endPt = isEnd
              ? toIsCar
                ? TRANSIT
                : { x: toStore!.x, y: toStore!.y }
              : TRANSIT;
            return (
              <FloorCanvas
                key={f}
                floor={f}
                startPt={startPt}
                endPt={endPt}
                startLabel={isStart ? (fromIsCar ? "Car ↑" : fromStore!.name) : "Escalator"}
                endLabel={isEnd ? (toIsCar ? "Car ↓" : toStore!.name) : "Escalator"}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

function FloorCanvas({
  floor,
  startPt,
  endPt,
  startLabel,
  endLabel,
}: {
  floor: Store["floor"];
  startPt: { x: number; y: number };
  endPt: { x: number; y: number };
  startLabel: string;
  endLabel: string;
}) {
  const W = 320;
  const H = 200;
  const sx = startPt.x * W;
  const sy = startPt.y * H;
  const ex = endPt.x * W;
  const ey = endPt.y * H;
  const mx = (sx + ex) / 2;
  const path = `M ${sx} ${sy} Q ${mx} ${sy} ${mx} ${(sy + ey) / 2} T ${ex} ${ey}`;
  const floorStores = STORES.filter((s) => s.floor === floor);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-2 text-xs">
        <span className="font-semibold">{FLOOR_LABELS[floor]}</span>
        <span className="text-muted-foreground">{floor === "G" ? "Hypermarket & Electronics" : floor === "3" ? "Food · Cinepolis · Funtura" : "Fashion & Retail"}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full">
        <rect x="6" y="6" width={W - 12} height={H - 12} rx="14" className="fill-muted/40 stroke-border" strokeWidth={1} />
        {/* corridors */}
        <line x1={W / 2} y1={12} x2={W / 2} y2={H - 12} className="stroke-border" strokeWidth={1} strokeDasharray="3 3" />
        <line x1={12} y1={H / 2} x2={W - 12} y2={H / 2} className="stroke-border" strokeWidth={1} strokeDasharray="3 3" />
        {/* transit node */}
        <circle cx={TRANSIT.x * W} cy={TRANSIT.y * H} r="10" className="fill-accent stroke-accent-foreground" strokeWidth={1} />
        <text x={TRANSIT.x * W} y={TRANSIT.y * H + 3} textAnchor="middle" className="fill-accent-foreground" fontSize="9" fontWeight="700">↕</text>

        {/* stores */}
        {floorStores.map((s) => (
          <g key={s.id}>
            <rect
              x={s.x * W - 18}
              y={s.y * H - 10}
              width={36}
              height={20}
              rx={4}
              className="fill-secondary stroke-border"
              strokeWidth={1}
            />
            <text x={s.x * W} y={s.y * H + 3} textAnchor="middle" fontSize="7" className="fill-secondary-foreground">
              {s.name.length > 8 ? s.name.slice(0, 7) + "…" : s.name}
            </text>
          </g>
        ))}

        {/* route */}
        <path d={path} className="route-line" stroke="var(--primary)" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        <circle cx={sx} cy={sy} r="6" className="fill-primary" />
        <circle cx={ex} cy={ey} r="6" className="fill-primary stroke-primary-foreground" strokeWidth={2} />
        <text x={sx + 8} y={sy - 6} fontSize="9" className="fill-foreground" fontWeight="700">{startLabel}</text>
        <text x={ex + 8} y={ey + 12} fontSize="9" className="fill-foreground" fontWeight="700">{endLabel}</text>
      </svg>
    </div>
  );
}
