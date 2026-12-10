import raw from "@/data/greedy-adventures.json";

export type Pkg = (typeof raw.packages)[number];
export type PkgTier = Pkg["tiers"][number];
export type Media = (typeof raw.media)[number];
export type Destination = (typeof raw.destinations)[number];
export type Reel = (typeof raw.reels)[number];

export const data = raw;
export const pkgById = (id: string) => raw.packages.find((p) => p.id === id) ?? null;
export const mediaById = (id: string) => raw.media.find((m) => m.id === id) ?? null;
