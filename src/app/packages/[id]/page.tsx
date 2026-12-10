import { notFound } from "next/navigation";
import Chat from "@/components/Chat";
import PackageDetailClient from "@/components/PackageDetailClient";
import { SiteFooter, SiteNav } from "@/components/SiteChrome";
import { data, pkgById } from "@/lib/data";

export function generateStaticParams() {
  return data.packages.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pkg = pkgById(id);
  return {
    title: pkg ? `${pkg.name} — Greedy Adventures` : "Package — Greedy Adventures",
  };
}

export default async function PackageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pkg = pkgById(id);
  if (!pkg) notFound();

  return (
    <>
      <SiteNav variant="light" />
      <main id="main">
        <PackageDetailClient pkg={pkg} />
      </main>
      <SiteFooter />
      <Chat />
    </>
  );
}
