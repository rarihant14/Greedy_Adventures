"use client";
import { useState } from "react";
import Link from "next/link";
import type { Pkg } from "@/lib/data";

export function notifyBookingChanged() {
  window.dispatchEvent(new CustomEvent("ga:booking-updated"));
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function BookingForm({
  p,
  compact = false,
  onSuccess,
}: {
  p: Pkg;
  compact?: boolean;
  onSuccess?: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const tiers = p.tiers && p.tiers.length > 0 ? p.tiers : [{ name: "Standard", price: p.price, note: p.location }];
  const [tierIdx, setTierIdx] = useState(0);
  const [form, setForm] = useState({ date: "", name: "", phone: "" });
  const [state, setState] = useState<"edit" | "review" | "saved">("edit");
  const [bookingId, setBookingId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activeTier = tiers[tierIdx] ?? tiers[0];
  const set = (k: "date" | "name" | "phone") => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function confirm() {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: p.id,
          tier: `${activeTier.name} (${activeTier.price})`,
          ...form,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setBookingId(json.booking.id);
        setState("saved");
        notifyBookingChanged();
        onSuccess?.();
      } else {
        setError(json.error || "Could not submit booking request.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (state === "saved") {
    return (
      <div className="ga-book-card ga-book-saved">
        <div className="ga-saved-badge">
          <CheckIcon />
          <span>Request received · #{bookingId}</span>
        </div>
        <h3>{p.name}</h3>
        <p className="ga-book-meta">
          {activeTier.name} · <strong>{activeTier.price}</strong>
        </p>
        <dl className="ga-book-dl">
          <div><dt>Date</dt><dd>{form.date}</dd></div>
          <div><dt>Jumper</dt><dd>{form.name}</dd></div>
          <div><dt>WhatsApp</dt><dd>{form.phone}</dd></div>
        </dl>
        <p className="ga-book-note">
          Nothing was charged. We will confirm availability with the dropzone and message you on WhatsApp at {form.phone}.
        </p>
        <div className="ga-book-btns">
          <Link href="/bookings" className="ga-btn-sm ga-btn-dark">
            View My Bookings
          </Link>
          <button
            type="button"
            className="ga-btn-sm ga-btn-light"
            onClick={() => {
              setForm({ date: "", name: "", phone: "" });
              setState("edit");
            }}
          >
            Book another
          </button>
        </div>
      </div>
    );
  }

  if (state === "review") {
    return (
      <div className="ga-book-card">
        <p className="ga-book-eyebrow">Step 2 of 2 · Review & confirm</p>
        <h3>Confirm your jump request</h3>
        <dl className="ga-book-dl">
          <div><dt>Package</dt><dd>{p.name}</dd></div>
          <div><dt>Option</dt><dd>{activeTier.name} ({activeTier.price})</dd></div>
          <div><dt>Location</dt><dd>{p.location}</dd></div>
          <div><dt>Date</dt><dd>{form.date}</dd></div>
          <div><dt>Name</dt><dd>{form.name}</dd></div>
          <div><dt>WhatsApp</dt><dd>{form.phone}</dd></div>
        </dl>
        <p className="ga-book-note">Nothing is saved or charged until you click Confirm request below.</p>
        {error && <p className="ga-book-err" role="alert">{error}</p>}
        <div className="ga-book-btns">
          <button type="button" className="ga-btn-sm ga-btn-dark" onClick={confirm} disabled={submitting}>
            {submitting ? "Sending..." : "Confirm request"}
          </button>
          <button type="button" className="ga-btn-sm ga-btn-light" onClick={() => setState("edit")} disabled={submitting}>
            Edit details
          </button>
        </div>
      </div>
    );
  }

  const ok = Boolean(form.date && form.name.trim() && form.phone.trim().length >= 6);

  return (
    <div className="ga-book-card">
      <div className="ga-book-head">
        {!compact && p.image && <img src={p.image} alt={p.name} />}
        {compact && p.image && <img src={p.image} alt={p.name} />}
        <div>
          <p className="ga-book-eyebrow">Booking request</p>
          <h3>{p.name}</h3>
          <p className="ga-muted">{p.shortLocation} · <strong>{activeTier.price}</strong></p>
        </div>
      </div>

      {tiers.length > 1 && (
        <div className="ga-tier-group" role="group" aria-label="Package option">
          <span className="ga-field-label">Select option</span>
          <div className="ga-tier-pills">
            {tiers.map((t, idx) => (
              <button
                key={t.name}
                type="button"
                className="ga-tier-pill"
                aria-pressed={idx === tierIdx}
                onClick={() => setTierIdx(idx)}
              >
                <span>{t.name}</span>
                <strong>{t.price}</strong>
              </button>
            ))}
          </div>
          <p className="ga-tier-note">{activeTier.note}</p>
        </div>
      )}

      <div className="ga-book-fields">
        <label className="ga-field">
          <span className="ga-field-label">Preferred jump date</span>
          <input type="date" min={today} value={form.date} onChange={set("date")} />
        </label>
        <label className="ga-field">
          <span className="ga-field-label">Your full name</span>
          <input placeholder="e.g. Aarav Mehta" value={form.name} onChange={set("name")} />
        </label>
        <label className="ga-field">
          <span className="ga-field-label">WhatsApp number</span>
          <input inputMode="tel" placeholder="+91 98765 43210" value={form.phone} onChange={set("phone")} />
        </label>
      </div>

      <button type="button" className="ga-btn-sm ga-btn-dark ga-btn-full" disabled={!ok} onClick={() => setState("review")}>
        Review request
      </button>
    </div>
  );
}
