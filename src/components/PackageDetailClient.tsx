"use client";
import { useState } from "react";
import Link from "next/link";
import { data, type Pkg } from "@/lib/data";
import BookingForm from "@/components/BookingForm";
import { openAssistant } from "@/components/Chat";

type DetailTab = "overview" | "included" | "policies" | "media";

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export default function PackageDetailClient({ pkg }: { pkg: Pkg }) {
  const [tab, setTab] = useState<DetailTab>("overview");
  const [mediaMode, setMediaMode] = useState<"photo" | "video">("photo");

  const relatedMedia = data.media.filter(
    (m) =>
      m.location.toLowerCase().includes(pkg.shortLocation.toLowerCase()) ||
      m.title.toLowerCase().includes(pkg.name.split(",")[0].toLowerCase())
  );

  return (
    <div className="wrap page-shell">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/experiences">Experiences</Link>
        <span aria-hidden="true">/</span>
        <span>{pkg.name}</span>
      </nav>

      <div className="pkg-detail-grid">
        <div className="pkg-detail-main">
          <div className="pkg-detail-hero">
            {mediaMode === "video" && pkg.video ? (
              <video src={pkg.video} poster={pkg.image ?? undefined} controls autoPlay playsInline />
            ) : (
              pkg.image && <img src={pkg.image} alt={pkg.name} />
            )}
            <div className="pkg-detail-hero-bar">
              <span className="ga-pkg-loc-pill">
                {pkg.flag && <img className="ga-flag" src={pkg.flag} alt="" />}
                {pkg.location}
              </span>
              {pkg.video && (
                <div className="media-switch" role="group" aria-label="Media view">
                  <button
                    type="button"
                    aria-pressed={mediaMode === "photo"}
                    onClick={() => setMediaMode("photo")}
                  >
                    Photo
                  </button>
                  <button
                    type="button"
                    aria-pressed={mediaMode === "video"}
                    onClick={() => setMediaMode("video")}
                  >
                    Watch video
                  </button>
                </div>
              )}
            </div>
          </div>

          <h1 className="pkg-detail-title">{pkg.name}</h1>
          <p className="pkg-detail-sub">{pkg.summary}</p>

          <ul className="facts">
            <li>
              <span className="f-num">{pkg.price}</span>
              <span className="f-lab">Starting price</span>
            </li>
            <li>
              <span className="f-num">{pkg.altitude ?? "13,000 ft"}</span>
              <span className="f-lab">Jump altitude</span>
            </li>
            <li>
              <span className="f-num">{pkg.duration ?? "Half day"}</span>
              <span className="f-lab">{pkg.freefall ? `${pkg.freefall} freefall` : "Duration"}</span>
            </li>
          </ul>

          <div className="tab-bar pkg-tabs" role="tablist" aria-label="Package details">
            <button type="button" role="tab" aria-selected={tab === "overview"} onClick={() => setTab("overview")}>
              Packages & Pricing
            </button>
            <button type="button" role="tab" aria-selected={tab === "included"} onClick={() => setTab("included")}>
              What&apos;s Included
            </button>
            <button type="button" role="tab" aria-selected={tab === "policies"} onClick={() => setTab("policies")}>
              Safety & Policies
            </button>
            <button type="button" role="tab" aria-selected={tab === "media"} onClick={() => setTab("media")}>
              Photos & Videos ({relatedMedia.length})
            </button>
          </div>

          {tab === "overview" && (
            <section className="tab-panel" role="tabpanel">
              <h2>Available options</h2>
              <div className="tier-list">
                {pkg.tiers.map((t) => (
                  <div key={t.name} className="tier-row">
                    <div>
                      <strong>{t.name}</strong>
                      <p className="ga-muted">{t.note}</p>
                    </div>
                    <div className="tier-row-price">{t.price}</div>
                  </div>
                ))}
              </div>
              <div className="detail-ask-box">
                <p>Have questions about camera angles, timings, or transfers for {pkg.shortLocation}?</p>
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => openAssistant(`Tell me about ${pkg.name} tiers, timings, and what to wear`)}
                >
                  Ask AI assistant
                </button>
              </div>
            </section>
          )}

          {tab === "included" && (
            <section className="tab-panel" role="tabpanel">
              <h2>Included in this package</h2>
              <ul className="incl-list">
                {pkg.included.map((item) => (
                  <li key={item} className="incl-yes">
                    <CheckIcon />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {pkg.notIncluded && pkg.notIncluded.length > 0 && (
                <>
                  <h3 className="sub-h3">Not included</h3>
                  <ul className="incl-list">
                    {pkg.notIncluded.map((item) => (
                      <li key={item} className="incl-no">
                        <MinusIcon />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}

          {tab === "policies" && (
            <section className="tab-panel" role="tabpanel">
              <h2>Safety, weather & cancellation rules</h2>
              <ul className="policy-list">
                {data.policies.tandemRequirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
                <li><strong>Weather:</strong> {data.policies.weather}</li>
                <li><strong>Payment:</strong> {data.policies.payment}</li>
                <li>
                  <strong>Cancellations:</strong>{" "}
                  {pkg.kind === "course" ? data.policies.cancelCourse : data.policies.cancelTandem}
                </li>
                <li><strong>Final say:</strong> {data.policies.operatorFinalSay}</li>
              </ul>
            </section>
          )}

          {tab === "media" && (
            <section className="tab-panel" role="tabpanel">
              <h2>Photos & videos from {pkg.shortLocation}</h2>
              <div className="detail-media-grid">
                {relatedMedia.map((m) => (
                  <figure key={m.id} className="ga-media-card">
                    <div className="ga-media-frame">
                      {m.type === "video" ? (
                        <video src={m.src} poster={m.poster ?? undefined} controls playsInline preload="metadata" />
                      ) : (
                        <img src={m.src} alt={m.caption} />
                      )}
                    </div>
                    <figcaption>
                      <strong>{m.title}</strong>
                      <span>{m.caption}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="pkg-detail-side">
          <BookingForm p={pkg} />
          <div className="side-help-card">
            <h4>Prefer to chat first?</h4>
            <p className="ga-muted">Ask our AI assistant about weight limits, weather, or compare packages.</p>
            <button
              type="button"
              className="ga-btn-sm ga-btn-light ga-btn-full"
              onClick={() => openAssistant(`Show me ${pkg.name} and answer my first-timer questions`)}
            >
              Open booking assistant
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
