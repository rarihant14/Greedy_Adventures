"use client";
import { useState } from "react";
import { data } from "@/lib/data";
import { openAssistant } from "@/components/Chat";

type PolicyTab = "safety" | "weather" | "cancellations" | "payment";

export default function PoliciesClient({ initialTab = "safety" }: { initialTab?: PolicyTab }) {
  const [tab, setTab] = useState<PolicyTab>(initialTab);
  const waDigits = data.contact.whatsapp.replace(/[^\d]/g, "");

  return (
    <div className="wrap page-shell">
      <div className="page-head">
        <div>
          <p className="label">Before you jump</p>
          <h1 className="h2">Policies & safety rules</h1>
          <p className="page-sub">
            Official Greedy Adventures tandem requirements, weather guarantee, and cancellation terms.
          </p>
        </div>
        <button type="button" className="btn btn-dark" onClick={() => openAssistant("I have a question about weight limits or policies")}>
          Ask policy question
        </button>
      </div>

      <div className="tab-bar" role="tablist" aria-label="Policy sections">
        <button type="button" role="tab" aria-selected={tab === "safety"} onClick={() => setTab("safety")}>
          Safety & Weight
        </button>
        <button type="button" role="tab" aria-selected={tab === "weather"} onClick={() => setTab("weather")}>
          Weather & Reschedule
        </button>
        <button type="button" role="tab" aria-selected={tab === "cancellations"} onClick={() => setTab("cancellations")}>
          Cancellations
        </button>
        <button type="button" role="tab" aria-selected={tab === "payment"} onClick={() => setTab("payment")}>
          Payment & Insurance
        </button>
      </div>

      <div className="policy-card" role="tabpanel">
        {tab === "safety" && (
          <>
            <h2>Tandem requirements & operator authority</h2>
            <ul className="policy-list">
              {data.policies.tandemRequirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
              <li>
                <strong>Operator final say:</strong> {data.policies.operatorFinalSay}
              </li>
            </ul>
          </>
        )}

        {tab === "weather" && (
          <>
            <h2>Weather reschedule guarantee</h2>
            <ul className="policy-list">
              <li>
                <strong>Weather delays or stops:</strong> {data.policies.weather}
              </li>
              <li>
                <strong>Operator cancellations:</strong> {data.policies.operatorCancels}
              </li>
            </ul>
          </>
        )}

        {tab === "cancellations" && (
          <>
            <h2>Cancellations & no-shows</h2>
            <ul className="policy-list">
              <li>
                <strong>Tandem jumps:</strong> {data.policies.cancelTandem}
              </li>
              <li>
                <strong>AFF & A License courses:</strong> {data.policies.cancelCourse}
              </li>
              <li>
                <strong>No-shows:</strong> {data.policies.noShow}
              </li>
            </ul>
          </>
        )}

        {tab === "payment" && (
          <>
            <h2>Payment, media & insurance</h2>
            <ul className="policy-list">
              <li>
                <strong>How booking works:</strong> {data.policies.booking}
              </li>
              <li>
                <strong>Payment:</strong> {data.policies.payment}
              </li>
              <li>
                <strong>Photos & videos:</strong> {data.policies.media}
              </li>
              <li>
                <strong>Travel insurance:</strong> {data.policies.insurance}
              </li>
            </ul>
          </>
        )}

        <div className="policy-help">
          <p className="ga-muted">{data.policies.callback}</p>
          <div className="ga-handoff-links">
            <a className="ga-btn-sm ga-btn-dark" href={`https://wa.me/${waDigits}`} target="_blank" rel="noreferrer">
              WhatsApp {data.contact.whatsapp}
            </a>
            <a className="ga-btn-sm ga-btn-light" href={`mailto:${data.contact.email}`}>
              Email {data.contact.email}
            </a>
            <button
              type="button"
              className="ga-btn-sm ga-btn-light"
              onClick={() => openAssistant("I want to talk to a human about medical or custom requirements")}
            >
              Talk to a person
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
