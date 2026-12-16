"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, B } from "@/components/ui";

export function TrackBox() {
  const [v, setV] = useState("");
  const r = useRouter();
  return (
    <form onSubmit={(e) => { e.preventDefault(); r.push("/track" + (v.trim() ? "?code=" + encodeURIComponent(v.trim()) : "")); }}
      style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-end", maxWidth: 520 }}>
      <div style={{ flex: "1 1 240px" }}><Field label="Product ID or Order ID" id="pid" value={v} onChange={setV} placeholder="e.g. PID-MEM-2611-0412 or ZN-MEM-2611-083" /></div>
      <div style={{ paddingBottom: 14 }}><B type="submit" kind="navy">Track</B></div>
    </form>
  );
}
