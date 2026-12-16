import { redirect } from "next/navigation";
import { CustomiseStep } from "@/components/flow/CustomiseStep";
import { MemberHeader } from "@/components/flow/MemberHeader";
import { memberPage } from "@/lib/guards";
import { CADRE_LABEL } from "@/lib/data";
import { instCode } from "@/lib/institutions";

export const metadata = { title: "Personalise" };
const FILL: Record<string, string> = { navy: "#1F2F5C", wine: "#6B1F2E", teal: "#138A8A", ceil: "#8FB4D9" };

export default async function MemberCustomise({ params }: { params: Promise<{ mid: string }> }) {
  const { mid } = await params;
  const { m, order } = await memberPage(mid, `/my/${mid}/customise`);
  if (order.kind === "team") redirect(`/my/${mid}`);
  if (m.paid) redirect(`/my/${mid}/review`);
  const nm = (m.full_name || "").replace(/^(dr|mrs|mr|ms|prof|pharm)\.?\s+/i, "").split(/\s+/);
  const isDr = /^dr\.?\s/i.test(m.full_name || "") || ["doc", "c_cons", "c_mo", "dent"].includes(m.details?.cadre);
  const l1 = `${isDr ? "DR. " : ""}${(nm[0] || "").toUpperCase()} ${(nm[1] || "").charAt(0).toUpperCase()}${nm[1] ? "." : ""}`.trim();
  const l2 = (m.department_name || CADRE_LABEL[m.details?.cadre] || "").toUpperCase().slice(0, 24);
  return (
    <>
      <MemberHeader order={order} m={m} cur={4} back={`/my/${mid}/accessories`} />
      <CustomiseStep target={{ orderId: order.id, memberId: mid }} initial={m.customisation} admin={false} instLogo={order.institution_logo} instShort={instCode(order.institution_name || order.title)}
        fillColour={FILL[m.design?.sketch?.colour || "navy"] || "#1F2F5C"} nextHref={`/my/${mid}/sizing`} defaults={{ l1, l2 }}
        lockedNote={order.customisation?.lock ? "Your representative has set the institution crest and placement for the team." : null} />
    </>
  );
}
