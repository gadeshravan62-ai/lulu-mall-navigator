import { createFileRoute, Link } from "@tanstack/react-router";
import { useMall, calcParkingFee } from "@/context/MallContext";
import { Clock, Receipt, CheckCircle2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/validate")({
  head: () => ({
    meta: [
      { title: "Validate Parking — LuLu Mall" },
      { name: "description", content: "Validate your parking with your LuLu Mall shopping bill." },
    ],
  }),
  component: Validate,
});

function Validate() {
  const {
    pinned,
    elapsedMinutes,
    manualOverrideMinutes,
    setManualOverrideMinutes,
    billAmount,
    setBillAmount,
  } = useMall();

  const fee = calcParkingFee(elapsedMinutes, billAmount);

  return (
    <section className="space-y-5">
      <header>
        <h2 className="text-base font-semibold">Parking Validation</h2>
        <p className="text-xs text-muted-foreground">
          Enter your shopping bill total to validate parking before exit.
        </p>
      </header>

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-medium">
            <Clock className="h-3.5 w-3.5" /> Session time
          </span>
          <span className="text-muted-foreground">{elapsedMinutes} min</span>
        </div>

        <div className="mt-3">
          <label className="text-[11px] text-muted-foreground">
            Simulate session length: {manualOverrideMinutes ?? elapsedMinutes} min
          </label>
          <input
            type="range"
            min={0}
            max={240}
            value={manualOverrideMinutes ?? elapsedMinutes}
            onChange={(e) => setManualOverrideMinutes(Number(e.target.value))}
            className="mt-1 w-full accent-primary"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>0 min</span><span>1 hr</span><span>2 hr</span><span>4 hr</span>
          </div>
          {manualOverrideMinutes !== null && (
            <button
              onClick={() => setManualOverrideMinutes(null)}
              className="mt-1 text-[10px] text-primary underline"
            >
              Use actual time
            </button>
          )}
        </div>

        {!pinned && (
          <div className="mt-3 rounded-lg bg-warning/15 p-2 text-[11px] text-warning-foreground">
            No car pinned. Estimating fees only — pin your slot on the Dashboard.
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <label className="flex items-center gap-1.5 text-xs font-medium">
          <Receipt className="h-3.5 w-3.5" /> LuLu Hypermarket Bill Total
        </label>
        <div className="mt-2 flex items-center rounded-xl border border-input bg-background px-3">
          <span className="text-sm font-semibold text-muted-foreground">₹</span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={billAmount || ""}
            onChange={(e) => setBillAmount(Math.max(0, Number(e.target.value) || 0))}
            placeholder="Enter bill amount"
            className="w-full bg-transparent py-2.5 pl-2 text-sm focus:outline-none"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[0, 250, 750, 1500, 3000].map((v) => (
            <button
              key={v}
              onClick={() => setBillAmount(v)}
              className="rounded-full bg-muted px-2.5 py-1 text-[11px] hover:bg-muted/70"
            >
              ₹{v}
            </button>
          ))}
        </div>
      </div>

      <div className={`rounded-2xl border p-4 ${fee.fee === 0 ? "border-success/50 bg-success/10" : "border-warning/50 bg-warning/10"}`}>
        <div className="flex items-start gap-3">
          {fee.fee === 0 ? (
            <CheckCircle2 className="h-6 w-6 shrink-0 text-success" />
          ) : (
            <AlertCircle className="h-6 w-6 shrink-0 text-warning" />
          )}
          <div className="flex-1">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Fee due</div>
            <div className="text-3xl font-bold">₹{fee.fee}</div>
            <div className="text-xs text-muted-foreground">{fee.reason}</div>
            {fee.baseFee > 0 && (
              <div className="mt-1 text-[11px] text-muted-foreground">
                Base parking: ₹{fee.baseFee} · Bill credit: ₹{Math.min(billAmount, fee.baseFee)}
              </div>
            )}
          </div>
        </div>
      </div>

      <Link
        to="/checkout"
        className="block w-full rounded-xl bg-primary py-3 text-center text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        Proceed to Exit Checkout →
      </Link>

      <div className="rounded-xl border border-border bg-muted/30 p-3 text-[11px] text-muted-foreground">
        <div className="font-semibold text-foreground mb-1">Parking Tariff</div>
        <ul className="space-y-0.5">
          <li>• Under 30 min — Free</li>
          <li>• 30–60 min — Free with any bill, else ₹30</li>
          <li>• Over 60 min — ₹30 first hr + ₹20/hr · waived if bill ≥ fee</li>
        </ul>
      </div>
    </section>
  );
}
