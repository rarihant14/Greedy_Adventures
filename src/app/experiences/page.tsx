import Chat from "@/components/Chat";
import ExperiencesView from "@/components/ExperiencesView";
import { SiteFooter, SiteNav } from "@/components/SiteChrome";

export const metadata = {
  title: "Experiences — Greedy Adventures",
};

export default function ExperiencesPage() {
  return (
    <>
      <SiteNav variant="light" />
      <main id="main">
        <ExperiencesView />
      </main>
      <SiteFooter />
      <Chat />
    </>
  );
}
