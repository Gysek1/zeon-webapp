import { redirect } from "next/navigation";
import { Section, Tag } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { AccessoriesStep } from "@/components/flow/AccessoriesStep";
import { MemberHeader } from "@/components/flow/MemberHeader";
import { memberPage } from "@/lib/guards";
import { admin } from "@/lib/supabase/admin";
import { fmtDate } from "@/lib/orders";
import * as T from "@/lib/tokens";

export const metadata = { title: "Accessories & other products" };

export default async function MemberAccessories({ params }: { params: Promise<{ mid: string }> }) {
  const { mid } = await params;
  const { m, order } = await memberPage(mid, `/my/${mid}/accessories`);
  if (order.kind === "team") redirect(`/my/${mid}`);
  if (m.paid) redirect(`/my/${mid}/review`);
  let banner = null;
  if (order.kind === "group") {
    const { data: owner } = await admin().from("profiles").select("full_name").eq("id", order.owner_id).maybeSingle();
    banner = (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", background: T.NAVY, borderRadius: 14, padding: "14px 18px", marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Icon name="users" size={22} color={T.GOLD} />
          <div><div style={{ font: `600 14px ${T.P}`, color: "#fff" }}>Ordering with {order.title}</div><div style={{ font: `400 12.5px ${T.D}`, color: "rgba(255,255,255,.72)" }}>Rep: {owner?.full_name || "your representative"} · add your own extras · you pay 100% for your order{order.deadline ? ` · closes ${fmtDate(order.deadline)}` : ""}</div></div>
        </div>
        <Tag>{order.code}</Tag>
      </div>
    );
  }
  return (
    <>
      <MemberHeader order={order} m={m} cur={3} back={`/my/${mid}/design`} />
      <Section pad="32px clamp(20px,3vw,40px) 90px">
        <AccessoriesStep target={{ orderId: order.id, memberId: mid }} initial={m.accessories} admin={false} nextHref={`/my/${mid}/customise`} backHref={`/my/${mid}/design`} banner={banner} />
      </Section>
    </>
  );
}
