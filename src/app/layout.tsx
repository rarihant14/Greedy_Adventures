import "./globals.css";
import { Inter, League_Gothic } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const leagueGothic = League_Gothic({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-league-gothic",
  display: "swap",
});

export const metadata = {
  title: "Greedy Adventures — Find your kind of adventure",
  description: "Skydive around the world. Pick a vetted dropzone, watch jump reels, and request a booking.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${leagueGothic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
