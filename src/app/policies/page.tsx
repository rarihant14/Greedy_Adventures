import Chat from "@/components/Chat";
import PoliciesClient from "@/components/PoliciesClient";
import { SiteFooter, SiteNav } from "@/components/SiteChrome";

export const metadata = {
  title: "Policies & Safety — Greedy Adventures",
};

export default async function PoliciesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const valid = tab === "weather" || tab === "cancellations" || tab === "payment" ? tab : "safety";

  return (
    <>
      <SiteNav variant="light" />
      <main id="main">
        <PoliciesClient initialTab={valid} />
      </main>
      <SiteFooter />
      <Chat />
    </>
  );
}
