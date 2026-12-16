import { VohLive } from "@/components/voh/VohLive";
import { currentProfile } from "@/lib/auth";

export const metadata = { title: "Voice of Healthcare — live conversation" };

export default async function Live() {
  const me = await currentProfile();
  return <VohLive me={me ? { name: me.full_name || "" } : null} />;
}
