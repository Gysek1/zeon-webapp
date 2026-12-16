"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { B, ErrorText } from "@/components/ui";
import { postJSON } from "@/lib/useAuth";

export function ConfirmButton({ memberId, label }: { memberId: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <>
      <B kind="navy" disabled={busy} onClick={async () => { setBusy(true); setErr(""); const r = await postJSON(`/api/members/${memberId}`, { action: "confirm" }); setBusy(false); if (!r.ok) setErr(r.error || "Couldn’t confirm."); else router.refresh(); }}>
        {busy ? <span className="zspin" /> : null} {label}
      </B>
      <ErrorText>{err}</ErrorText>
    </>
  );
}
