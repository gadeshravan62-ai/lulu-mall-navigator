import { useState } from "react";
import { FLOORS, useMall, type Floor } from "@/context/MallContext";
import { Car, X, Zap, ZapOff } from "lucide-react";

export function ParkingGrid() {
  const { slots, simulating, toggleSimulate, pinCar, pinned } = useMall();
  const [floor, setFloor] = useState<Floor>("B2");
  const [selected, setSelected] = useState<string | null>(null);

  const floorSlots = slots.filter((s) => s.floor === floor);
  const vacant = floorSlots.filter((s) => s.status === "vacant").length;

  const selectedSlot = floorSlots.find((s) => s.id === selected);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Live Parking</h2>
        <button
          onClick={toggleSimulate}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
            simulating ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/70"
          }`}
        >
          {simulating ? <Zap className="h-3.5 w-3.5" /> : <ZapOff className="h-3.5 w-3.5" />}
          {simulating ? "Simulating" : "Simulate Traffic"}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {FLOORS.map((f) => {
          const total = slots.filter((s) => s.floor === f).length;
          const free = slots.filter((s) => s.floor === f && s.status === "vacant").length;
          const active = f === floor;
          return (
            <button
              key={f}
              onClick={() => setFloor(f)}
              className={`rounded-xl border p-2 text-left transition-all ${
                active
                  ? "border-primary bg-primary/10 ring-1 ring-primary/40"
                  : "border-border bg-card hover:border-muted-foreground/30"
              }`}
            >
              <div className="text-xs font-semibold">{f}</div>
              <div className="text-[10px] text-muted-foreground">{free}/{total} free</div>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-card p-3">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Basement {floor.slice(1)}</span>
          <span>{vacant} vacant</span>
        </div>

        <div className="space-y-3">
          {["A", "B", "C", "D"].map((row) => (
            <div key={row}>
              <div className="mb-1 text-[10px] font-semibold text-muted-foreground">ROW {row}</div>
              <div className="grid grid-cols-8 gap-1.5">
                {floorSlots
                  .filter((s) => s.id.includes(`-${row}`))
                  .map((s) => {
                    const isPinned = pinned?.slotId === s.id;
                    const base = "relative aspect-[3/4] rounded-md border-b-4 text-[8px] font-bold flex flex-col items-end justify-between p-0.5 transition-transform active:scale-95";
                    const color = isPinned
                      ? "bg-primary/20 border-primary text-primary"
                      : s.status === "vacant"
                        ? "bg-success/15 border-success/70 text-success hover:bg-success/25"
                        : "bg-destructive/15 border-destructive/70 text-destructive cursor-not-allowed";
                    return (
                      <button
                        key={s.id}
                        disabled={s.status === "occupied" && !isPinned}
                        onClick={() => setSelected(s.id)}
                        className={`${base} ${color}`}
                      >
                        {(s.status === "occupied" || isPinned) && <Car className="h-3 w-3 self-center mt-1" />}
                        <span className="self-end leading-none">{s.id.split("-")[1]}</span>
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-success" /> Vacant</span>
          <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-destructive" /> Occupied</span>
          <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-primary" /> Your car</span>
        </div>
      </div>

      {selectedSlot && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Parking slot</div>
                <div className="text-2xl font-bold tracking-tight">{selectedSlot.id}</div>
                <div className="mt-1 text-xs">
                  Status:{" "}
                  <span className={selectedSlot.status === "vacant" ? "text-success" : "text-destructive"}>
                    {selectedSlot.status}
                  </span>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-full p-1 hover:bg-muted">
                <X className="h-4 w-4" />
              </button>
            </div>
            {selectedSlot.status === "vacant" ? (
              <button
                onClick={() => {
                  pinCar(selectedSlot.id, selectedSlot.floor);
                  setSelected(null);
                }}
                className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                I Parked Here
              </button>
            ) : pinned?.slotId === selectedSlot.id ? (
              <div className="rounded-xl bg-primary/15 p-3 text-center text-xs text-primary">
                This is your pinned car location.
              </div>
            ) : (
              <div className="rounded-xl bg-muted p-3 text-center text-xs text-muted-foreground">
                This slot is currently occupied.
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
