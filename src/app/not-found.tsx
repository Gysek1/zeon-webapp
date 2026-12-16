import { PublicPage } from "@/components/Chrome";
import { Section, H1, Para, A } from "@/components/ui";

export default function NotFound() {
  return (
    <PublicPage active="">
      <Section pad="80px clamp(20px,4vw,48px)">
        <H1 size="36px">We couldn’t find that page</H1>
        <Para mb={20}>The link may be old, or the order may belong to a different account.</Para>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}><A href="/">Go home</A><A href="/me" kind="ghost">My dashboard</A><A href="/track" kind="ghost">Track an order</A></div>
      </Section>
    </PublicPage>
  );
}
