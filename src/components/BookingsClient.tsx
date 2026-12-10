"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { pkgById } from "@/lib/data";
import type { BookingRecord } from "@/lib/bookings";
import { openAssistant } from "@/components/Chat";
import { notifyBookingChanged } from "@/components/BookingForm";

type BookingTab = "all" | "requested" | "cancelled";

export default function BookingsClient() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<BookingTab>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      const json = await res.json();
      if (json.ok) setBookings(json.bookings);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const onUpdate = () => load();
    window.addEventListener("ga:booking-updated", onUpdate);
    return () => window.removeEventListener("ga:booking-updated", onUpdate);
  }, [load]);

  async function handleCancel(id: string) {
    setBusyId(id);
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "cancelled" }),
      });
      const json = await res.json();
      if (json.ok) {
        setBookings((prev) => prev.map((b) => (b.id === id ? json.booking : b)));
        notifyBookingChanged();
      }
    } finally {
      setBusyId(null);
    }
  }

  const requestedCount = bookings.filter((b) => b.status === "requested").length;
  const cancelledCount = bookings.filter((b) => b.status === "cancelled").length;
  const visible = bookings.filter((b) => (tab === "all" ? true : b.status === tab));

  return (
    <div className="wrap page-shell">
      <div className="page-head">
        <div>
          <p className="label">Your Jumps</p>
          <h1 className="h2">My Bookings</h1>
          <p className="page-sub">
            Booking requests are confirmed with the dropzone operator on WhatsApp. Nothing is charged online.
          </p>
        </div>
        <div className="page-head-btns">
          <Link href="/experiences" className="btn btn-light">
            Browse packages
          </Link>
          <button type="button" className="btn btn-dark" onClick={() => openAssistant("I want to book a skydiving jump")}>
            New booking in chat
          </button>
        </div>
      </div>

      <div className="tab-bar" role="tablist" aria-label="Filter bookings">
        <button type="button" role="tab" aria-selected={tab === "all"} onClick={() => setTab("all")}>
          All ({bookings.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === "requested"} onClick={() => setTab("requested")}>
          Active Requests ({requestedCount})
        </button>
        <button type="button" role="tab" aria-selected={tab === "cancelled"} onClick={() => setTab("cancelled")}>
          Cancelled ({cancelledCount})
        </button>
      </div>

      {loading ? (
        <div className="empty-box">Loading your booking requests...</div>
      ) : visible.length === 0 ? (
        <div className="empty-box">
          <h3>No booking requests here yet</h3>
          <p className="ga-muted">
            Pick a dropzone or ask the booking assistant to schedule a jump date.
          </p>
          <div className="empty-actions">
            <Link href="/experiences" className="ga-btn-sm ga-btn-dark">
              Explore jumps
            </Link>
            <button type="button" className="ga-btn-sm ga-btn-light" onClick={() => openAssistant("Help me book a jump")}>
              Ask assistant
            </button>
          </div>
        </div>
      ) : (
        <div className="booking-list">
          {visible.map((b) => {
            const pkg = pkgById(b.packageId);
            return (
              <article key={b.id} className="booking-row">
                {pkg?.image && <img className="booking-row-img" src={pkg.image} alt={pkg.name} />}
                <div className="booking-row-body">
                  <div className="booking-row-top">
                    <div>
                      <span className={`status-pill status-${b.status}`}>
                        {b.status === "requested" ? "Requested · Pending WhatsApp confirm" : "Cancelled"}
                      </span>
                      <h3>{pkg?.name ?? b.packageId}</h3>
                      <p className="ga-muted">
                        {pkg?.location ?? ""} {b.tier ? `· ${b.tier}` : ""}
                      </p>
                    </div>
                    <span className="booking-ref">Ref #{b.id}</span>
                  </div>

                  <dl className="booking-row-meta">
                    <div><dt>Jump date</dt><dd>{b.date}</dd></div>
                    <div><dt>Jumper</dt><dd>{b.name}</dd></div>
                    <div><dt>WhatsApp</dt><dd>{b.phone}</dd></div>
                  </dl>

                  <div className="booking-row-actions">
                    {pkg && (
                      <Link href={`/packages/${pkg.id}`} className="ga-btn-sm ga-btn-light">
                        View package
                      </Link>
                    )}
                    <button
                      type="button"
                      className="ga-btn-sm ga-btn-light"
                      onClick={() => openAssistant(`Question about my booking #${b.id} for ${pkg?.name ?? b.packageId} on ${b.date}`)}
                    >
                      Ask assistant
                    </button>
                    {b.status === "requested" && (
                      <button
                        type="button"
                        className="ga-btn-sm ga-btn-danger"
                        disabled={busyId === b.id}
                        onClick={() => handleCancel(b.id)}
                      >
                        {busyId === b.id ? "Cancelling..." : "Cancel request"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
