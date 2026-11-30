import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = pageMeta({
  path: "/product",
  title: "Insyder — Product tour",
  description: "A tour of Insyder: Discover, Monitor, Accounts, Contact profiling and Outreach.",
});

export default function ProductPage() {
  return (
    <>
      <section className="pg-hero dk" aria-labelledby="pg-h">
        <div className="w">
      
          <span className="kick" style={{ display: "block", marginTop: "28px" }}>
            Product tour
          </span>
          <h1 className="h1" id="pg-h">
            Everything your team needs between a signal and a first meeting.
          </h1>
          <p className="sub">
            Five connected workflows, from finding accounts with a reason to talk to handing them to sales.
          </p>
          <div className="row">
            <Link className="btn b-hi" href="/demo">
              Book a demo
            </Link>
          </div>
          <nav className="anchors" aria-label="On this page">
            <a href="#discover">
              Discover
            </a>
            <a href="#monitor">
              Monitor
            </a>
            <a href="#accounts">
              Accounts
            </a>
            <a href="#contacts">
              Contact profiling
            </a>
            <a href="#outreach">
              Outreach
            </a>
          </nav>
        </div>
      </section>
      <section aria-label="Product overview">
        <div className="w">
          <div style={{ paddingTop: "72px" }}>
            <div className="frame-wrap" data-reveal>
              <Image
                src="/discover.png"
                alt="Insyder Discover screen, Choose leads step: four companies found, each with its signal, date, sources and a score out of 100, ready to assign to a researcher."
                width={3446}
                height={1826}
                sizes="(max-width: 1240px) 100vw, 1200px"
                priority
                style={{ display: "block", width: "100%", height: "auto" }}
              />
            </div>
          </div>
          <div className="frow" id="discover">
            <div className="ftxt" data-reveal>
              <span className="kick">
                Discover
              </span>
              <h2>
                Find companies with a reason to talk.
              </h2>
              <p className="lead">
                Describe the accounts you want in plain language and get matches saved with their sources.
              </p>
              <ul className="checks">
                <li>
                  Quick search or checked lists
                </li>
                <li>
                  Playbooks of signals
                </li>
                <li>
                  Review before spending
                </li>
              </ul>
            </div>
            <div data-reveal style={{ "--rd": "120ms" } as CSSProperties}>
              <div className="pnl" style={{ padding: "0", overflow: "hidden", background: "transparent", border: "0", boxShadow: "0 24px 60px -20px rgba(13,27,42,.15)" }}>
                <Image
                  src="/find-and-assign.png"
                  alt="Find & assign step-by-step workflow: Find leads, Choose leads, Assign researcher, Done"
                  width={1402}
                  height={718}
                  sizes="(max-width: 980px) 100vw, 560px"
                  style={{ display: "block", width: "100%", height: "auto", borderRadius: "14px" }}
                />
              </div>
              <p style={{ marginTop: "12px", fontSize: "13px", color: "#566070" }}>
                <Link href="/discover" style={{ color: "#0E6B67", fontWeight: "600" }}>
                  More on Discover →
                </Link>
              </p>
            </div>
          </div>
          <div className="frow rev" id="monitor">
            <div className="ftxt" data-reveal>
              <span className="kick">
                Monitor
              </span>
              <h2>
                Keep watching, so you don’t have to.
              </h2>
              <p className="lead">
                Monitors re-run playbooks on a schedule and log every new signal.
              </p>
              <ul className="checks">
                <li>
                  Daily, weekly or monthly
                </li>
                <li>
                  Filter detected signals
                </li>
                <li>
                  Changes flow into the account feed
                </li>
              </ul>
            </div>
            <div data-reveal style={{ "--rd": "120ms" } as CSSProperties}>
              <div className="pnl" style={{ padding: "0", overflow: "hidden", background: "transparent", border: "0", boxShadow: "0 24px 60px -20px rgba(13,27,42,.15)" }}>
                <Image
                  src="/signal-monitors.jpeg"
                  alt="Signal monitors: Infrastructure expansion, Hiring demand with active status and signal counts"
                  width={1600}
                  height={799}
                  sizes="(max-width: 980px) 100vw, 560px"
                  style={{ display: "block", width: "100%", height: "auto", borderRadius: "14px" }}
                />
              </div>
              <p style={{ marginTop: "12px", fontSize: "13px", color: "#566070" }}>
                <Link href="/monitor" style={{ color: "#0E6B67", fontWeight: "600" }}>
                  More on Monitor →
                </Link>
              </p>
            </div>
          </div>
          <div className="frow" id="accounts">
            <div className="ftxt" data-reveal>
              <span className="kick">
                Accounts
              </span>
              <h2>
                Every account, its evidence and its path to sales.
              </h2>
              <p className="lead">
                Watchlist, account brief, qualification, sales acceptance, pipeline and CRM.
              </p>
              <ul className="checks">
                <li>
                  Signals with sources and dates
                </li>
                <li>
                  Answers marked with their basis
                </li>
                <li>
                  Decisions on record
                </li>
              </ul>
            </div>
            <div data-reveal style={{ "--rd": "120ms" } as CSSProperties}>
              <div className="pnl" style={{ padding: "0", overflow: "hidden", background: "transparent", border: "0", boxShadow: "0 24px 60px -20px rgba(13,27,42,.15)" }}>
                <Image
                  src="/accounts-watchlist-v2.png"
                  alt="Accounts watchlist showing target accounts with priority score, tier and research status"
                  width={1562}
                  height={1007}
                  sizes="(max-width: 980px) 100vw, 560px"
                  style={{ display: "block", width: "100%", height: "auto", borderRadius: "14px" }}
                />
              </div>
              <p style={{ marginTop: "12px", fontSize: "13px", color: "#566070" }}>
                <Link href="/accounts" style={{ color: "#0E6B67", fontWeight: "600" }}>
                  More on Accounts →
                </Link>
              </p>
            </div>
          </div>
          <div className="frow rev" id="contacts">
            <div className="ftxt" data-reveal>
              <span className="kick">
                Contact profiling
              </span>
              <h2>
                Know who decides, and what to say.
              </h2>
              <p className="lead">
                Find decision makers with sources, then run a role hypothesis for each.
              </p>
              <ul className="checks">
                <li>
                  Sourced, unverified until checked
                </li>
                <li>
                  Roles to find
                </li>
                <li>
                  Ten-section role hypotheses
                </li>
              </ul>
            </div>
            <div data-reveal style={{ "--rd": "120ms" } as CSSProperties}>
              <div className="pnl" style={{ padding: "0", overflow: "hidden", background: "transparent", border: "0", boxShadow: "0 24px 60px -20px rgba(13,27,42,.15)" }}>
                <Image
                  src="/decision-makers.jpeg"
                  alt="Key decision makers (3 sourced): Jody Cushman, Kathleen Young, Branwen Cale with linked sources, email drafts, and LinkedIn notes."
                  width={1609}
                  height={977}
                  sizes="(max-width: 980px) 100vw, 560px"
                  style={{ display: "block", width: "100%", height: "auto", borderRadius: "14px" }}
                />
              </div>
              <p style={{ marginTop: "12px", fontSize: "13px", color: "#566070" }}>
                <Link href="/contact-profiling" style={{ color: "#0E6B67", fontWeight: "600" }}>
                  More on Contact profiling →
                </Link>
              </p>
            </div>
          </div>
          <div className="frow" id="outreach">
            <div className="ftxt" data-reveal>
              <span className="kick">
                Outreach
              </span>
              <h2>
                Every task carries its context.
              </h2>
              <p className="lead">
                Team tasks, clear instructions, drafts from reviewed evidence and partner handoffs.
              </p>
              <ul className="checks">
                <li>
                  One list for the whole team
                </li>
                <li>
                  Drafts for human review
                </li>
                <li>
                  Outcomes logged
                </li>
              </ul>
            </div>
            <div data-reveal style={{ "--rd": "120ms" } as CSSProperties}>
              <div className="pnl" style={{ padding: "0", overflow: "hidden", background: "transparent", border: "0", boxShadow: "0 24px 60px -20px rgba(13,27,42,.15)" }}>
                <Image
                  src="/team-tasks.png"
                  alt="Team tasks list showing research and email tasks with status, owner and due dates"
                  width={1200}
                  height={800}
                  sizes="(max-width: 980px) 100vw, 560px"
                  style={{ display: "block", width: "100%", height: "auto", borderRadius: "14px" }}
                />
              </div>
              <p style={{ marginTop: "12px", fontSize: "13px", color: "#566070" }}>
                <Link href="/outreach" style={{ color: "#0E6B67", fontWeight: "600" }}>
                  More on Outreach →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="cta-band dk" aria-labelledby="cta-h">
        <div className="w" data-reveal>
          <h2 id="cta-h">
            See every step on accounts like yours.
          </h2>
          <div className="row">
            <Link className="btn b-hi" href="/demo">
              Book a demo
            </Link>
            <Link className="btn b-ln" href="/contact-profiling">
              See a role hypothesis
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
