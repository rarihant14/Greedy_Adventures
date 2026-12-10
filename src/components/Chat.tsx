"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { data, pkgById, type Pkg, type Media } from "@/lib/data";
import type { BookingRecord } from "@/lib/bookings";
import BookingForm, { notifyBookingChanged } from "@/components/BookingForm";

type WidgetTab = "chat" | "packages" | "media" | "bookings";

export function openAssistant(prompt?: string) {
  window.dispatchEvent(new CustomEvent("ga:open-chat", { detail: { prompt } }));
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function PackageCard({ p, onBook }: { p: Pkg; onBook: (p: Pkg) => void }) {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <article className="ga-pkg-card">
      {p.image && (
        <div className="ga-pkg-media">
          {showVideo && p.video ? (
            <video src={p.video} poster={p.image} controls autoPlay playsInline />
          ) : (
            <img src={p.image} alt={p.name} />
          )}
          <span className="ga-pkg-loc-pill">
            {p.flag && <img className="ga-flag" src={p.flag} alt="" />}
            {p.shortLocation}
          </span>
          {p.video ? (
            <button
              type="button"
              className="exp-video-toggle"
              onClick={() => setShowVideo((v) => !v)}
            >
              {showVideo ? "Photo" : "Play video"}
            </button>
          ) : (
            p.duration && <span className="ga-pkg-dur-pill">{p.duration}</span>
          )}
        </div>
      )}
      <div className="ga-pkg-body">
        <div className="ga-pkg-top">
          <div>
            <h3>{p.name}</h3>
            <p className="ga-muted">{p.location}</p>
          </div>
          <div className="ga-pkg-price">
            <span>From</span>
            <strong>{p.price}</strong>
          </div>
        </div>
        {p.summary && <p className="ga-pkg-summary">{p.summary}</p>}
        {(p.altitude || p.freefall || p.duration) && (
          <div className="ga-pkg-specs">
            {p.altitude && <span>{p.altitude}</span>}
            {p.freefall && <span>{p.freefall} freefall</span>}
            {p.duration && <span>{p.duration}</span>}
          </div>
        )}
        {p.included.length > 0 && (
          <ul className="ga-pkg-inc">
            {p.included.map((item) => (
              <li key={item}>
                <CheckIcon />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="ga-pkg-actions">
          <button type="button" className="ga-btn-sm ga-btn-dark" onClick={() => onBook(p)}>
            Book this jump
          </button>
          <Link className="ga-btn-sm ga-btn-light" href={`/packages/${p.id}`}>
            Full details
          </Link>
        </div>
      </div>
    </article>
  );
}

function MediaCard({ m, onAsk }: { m: Media; onAsk?: (m: Media) => void }) {
  return (
    <figure className="ga-media-card">
      <div className="ga-media-frame">
        {m.type === "video" ? (
          <video
            src={m.src}
            poster={m.poster ?? undefined}
            controls
            playsInline
            preload="metadata"
            aria-label={m.caption}
          />
        ) : (
          <img src={m.src} alt={m.caption} />
        )}
        {m.location && <span className="ga-media-pill">{m.location}</span>}
      </div>
      <figcaption>
        {m.title && <strong>{m.title}</strong>}
        <span>{m.caption}</span>
        {onAsk && (
          <button type="button" className="exp-inline-ask" onClick={() => onAsk(m)}>
            Ask about this jump
          </button>
        )}
      </figcaption>
    </figure>
  );
}

const STARTER_PROMPTS = [
  "Compare all tandem jump packages",
  "Show me Dubai & Pattaya jump videos",
  "What are the weight and age limits?",
  "Book Sea View Tandem Skydive in Pattaya",
];

export default function Chat() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<WidgetTab>("chat");
  const [pkgFilter, setPkgFilter] = useState<"all" | "tandem" | "course">("all");
  const [mediaFilter, setMediaFilter] = useState<"all" | "video" | "image">("video");
  const [directBookingPkg, setDirectBookingPkg] = useState<Pkg | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const pendingPromptRef = useRef<string | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, setMessages, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      const json = await res.json();
      if (json.ok) setBookings(json.bookings);
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
    const onBookingUpdated = () => loadBookings();
    window.addEventListener("ga:booking-updated", onBookingUpdated);
    return () => window.removeEventListener("ga:booking-updated", onBookingUpdated);
  }, [loadBookings]);

  useEffect(() => {
    if (tab === "bookings") {
      loadBookings();
    }
  }, [tab, loadBookings]);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ prompt?: string; tab?: WidgetTab }>).detail;
      setOpen(true);
      setTab(detail?.tab ?? "chat");
      if (detail?.prompt) {
        if (status === "ready") {
          sendMessage({ text: detail.prompt });
        } else {
          pendingPromptRef.current = detail.prompt;
        }
      }
    };
    window.addEventListener("ga:open-chat", onOpen);
    return () => window.removeEventListener("ga:open-chat", onOpen);
  }, [sendMessage, status]);

  useEffect(() => {
    if (status === "ready" && pendingPromptRef.current) {
      const p = pendingPromptRef.current;
      pendingPromptRef.current = null;
      sendMessage({ text: p });
    }
  }, [status, sendMessage]);

  useEffect(() => {
    if (tab === "chat" && logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, status, open, tab]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTab("chat");
    if (status !== "ready") {
      pendingPromptRef.current = trimmed;
      return;
    }
    sendMessage({ text: trimmed });
    setInput("");
  };

  async function cancelBookingItem(id: string) {
    setCancellingId(id);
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
      setCancellingId(null);
    }
  }

  const activeBookingsCount = bookings.filter((b) => b.status === "requested").length;

  return (
    <>
      {!open && (
        <button
          type="button"
          className="ga-launch btn btn-dark is-ready"
          onClick={() => setOpen(true)}
          aria-label="Open booking assistant"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span className="roll" data-label="Plan your jump">
            <span className="roll-text">Plan your jump</span>
          </span>
          {activeBookingsCount > 0 && <span className="ga-launch-count">{activeBookingsCount}</span>}
        </button>
      )}

      {open && (
        <section className="ga-widget" aria-label="Greedy Adventures booking assistant">
          <header className="ga-widget-head">
            <div className="ga-widget-title">
              <span className="ga-status-dot" aria-hidden="true" />
              <div>
                <strong>Greedy Adventures</strong>
                <span>Booking assistant · Vetted dropzones</span>
              </div>
            </div>
            <div className="ga-widget-controls">
              {tab === "chat" && messages.length > 0 && (
                <button
                  type="button"
                  className="ga-icon-btn"
                  onClick={() => setMessages([])}
                  aria-label="Start new chat"
                  title="New chat"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                className="ga-icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                title="Close"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </header>

          <div className="ga-widget-tabs" role="tablist" aria-label="Assistant views">
            <button type="button" role="tab" aria-selected={tab === "chat"} onClick={() => setTab("chat")}>
              Chat
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "packages"}
              onClick={() => {
                setDirectBookingPkg(null);
                setTab("packages");
              }}
            >
              Packages
            </button>
            <button type="button" role="tab" aria-selected={tab === "media"} onClick={() => setTab("media")}>
              Media
            </button>
            <button type="button" role="tab" aria-selected={tab === "bookings"} onClick={() => setTab("bookings")}>
              Bookings{activeBookingsCount > 0 ? ` (${activeBookingsCount})` : ""}
            </button>
          </div>

          {tab === "chat" && (
            <>
              <div className="ga-log" ref={logRef}>
                {messages.length === 0 && (
                  <div className="ga-welcome">
                    <p className="ga-welcome-kicker">First-time skydiver?</p>
                    <h4>Pick a dropzone, watch real jump clips, or request a date.</h4>
                    <p className="ga-muted">
                      Answers come strictly from Greedy Adventures packages and dropzone policies. Nothing is booked until you confirm.
                    </p>
                    <div className="ga-prompts">
                      {STARTER_PROMPTS.map((q) => (
                        <button key={q} type="button" className="ga-prompt-chip" onClick={() => send(q)}>
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((m) => (
                  <div key={m.id} className={`ga-msg ${m.role}`}>
                    {m.parts.map((part, i) => {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      const out = (part as any).output;
                      if (part.type === "text" && part.text.trim()) {
                        return <p key={i} className="ga-bubble">{part.text}</p>;
                      }
                      if (part.type === "tool-showPackages" && part.state === "output-available") {
                        return (
                          <div key={i} className="ga-cards">
                            {(out.packages as Pkg[]).map((p) => (
                              <PackageCard
                                key={p.id}
                                p={p}
                                onBook={(pkg) => send(`I want to book ${pkg.name}`)}
                              />
                            ))}
                          </div>
                        );
                      }
                      if (part.type === "tool-showMedia" && part.state === "output-available") {
                        return (
                          <div key={i} className="ga-cards">
                            {(out.media as Media[]).map((x) => (
                              <MediaCard key={x.id} m={x} />
                            ))}
                          </div>
                        );
                      }
                      if (part.type === "tool-proposeBooking" && part.state === "output-available" && out.package) {
                        return <BookingForm key={i} p={out.package as Pkg} compact />;
                      }
                      if (part.type === "tool-handoffToHuman" && part.state === "output-available") {
                        const c = out.contact as { whatsapp: string; email: string; instagram?: string };
                        const waDigits = c.whatsapp.replace(/[^\d]/g, "");
                        return (
                          <div key={i} className="ga-handoff-card">
                            <p className="ga-book-eyebrow">Human support</p>
                            <h3>Talk to our team directly</h3>
                            <p className="ga-muted">We will check with the operator and call or message you back.</p>
                            <div className="ga-handoff-links">
                              <a className="ga-btn-sm ga-btn-dark" href={`https://wa.me/${waDigits}`} target="_blank" rel="noreferrer">
                                WhatsApp {c.whatsapp}
                              </a>
                              <a className="ga-btn-sm ga-btn-light" href={`mailto:${c.email}`}>
                                {c.email}
                              </a>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                ))}

                {(status === "submitted" || status === "streaming") && (
                  <div className="ga-typing" aria-live="polite">
                    <span />
                    <span />
                    <span />
                  </div>
                )}

                {error && (
                  <div className="ga-error-banner" role="alert">
                    Could not reach the assistant right now. Check your connection or API key and try again.
                  </div>
                )}
              </div>

              <form
                className="ga-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about prices, videos, weight limits..."
                  disabled={status !== "ready"}
                />
                <button type="submit" className="ga-send-btn" disabled={status !== "ready" || !input.trim()}>
                  Send
                </button>
              </form>
            </>
          )}

          {tab === "packages" && (
            <div className="ga-log">
              {directBookingPkg ? (
                <div className="ga-cards">
                  <button
                    type="button"
                    className="ga-btn-sm ga-btn-light ga-back-btn"
                    onClick={() => setDirectBookingPkg(null)}
                  >
                    Back to all packages
                  </button>
                  <BookingForm p={directBookingPkg} compact />
                </div>
              ) : (
                <>
                  <div className="ga-filter-row" role="group" aria-label="Filter packages">
                    <button type="button" aria-pressed={pkgFilter === "all"} onClick={() => setPkgFilter("all")}>
                      All ({data.packages.length})
                    </button>
                    <button type="button" aria-pressed={pkgFilter === "tandem"} onClick={() => setPkgFilter("tandem")}>
                      Tandem
                    </button>
                    <button type="button" aria-pressed={pkgFilter === "course"} onClick={() => setPkgFilter("course")}>
                      Courses
                    </button>
                  </div>
                  <div className="ga-cards">
                    {data.packages
                      .filter((p) => (pkgFilter === "all" ? true : p.kind === pkgFilter))
                      .map((p) => (
                        <PackageCard key={p.id} p={p} onBook={(pkg) => setDirectBookingPkg(pkg)} />
                      ))}
                  </div>
                </>
              )}
            </div>
          )}

          {tab === "media" && (
            <div className="ga-log">
              <div className="ga-filter-row" role="group" aria-label="Filter media">
                <button type="button" aria-pressed={mediaFilter === "video"} onClick={() => setMediaFilter("video")}>
                  Videos ({data.media.filter((m) => m.type === "video").length})
                </button>
                <button type="button" aria-pressed={mediaFilter === "image"} onClick={() => setMediaFilter("image")}>
                  Photos ({data.media.filter((m) => m.type === "image").length})
                </button>
                <button type="button" aria-pressed={mediaFilter === "all"} onClick={() => setMediaFilter("all")}>
                  All ({data.media.length})
                </button>
              </div>
              <div className="ga-cards">
                {data.media
                  .filter((m) => (mediaFilter === "all" ? true : m.type === mediaFilter))
                  .map((m) => (
                    <MediaCard
                      key={m.id}
                      m={m}
                      onAsk={(item) => send(`Tell me about jumping in ${item.location}: ${item.title}`)}
                    />
                  ))}
              </div>
            </div>
          )}

          {tab === "bookings" && (
            <div className="ga-log">
              <div className="ga-bookings-bar">
                <span className="ga-muted">Confirmed requests are saved locally</span>
                <Link href="/bookings" className="ga-inline-link" onClick={() => setOpen(false)}>
                  Full page
                </Link>
              </div>
              {bookingsLoading ? (
                <div className="ga-welcome">Loading bookings...</div>
              ) : bookings.length === 0 ? (
                <div className="ga-welcome">
                  <h4>No bookings yet</h4>
                  <p className="ga-muted">Choose a package in the Packages tab or ask in Chat to request a date.</p>
                  <div className="ga-prompts">
                    <button type="button" className="ga-prompt-chip" onClick={() => setTab("packages")}>
                      Browse packages
                    </button>
                    <button type="button" className="ga-prompt-chip" onClick={() => send("Help me pick a jump to book")}>
                      Ask assistant
                    </button>
                  </div>
                </div>
              ) : (
                <div className="ga-cards">
                  {bookings.map((b) => {
                    const pkg = pkgById(b.packageId);
                    return (
                      <article key={b.id} className="ga-book-card">
                        <div className="booking-row-top">
                          <div>
                            <span className={`status-pill status-${b.status}`}>
                              {b.status === "requested" ? "Requested" : "Cancelled"}
                            </span>
                            <h3>{pkg?.name ?? b.packageId}</h3>
                            <p className="ga-muted">{b.tier ?? pkg?.price}</p>
                          </div>
                          <span className="booking-ref">#{b.id}</span>
                        </div>
                        <dl className="ga-book-dl">
                          <div><dt>Date</dt><dd>{b.date}</dd></div>
                          <div><dt>Name</dt><dd>{b.name}</dd></div>
                          <div><dt>WhatsApp</dt><dd>{b.phone}</dd></div>
                        </dl>
                        <div className="ga-book-btns">
                          {b.status === "requested" && (
                            <button
                              type="button"
                              className="ga-btn-sm ga-btn-danger"
                              disabled={cancellingId === b.id}
                              onClick={() => cancelBookingItem(b.id)}
                            >
                              {cancellingId === b.id ? "Cancelling..." : "Cancel"}
                            </button>
                          )}
                          <button
                            type="button"
                            className="ga-btn-sm ga-btn-light"
                            onClick={() => send(`I have a question about booking #${b.id} on ${b.date}`)}
                          >
                            Ask AI
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </>
  );
}
