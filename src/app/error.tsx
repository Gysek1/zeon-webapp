"use client";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div style={{ maxWidth: 560, margin: "80px auto", padding: "0 20px", fontFamily: "'DM Sans',sans-serif", color: "#101F39" }}>
      <h1 style={{ font: "600 28px 'Poppins',sans-serif" }}>Something went wrong</h1>
      <p style={{ color: "#5E6167", lineHeight: 1.6 }}>{error.message?.includes("Supabase is not configured") ? "The database isn’t connected yet. If you run this site, add the Supabase keys in Vercel." : "Please try again. If it keeps happening, message ZEON on WhatsApp."}</p>
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={reset} style={{ font: "600 13.5px 'DM Sans'", color: "#fff", background: "#0064FB", border: 0, borderRadius: 999, padding: "12px 22px" }}>Try again</button>
        <a href="https://wa.me/2349027006456?s=t" style={{ font: "600 13.5px 'DM Sans'", padding: "12px 4px" }}>WhatsApp ZEON</a>
      </div>
    </div>
  );
}
