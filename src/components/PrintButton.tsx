"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label = "Chop etish" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-primary">
      <Printer size={16} /> {label}
    </button>
  );
}
