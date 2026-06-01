import { ShieldAlert } from "lucide-react";

export function Disclaimer() {
  return (
    <div className="flex gap-3 rounded-md border border-warning/30 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <ShieldAlert className="mt-0.5 h-4 w-4 flex-none text-warning" />
      <p>
        Outputs are analytical support only and are not personalized investment advice. Verify claims against
        primary sources before making any investment decision.
      </p>
    </div>
  );
}
