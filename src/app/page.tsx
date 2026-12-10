import Link from "next/link";
import Chat from "@/components/Chat";
import { AskButton, ReelStrip } from "@/components/HomepageInteractive";
import { SiteFooter, SiteNav } from "@/components/SiteChrome";
import { data } from "@/lib/data";

const DEST_PACKAGE_MAP: Record<string, string> = {
  pattaya: "pattaya-tandem",
  nepal: "pokhara-tandem",
  "mount-abu": "mount-abu-tandem",
  dubai: "dubai-palm-tandem",
};

function PromiseIcon({ id }: { id: string }) {
  if (id === "vetted") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (id === "whatsapp") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
        <path d="m9 16 2 2 4-4" />
      </svg>
    );
  }
  if (id === "price") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  );
}

export default function Home() {
  const tandem = data.packages.filter((p) => p.kind === "tandem");
  const courses = data.packages.filter((p) => p.kind === "course");

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <section className="hero" id="top">
        <img
          src={data.brand.heroImage}
          alt="A camera flyer and a tandem pair in freefall high above the horizon"
          className="hero-bg"
        />
        <div className="hero-shade" aria-hidden="true" />

        <SiteNav variant="hero" />

        <div className="hero-content">
          <h1>{data.brand.heroHeading}</h1>
          <p className="hero-sub">{data.brand.tagline}</p>
          <div className="hero-btns">
            <Link href="/experiences" className="btn btn-white">
              <span className="roll" data-label="Explore experiences">
                <span className="roll-text">Explore experiences</span>
              </span>
            </Link>
            <AskButton className="btn btn-dark" prompt="Help me pick my first skydive package">
              <span className="roll" data-label="Plan your jump">
                <span className="roll-text">Plan your jump</span>
              </span>
            </AskButton>
          </div>
        </div>

        <a className="hero-scroll" href="#destinations" aria-label="Scroll to destinations">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </a>
      </section>

      <main id="main">
        <section className="wrap places-block" id="destinations">
          <div className="places-head">
            <h2>Where to next?</h2>
            <div className="head-links">
              <Link href="/experiences" className="see-more">
                All experiences
              </Link>
              <AskButton className="see-more" prompt="Compare all available skydiving destinations">
                Compare in assistant
              </AskButton>
            </div>
          </div>

          <div className="places" aria-label="Destinations">
            {data.destinations.map((d) => {
              const pkgId = DEST_PACKAGE_MAP[d.id];
              return (
                <div key={d.id} className={`place${d.soon ? " is-soon" : ""}`}>
                  <img className="place-img" src={d.image} alt={d.alt} loading="lazy" />
                  <div className="place-shade" aria-hidden="true" />
                  <div className="place-body">
                    <img className="place-flag" src={d.flag} alt="" />
                    <div className="place-name">{d.name}</div>
                    {d.soon ? (
                      <>
                        <div className="place-soon">Coming soon</div>
                        <AskButton
                          className="place-ask"
                          prompt={`When will skydiving in ${d.name} open?`}
                        >
                          Ask about {d.name}
                        </AskButton>
                      </>
                    ) : (
                      <>
                        <dl className="place-spec">
                          <div>
                            <dt>Altitude</dt>
                            <dd>{d.altitude}</dd>
                          </div>
                          <div>
                            <dt>From</dt>
                            <dd>{d.fromPrice}</dd>
                          </div>
                        </dl>
                        <div className="place-btns">
                          {pkgId && (
                            <Link href={`/packages/${pkgId}`} className="place-link">
                              View jump
                            </Link>
                          )}
                          <AskButton
                            className="place-ask"
                            prompt={`Tell me about skydiving in ${d.name} and show packages`}
                          >
                            Ask AI
                          </AskButton>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="wrap why-block" aria-labelledby="why-heading">
          <div className="block-head">
            <div>
              <p className="label">Why</p>
              <h2 className="h2" id="why-heading">
                Greedy Adventures
              </h2>
            </div>
            <Link href="/policies" className="btn btn-light">
              Read safety &amp; policies
            </Link>
          </div>
          <ul className="why-grid">
            {data.promises.map((item) => (
              <li key={item.id} className="why-card">
                <span className="why-art">
                  <PromiseIcon id={item.id} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.subtitle}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap block" id="experiences">
          <div className="block-head">
            <div>
              <p className="label">Experiences</p>
              <h2 className="h2">Pick your first jump</h2>
            </div>
            <div className="head-links">
              <Link href="/experiences" className="btn btn-light">
                Browse all tabs
              </Link>
              <AskButton className="btn btn-dark" prompt="Show me photos and videos of your tandem jumps">
                Watch jump videos
              </AskButton>
            </div>
          </div>

          <div className="courses" aria-label="Tandem skydiving experiences">
            {tandem.map((p) => (
              <article key={p.id} className="course">
                <Link href={`/packages/${p.id}`} className="course-img">
                  {p.image && <img src={p.image} alt={p.name} loading="lazy" />}
                  {p.duration && <span className="course-tag">{p.duration}</span>}
                </Link>
                <div className="course-body">
                  <h3>
                    <Link href={`/packages/${p.id}`}>{p.name}</Link>
                  </h3>
                  <div className="course-meta">
                    <span className="fit">{p.location}</span>
                    <span>
                      {p.altitude}
                      {p.freefall ? ` · ${p.freefall} freefall` : ""}
                    </span>
                  </div>
                  <div className="course-foot">
                    <div className="course-price">
                      <span>From</span>
                      <strong>{p.price}</strong>
                    </div>
                    <div className="course-btn-row">
                      <Link href={`/packages/${p.id}`} className="course-ask course-link-btn">
                        Details
                      </Link>
                      <AskButton
                        className="course-ask"
                        prompt={`Show me details and video for ${p.name}`}
                      >
                        Ask / Book
                      </AskButton>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap block" id="learn">
          <div className="block-head">
            <div>
              <p className="label">Learn</p>
              <h2 className="h2">Ready to jump on your own?</h2>
            </div>
            <AskButton className="btn btn-light" prompt="Compare AFF Course and A License Course">
              Compare courses
            </AskButton>
          </div>

          <div className="courses courses-learn" aria-label="Skydiving courses">
            {courses.map((p) => (
              <article key={p.id} className="course">
                <Link href={`/packages/${p.id}`} className="course-img">
                  {p.image && <img src={p.image} alt={p.name} loading="lazy" />}
                  {p.duration && <span className="course-tag">{p.duration}</span>}
                </Link>
                <div className="course-body">
                  <h3>
                    <Link href={`/packages/${p.id}`}>{p.name}</Link>
                  </h3>
                  <div className="course-meta">
                    <span className="fit">{p.location}</span>
                    <span>{p.included.slice(0, 2).join(" · ")}</span>
                  </div>
                  <div className="course-foot">
                    <div className="course-price">
                      <span>From</span>
                      <strong>{p.price}</strong>
                    </div>
                    <div className="course-btn-row">
                      <Link href={`/packages/${p.id}`} className="course-ask course-link-btn">
                        Details
                      </Link>
                      <AskButton
                        className="course-ask"
                        prompt={`Tell me about ${p.name} and what is included`}
                      >
                        Ask / Book
                      </AskButton>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap block" id="memories">
          <div className="block-head">
            <div>
              <p className="label">Memories</p>
              <h2 className="h2">From the plane door</h2>
            </div>
            <p className="muted-hint">Click any reel to play or pause</p>
          </div>
          <ReelStrip reels={data.reels} />
        </section>

        <section className="finale" aria-labelledby="finale-heading">
          <div className="wrap finale-inner">
            <div className="finale-cta">
              <p className="label">Nervous? Good.</p>
              <h2 id="finale-heading">Ask away.</h2>
              <p>
                The questions first-timers ask most — prices, weight limits, weather rules, and real jump clips.
                Anything else, leave your number and a real person calls you back.
              </p>
              <AskButton className="btn btn-dark btn-wa" prompt="I'm a first-time skydiver — what should I know before booking?">
                Ask us anything
              </AskButton>
            </div>
            <div className="finale-photo">
              <img
                src={data.brand.finaleImage}
                alt="Skydiver in freefall against open sky"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <Chat />
    </>
  );
}
