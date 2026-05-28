import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useMall, calcParkingFee } from "@/context/MallContext";
import { CheckCircle2, CreditCard, Smartphone, Wallet, ArrowRight } from "lucide-react";
import { BillScanner } from "@/components/BillScanner";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Exit Checkout — LuLu Mall" },
      { name: "description", content: "Pay your parking balance and get your exit QR code." },
    ],
  }),
  component: Checkout,
});

const METHODS = [
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "paytm", label: "Paytm", icon: Wallet },
  { id: "card", label: "Credit Card", icon: CreditCard },
] as const;

function Checkout() {
  const { pinned, elapsedMinutes, billAmount, paid, setPaid, vacateCar } = useMall();
  const fee = calcParkingFee(elapsedMinutes, billAmount);
  const [method, setMethod] = useState<(typeof METHODS)[number]["id"]>("upi");
  const [processing, setProcessing] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const completed = paid || fee.fee === 0;

  useEffect(() => {
    if (!completed) {
      setQr(null);
      return;
    }
    const payload = JSON.stringify({
      mall: "LuLu Mall Hyderabad",
      slot: pinned?.slotId ?? "—",
      duration: `${elapsedMinutes}m`,
      bill: billAmount,
      paid: fee.fee,
      ts: Date.now(),
      status: "APPROVED_EXIT",
    });
    QRCode.toDataURL(payload, { width: 260, margin: 1, color: { dark: "#000000", light: "#ffffff" } }).then(setQr);
  }, [completed, pinned, elapsedMinutes, billAmount, fee.fee]);

  function pay() {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setPaid(true);
    }, 1300);
  }

  function exitAndVacate() {
    vacateCar();
  }

  if (completed) {
    return (
      <section className="space-y-5">
        <div className="rounded-2xl border border-success/40 bg-success/10 p-5 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h2 className="mt-2 text-xl font-bold">
            {fee.fee === 0 ? "Parking Validated" : "Payment Successful"}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Show this QR at the boom barrier to exit.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          {qr ? (
            <img src={qr} alt="Exit QR code" className="mx-auto h-56 w-56 rounded-lg bg-white p-2" />
          ) : (
            <div className="mx-auto h-56 w-56 animate-pulse rounded-lg bg-muted" />
          )}
          <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-success/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-success">
            ✓ Approved Exit
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2 text-left text-[11px]">
            <div className="rounded-lg bg-muted/40 p-2">
              <dt className="text-muted-foreground">Slot</dt>
              <dd className="font-semibold">{pinned?.slotId ?? "—"}</dd>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <dt className="text-muted-foreground">Duration</dt>
              <dd className="font-semibold">{elapsedMinutes} min</dd>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <dt className="text-muted-foreground">Bill</dt>
              <dd className="font-semibold">₹{billAmount}</dd>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <dt className="text-muted-foreground">Paid</dt>
              <dd className="font-semibold">₹{fee.fee}</dd>
            </div>
          </dl>
        </div>

        <button
          onClick={exitAndVacate}
          className="flex w-full items-center justify-center gap-1 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Confirm Exit & Vacate Slot <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <header>
        <h2 className="text-base font-semibold">Exit Checkout</h2>
        <p className="text-xs text-muted-foreground">Complete payment to release the boom barrier.</p>
      </header>

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-muted-foreground">Amount due</span>
          <span className="text-3xl font-bold">₹{fee.fee}</span>
        </div>
        <div className="mt-2 text-[11px] text-muted-foreground">
          Slot {pinned?.slotId ?? "—"} · {elapsedMinutes} min · Bill ₹{billAmount}
        </div>
      </div>

      <BillScanner />

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Payment Method
        </div>
        <div className="grid grid-cols-3 gap-2">
          {METHODS.map((m) => {
            const active = method === m.id;
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs transition ${
                  active ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted/50"
                }`}
              >
                <Icon className="h-5 w-5" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={pay}
        disabled={processing}
        className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition disabled:opacity-60"
      >
        {processing ? "Processing…" : `Pay ₹${fee.fee} with ${METHODS.find((m) => m.id === method)!.label}`}
      </button>

      <Link to="/validate" className="block text-center text-xs text-muted-foreground underline">
        ← Back to validation
      </Link>
    </section>
  );
}
