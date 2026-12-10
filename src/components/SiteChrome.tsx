"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { data } from "@/lib/data";
import { openAssistant } from "@/components/Chat";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/experiences", label: "Experiences" },
  { href: "/bookings", label: "My Bookings" },
  { href: "/policies", label: "Policies" },
];

export function SiteNav({ variant = "light" }: { variant?: "hero" | "light" }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={`nav${variant === "light" ? " nav-light" : ""}`} role="banner">
      <Link className="brand" href="/" aria-label="Greedy Adventures Home">
        <img
          src={data.brand.logo}
          alt="Greedy Adventures"
          className={variant === "hero" ? "logo-invert" : undefined}
        />
      </Link>

      <nav className="nav-links" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="nav-end">
        <div className="nav-menu">
          <button
            type="button"
            className="nav-menu-btn"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {menuOpen ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          {menuOpen && (
            <div className="nav-drawer" role="menu">
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openAssistant();
                }}
              >
                Ask assistant
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className={`btn ${variant === "hero" ? "btn-white" : "btn-dark"} btn-nav`}
          onClick={() => openAssistant()}
        >
          <span className="roll" data-label="Ask assistant">
            <span className="roll-text">Ask assistant</span>
          </span>
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const waDigits = data.contact.whatsapp.replace(/[^\d]/g, "");
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="brand-dark" href="/">
              <img src={data.brand.logo} alt="Greedy Adventures" className="logo-invert" />
            </Link>
            <p className="footer-about">
              Vetted tandem dropzones and solo skydiving courses across Thailand, India, Nepal, and Dubai.
            </p>
          </div>
          <div>
            <h4>Destinations</h4>
            <Link href="/packages/pattaya-tandem">Pattaya</Link>
            <Link href="/packages/dubai-palm-tandem">Dubai</Link>
            <Link href="/packages/mount-abu-tandem">Mount Abu</Link>
            <Link href="/packages/pokhara-tandem">Pokhara, Nepal</Link>
          </div>
          <div>
            <h4>Explore & Book</h4>
            <Link href="/experiences">All Experiences</Link>
            <Link href="/packages/pattaya-aff">AFF Course</Link>
            <Link href="/packages/pattaya-a-license">A License Course</Link>
            <Link href="/bookings">My Bookings</Link>
          </div>
          <div>
            <h4>Contact</h4>
            <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noreferrer">
              WhatsApp {data.contact.whatsapp}
            </a>
            <a href={`mailto:${data.contact.email}`}>{data.contact.email}</a>
            <a href="https://instagram.com/greedy_adventures" target="_blank" rel="noreferrer">
              {data.contact.instagram}
            </a>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => openAssistant("I want to talk to a human about a jump")}
            >
              Request a callback
            </button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Greedy Adventures</span>
          <nav aria-label="Legal and policies">
            <Link href="/policies">Safety & Weight</Link>
            <Link href="/policies?tab=weather">Weather Rules</Link>
            <Link href="/policies?tab=cancellations">Cancellations</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
