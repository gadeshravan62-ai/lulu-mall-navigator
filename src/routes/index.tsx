import { createFileRoute, Link } from "@tanstack/react-router";
import { ParkingGrid } from "@/components/ParkingGrid";
import { useMall, calcParkingFee } from "@/context/MallContext";
import { Car, Clock, MapPin, Receipt, Trash2 } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LuLu Mall Hyderabad — Smart Assistant" },
      { name: "description", content: "Live parking, indoor navigation, bill validation and exit checkout for LuLu Mall Hyderabad." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { pinned, elapsedMinutes, billAmount, vacateCar } = useMall();
  const fee = calcParkingFee(elapsedMinutes, billAmount);

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-gradient-to-br from-primary to-primary/70 p-5 text-primary-foreground shadow-lg">
        <div className="text-xs uppercase tracking-widest opacity-80">Welcome to</div>
        <h1 className="text-2xl font-bold leading-tight">LuLu Mall Hyderabad</h1>
        <p className="mt-1 text-xs opacity-80">Park smart. Shop happy. Exit instantly.</p>

        {pinned ? (
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/15 p-2">
              <MapPin className="mx-auto h-4 w-4" />
              <div className="mt-1 text-[10px] uppercase opacity-80">Slot</div>
              <div className="text-sm font-bold">{pinned.slotId}</div>
            </div>
            <div className="rounded-xl bg-white/15 p-2">
              <Clock className="mx-auto h-4 w-4" />
              <div className="mt-1 text-[10px] uppercase opacity-80">Parked</div>
              <div className="text-sm font-bold">{elapsedMinutes}m</div>
            </div>
            <div className="rounded-xl bg-white/15 p-2">
              <Receipt className="mx-auto h-4 w-4" />
              <div className="mt-1 text-[10px] uppercase opacity-80">Fee</div>
              <div className="text-sm font-bold">₹{fee.fee}</div>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl bg-white/15 p-3 text-xs">
            Pick a green slot below and tap <b>"I Parked Here"</b> to pin your car.
          </div>
        )}

        {pinned && (
          <div className="mt-3 flex gap-2">
            <Link
              to="/map"
              className="flex-1 rounded-lg bg-white/95 py-2 text-center text-xs font-semibold text-primary"
            >
              Find Way Back
            </Link>
            <button
              onClick={vacateCar}
              className="rounded-lg bg-black/30 px-3 py-2 text-xs font-semibold"
              aria-label="Vacate slot"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      <div className="grid grid-cols-3 gap-2">
        <QuickLink to="/map" icon={<MapPin className="h-4 w-4" />} label="Map" />
        <QuickLink to="/validate" icon={<Receipt className="h-4 w-4" />} label="Validate" />
        <QuickLink to="/checkout" icon={<Car className="h-4 w-4" />} label="Exit" />
      </div>

      <ParkingGrid />
    </div>
  );
}

function QuickLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className="flex flex-col items-center gap-1 rounded-xl border border-border bg-card p-3 text-xs font-medium hover:border-primary/50"
    >
      <span className="text-primary">{icon}</span>
      {label}
    </Link>
  );
}
