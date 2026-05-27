import { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef, type ReactNode } from "react";

export type SlotStatus = "vacant" | "occupied";
export interface Slot {
  id: string;
  floor: string;
  status: SlotStatus;
}
export interface PinnedCar {
  slotId: string;
  floor: string;
  parkedAt: number; // epoch ms
}

export const FLOORS = ["B1", "B2", "B3", "B4"] as const;
export type Floor = (typeof FLOORS)[number];

const ROWS = ["A", "B", "C", "D"];
const COLS = 8;

function buildInitialSlots(): Slot[] {
  const slots: Slot[] = [];
  for (const floor of FLOORS) {
    for (const row of ROWS) {
      for (let i = 1; i <= COLS; i++) {
        const id = `${floor}-${row}${String(i).padStart(2, "0")}`;
        slots.push({
          id,
          floor,
          status: Math.random() < 0.55 ? "occupied" : "vacant",
        });
      }
    }
  }
  return slots;
}

interface MallContextValue {
  slots: Slot[];
  setSlotStatus: (id: string, status: SlotStatus) => void;
  pinned: PinnedCar | null;
  pinCar: (slotId: string, floor: string) => void;
  vacateCar: () => void;
  simulating: boolean;
  toggleSimulate: () => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  manualOverrideMinutes: number | null;
  setManualOverrideMinutes: (m: number | null) => void;
  elapsedMinutes: number;
  billAmount: number;
  setBillAmount: (v: number) => void;
  paid: boolean;
  setPaid: (v: boolean) => void;
}

const MallContext = createContext<MallContextValue | null>(null);

export function MallProvider({ children }: { children: ReactNode }) {
  const [slots, setSlots] = useState<Slot[]>(() => buildInitialSlots());
  const [pinned, setPinned] = useState<PinnedCar | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [manualOverrideMinutes, setManualOverrideMinutes] = useState<number | null>(null);
  const [elapsedMinutes, setElapsedMinutes] = useState(0);
  const [billAmount, setBillAmount] = useState(0);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // tick elapsed minutes
  useEffect(() => {
    if (manualOverrideMinutes !== null) {
      setElapsedMinutes(manualOverrideMinutes);
      return;
    }
    if (!pinned) {
      setElapsedMinutes(0);
      return;
    }
    const update = () =>
      setElapsedMinutes(Math.max(0, Math.floor((Date.now() - pinned.parkedAt) / 60000)));
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, [pinned, manualOverrideMinutes]);

  // simulate traffic
  const simRef = useRef<number | null>(null);
  useEffect(() => {
    if (!simulating) return;
    const flip = () => {
      setSlots((prev) => {
        const next = [...prev];
        const count = Math.max(1, Math.floor(next.length * 0.1));
        for (let i = 0; i < count; i++) {
          const idx = Math.floor(Math.random() * next.length);
          const s = next[idx];
          if (pinned && s.id === pinned.slotId) continue;
          next[idx] = { ...s, status: s.status === "vacant" ? "occupied" : "vacant" };
        }
        return next;
      });
    };
    simRef.current = window.setInterval(flip, 2500);
    return () => {
      if (simRef.current) window.clearInterval(simRef.current);
    };
  }, [simulating, pinned]);

  const setSlotStatus = useCallback((id: string, status: SlotStatus) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
  }, []);

  const pinCar = useCallback((slotId: string, floor: string) => {
    setPinned({ slotId, floor, parkedAt: Date.now() });
    setSlots((prev) => prev.map((s) => (s.id === slotId ? { ...s, status: "occupied" } : s)));
    setPaid(false);
    setManualOverrideMinutes(null);
  }, []);

  const vacateCar = useCallback(() => {
    setPinned((p) => {
      if (p) setSlots((prev) => prev.map((s) => (s.id === p.slotId ? { ...s, status: "vacant" } : s)));
      return null;
    });
    setBillAmount(0);
    setPaid(false);
    setManualOverrideMinutes(null);
  }, []);

  const value = useMemo(
    () => ({
      slots,
      setSlotStatus,
      pinned,
      pinCar,
      vacateCar,
      simulating,
      toggleSimulate: () => setSimulating((s) => !s),
      theme,
      toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
      manualOverrideMinutes,
      setManualOverrideMinutes,
      elapsedMinutes,
      billAmount,
      setBillAmount,
      paid,
      setPaid,
    }),
    [slots, pinned, simulating, theme, manualOverrideMinutes, elapsedMinutes, billAmount, paid, setSlotStatus, pinCar, vacateCar],
  );

  return <MallContext.Provider value={value}>{children}</MallContext.Provider>;
}

export function useMall() {
  const ctx = useContext(MallContext);
  if (!ctx) throw new Error("useMall must be used within MallProvider");
  return ctx;
}

export function calcParkingFee(minutes: number, bill: number) {
  if (minutes < 30) return { fee: 0, baseFee: 0, waived: false, reason: "Under 30 min — Free" };
  if (minutes <= 60) {
    if (bill > 0) return { fee: 0, baseFee: 30, waived: true, reason: "Shopping bill waives 30–60 min slab" };
    return { fee: 30, baseFee: 30, waived: false, reason: "30–60 min flat fee (no bill)" };
  }
  const extraHours = Math.ceil((minutes - 60) / 60);
  const baseFee = 30 + extraHours * 20;
  if (bill >= baseFee) return { fee: 0, baseFee, waived: true, reason: "Bill ≥ parking fee — fully waived" };
  return { fee: baseFee - bill, baseFee, waived: false, reason: `Bill ₹${bill} applied as credit` };
}
