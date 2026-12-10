"use client";
import { useState } from "react";
import Link from "next/link";
import { data, type Pkg, type Media } from "@/lib/data";
import { openAssistant } from "@/components/Chat";

type Tab = "all" | "tandem" | "course" | "media";

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function ExperienceCard({ p }: { p: Pkg }) {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <article className="exp-card">
      <div className="exp-card-media">
        {showVideo && p.video ? (
          <video src={p.video} poster={p.image ?? undefined} controls autoPlay playsInline />
        ) : (
          p.image && <img src={p.image} alt={p.name} />
        )}
        <span className="ga-pkg-loc-pill">
          {p.flag && <img className="ga-flag" src={p.flag} alt="" />}
          {p.shortLocation}
        </span>
        {p.video && (
          <button
            type="button"
            className="exp-video-toggle"
            onClick={() => setShowVideo((v) => !v)}
          >
            {showVideo ? "Show photo" : "Play video"}
          </button>
        )}
      </div>

      <div className="exp-card-body">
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

        <p className="ga-pkg-summary">{p.summary}</p>

        <div className="ga-pkg-specs">
          {p.altitude && <span>{p.altitude}</span>}
          {p.freefall && <span>{p.freefall} freefall</span>}
          {p.duration && <span>{p.duration}</span>}
        </div>

        <ul className="ga-pkg-inc">
          {p.included.slice(0, 4).map((item) => (
            <li key={item}>
              <CheckIcon />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="exp-card-actions">
          <Link href={`/packages/${p.id}`} className="ga-btn-sm ga-btn-dark">
            Details & Book
          </Link>
          <button
            type="button"
            className="ga-btn-sm ga-btn-light"
            onClick={() => openAssistant(`I want to know more about ${p.name}`)}
          >
            Ask AI
          </button>
        </div>
      </div>
    </article>
  );
}

function GalleryCard({ m }: { m: Media }) {
  return (
    <figure className="ga-media-card">
      <div className="ga-media-frame exp-gallery-frame">
        {m.type === "video" ? (
          <video src={m.src} poster={m.poster ?? undefined} controls playsInline preload="metadata" />
        ) : (
          <img src={m.src} alt={m.caption} loading="lazy" />
        )}
        <span className="ga-media-pill">{m.location}</span>
      </div>
      <figcaption>
        <strong>{m.title}</strong>
        <span>{m.caption}</span>
        <button
          type="button"
          className="exp-inline-ask"
          onClick={() => openAssistant(`Tell me about the jump in ${m.location}: ${m.title}`)}
        >
          Ask assistant about this jump
        </button>
      </figcaption>
    </figure>
  );
}

export default function ExperiencesView() {
  const [tab, setTab] = useState<Tab>("all");

  const visiblePackages = data.packages.filter((p) => {
    if (tab === "tandem") return p.kind === "tandem";
    if (tab === "course") return p.kind === "course";
    return true;
  });

  return (
    <div className="wrap page-shell">
      <div className="page-head">
        <div>
          <p className="label">Explore & Book</p>
          <h1 className="h2">All skydiving experiences</h1>
          <p className="page-sub">
            Compare vetted tandem jumps and solo license courses, play real jump clips, or book your preferred date.
          </p>
        </div>
        <button type="button" className="btn btn-dark" onClick={() => openAssistant("Help me pick the best jump for me")}>
          Help me choose
        </button>
      </div>

      <div className="tab-bar" role="tablist" aria-label="Experience categories">
        <button type="button" role="tab" aria-selected={tab === "all"} onClick={() => setTab("all")}>
          All ({data.packages.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === "tandem"} onClick={() => setTab("tandem")}>
          Tandem Jumps ({data.packages.filter((p) => p.kind === "tandem").length})
        </button>
        <button type="button" role="tab" aria-selected={tab === "course"} onClick={() => setTab("course")}>
          Solo Courses ({data.packages.filter((p) => p.kind === "course").length})
        </button>
        <button type="button" role="tab" aria-selected={tab === "media"} onClick={() => setTab("media")}>
          Videos & Photos ({data.media.length})
        </button>
      </div>

      {tab === "media" ? (
        <div className="exp-grid">
          {data.media.map((m) => (
            <GalleryCard key={m.id} m={m} />
          ))}
        </div>
      ) : (
        <div className="exp-grid">
          {visiblePackages.map((p) => (
            <ExperienceCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}
