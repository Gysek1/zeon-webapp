import { PublicPage } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { AccessoriesStep } from "@/components/flow/AccessoriesStep";

export const metadata = { title: "Accessories & other products" };

export default function Accessories() {
  return (
    <PublicPage active="">
      <Section pad="32px clamp(20px,3vw,40px) 90px"><AccessoriesStep publicMode initial={{}} admin={false} nextHref="/start" /></Section>
    </PublicPage>
  );
}
