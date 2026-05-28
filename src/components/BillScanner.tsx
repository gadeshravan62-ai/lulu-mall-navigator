import { useRef, useState } from "react";
import { Loader2, Upload, ScanLine, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { useMall } from "@/context/MallContext";

function extractAmount(text: string): number {
  const clean = text.replace(/[,]/g, "");
  const patterns = [
    /(?:grand\s*total|net\s*amount|amount\s*payable|total\s*amount|total)\s*[:\-]?\s*(?:rs\.?|inr|₹)?\s*([0-9]+(?:\.[0-9]{1,2})?)/gi,
    /(?:rs\.?|inr|₹)\s*([0-9]+(?:\.[0-9]{1,2})?)/gi,
    /\b([0-9]{2,6}(?:\.[0-9]{2}))\b/g,
  ];
  let best = 0;
  for (const re of patterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(clean)) !== null) {
      const v = parseFloat(m[1]);
      if (!isNaN(v) && v > best && v < 1_000_000) best = v;
    }
    if (best > 0) break;
  }
  return Math.round(best);
}

export function BillScanner() {
  const { setBillAmount, pinned, elapsedMinutes } = useMall();
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lastDetected, setLastDetected] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setLastDetected(null);
    setFileName(file.name);
    setScanning(true);
    setProgress(0);

    try {
      const { default: Tesseract } = await import("tesseract.js");
      const result = await Tesseract.recognize(file, "eng", {
        logger: (m) => {
          if (m.status === "recognizing text") setProgress(Math.round(m.progress * 100));
        },
      });
      const text = result.data.text || "";
      const amount = extractAmount(text);
      if (amount <= 0) {
        setError("Couldn't detect a total. Try a clearer photo or enter the amount manually.");
      } else {
        setBillAmount(amount);
        setLastDetected(amount);
        alert(`Success! AI detected a purchase total of ₹${amount} from your receipt.`);
        if (user) {
          await supabase.from("bill_uploads").insert({
            user_id: user.id,
            bill_amount: amount,
            file_name: file.name,
            raw_text: text.slice(0, 4000),
            parking_slot: pinned?.slotId ?? null,
            parking_minutes: elapsedMinutes,
          });
        }
      }
    } catch (err) {
      console.error(err);
      setError("OCR failed. Please try another image.");
    } finally {
      setScanning(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-2 flex items-center gap-2">
        <ScanLine className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold">Upload Shopping Bill / Receipt</h3>
      </div>
      <p className="mb-3 text-[11px] text-muted-foreground">
        AI scans your bill and auto-applies it for parking fee waiver.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg"
        capture="environment"
        onChange={onFile}
        disabled={scanning}
        className="hidden"
        id="bill-upload"
      />
      <label
        htmlFor="bill-upload"
        className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 py-6 text-sm font-medium transition hover:bg-muted/60 ${
          scanning ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <Upload className="h-4 w-4" />
        {fileName ? "Upload another bill" : "Tap to upload or capture"}
      </label>

      {scanning && (
        <div className="mt-3 flex items-center gap-3 rounded-lg bg-primary/10 px-3 py-2.5">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
          <div className="flex-1">
            <div className="text-xs font-medium text-primary">
              AI Scanning LuLu Receipt for verification...
            </div>
            <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-primary/20">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      )}

      {lastDetected !== null && !scanning && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2.5 text-xs text-success">
          <CheckCircle2 className="h-4 w-4" />
          Detected total: <span className="font-bold">₹{lastDetected}</span>
        </div>
      )}

      {error && !scanning && (
        <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>
      )}
    </div>
  );
}
