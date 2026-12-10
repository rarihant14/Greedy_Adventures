import Chat from "@/components/Chat";
import BookingsClient from "@/components/BookingsClient";
import { SiteFooter, SiteNav } from "@/components/SiteChrome";

export const metadata = {
  title: "My Bookings — Greedy Adventures",
};

export default function BookingsPage() {
  return (
    <>
      <SiteNav variant="light" />
      <main id="main">
        <BookingsClient />
      </main>
      <SiteFooter />
      <Chat />
    </>
  );
}
