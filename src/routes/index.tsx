import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  ArrowDown,
  Braces,
  Cpu,
  Download,
  Gauge,
  Menu,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import interfaceAsset from "@/assets/iridium-interface.png.asset.json";

const CharacterScene = lazy(() => import("@/components/CharacterScene"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Iridium — Precision Roblox Executor" },
      {
        name: "description",
        content:
          "Meet Iridium, a precise and focused Windows executor with a powerful editor and streamlined workflow.",
      },
      { property: "og:title", content: "Iridium — Precision Roblox Executor" },
      {
        property: "og:description",
        content: "A focused Windows executor built around speed, clarity, and control.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IridiumPage,
});

function MeteorMark({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={compact ? "size-7" : "size-9"}
      viewBox="0 0 48 48"
      aria-hidden="true"
      fill="none"
    >
      <path d="M7 41 19 18 41 7 30 29 7 41Z" fill="currentColor" opacity=".18" />
      <path d="m8 40 18-11L40 8 29 21 8 40Z" fill="currentColor" />
      <path d="m18 31 11-10 4 4-15 6Z" fill="var(--color-background)" opacity=".9" />
      <path d="M5 26 19 19M10 34l12-9" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function SignalField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0.72;
    let pointerY = 0.28;
    type Meteor = { x: number; y: number; length: number; speed: number; width: number; alpha: number };
    let meteors: Meteor[] = [];

    const resetMeteor = (meteor: Meteor, initial = false) => {
      meteor.x = Math.random() * (width + 360) - 120;
      meteor.y = initial ? Math.random() * height : -120 - Math.random() * 360;
      meteor.length = 70 + Math.random() * 150;
      meteor.speed = 5 + Math.random() * 8;
      meteor.width = Math.random() > 0.82 ? 2 : 1;
      meteor.alpha = 0.28 + Math.random() * 0.58;
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = Math.min(window.innerHeight, 960);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const meteorCount = Math.max(7, Math.min(16, Math.floor(width / 110)));
      meteors = Array.from({ length: meteorCount }, (_, index) => {
        const meteor = { x: 0, y: 0, length: 0, speed: 0, width: 1, alpha: 0 };
        resetMeteor(meteor, true);
        meteor.y -= index * 65;
        return meteor;
      });
    };

    const move = (event: PointerEvent) => {
      pointerX = event.clientX / Math.max(width, 1);
      pointerY = event.clientY / Math.max(height, 1);
    };

    const draw = (time = 0) => {
      context.clearRect(0, 0, width, height);
      const count = Math.min(110, Math.floor(width / 11));
      for (let i = 0; i < count; i += 1) {
        const seed = (i * 9137) % 997;
        const x = ((seed / 997) * width + pointerX * (i % 4) * 4) % width;
        const y = (((i * 47) % 101) / 101) * height + pointerY * ((i % 5) - 2) * 3;
        const shimmer = reduced ? 0.45 : 0.28 + Math.sin(time * 0.0015 + i) * 0.18;
        context.fillStyle = `rgba(242,242,242,${Math.max(0.08, shimmer)})`;
        context.fillRect(x, y, i % 17 === 0 ? 2 : 1, i % 17 === 0 ? 2 : 1);
      }
      const beamX = pointerX * width;
      const beamY = pointerY * height;
      const glow = context.createRadialGradient(beamX, beamY, 0, beamX, beamY, 260);
      glow.addColorStop(0, "rgba(217,31,44,.11)");
      glow.addColorStop(1, "rgba(217,31,44,0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      for (const meteor of meteors) {
        const tailX = meteor.x - meteor.length * 0.58;
        const tailY = meteor.y - meteor.length;
        const trail = context.createLinearGradient(tailX, tailY, meteor.x, meteor.y);
        trail.addColorStop(0, "rgba(217,31,44,0)");
        trail.addColorStop(0.72, `rgba(217,31,44,${meteor.alpha * 0.48})`);
        trail.addColorStop(1, `rgba(242,242,242,${meteor.alpha})`);
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(meteor.x, meteor.y);
        context.strokeStyle = trail;
        context.lineWidth = meteor.width;
        context.lineCap = "round";
        context.stroke();
        context.beginPath();
        context.arc(meteor.x, meteor.y, meteor.width * 1.35, 0, Math.PI * 2);
        context.fillStyle = `rgba(255,255,255,${meteor.alpha})`;
        context.fill();

        if (!reduced) {
          meteor.y += meteor.speed;
          meteor.x += meteor.speed * 0.58;
          if (meteor.y - meteor.length > height || meteor.x - meteor.length > width) resetMeteor(meteor);
        }
      }
      if (!reduced) frame = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="signal-field" aria-hidden="true" />;
}

const WORD_PATHS = [
  "M18 10V110",
  "M52 110V10H84C98 10 104 19 104 33C104 47 98 56 84 56H52M84 56L104 110",
  "M132 10V110",
  "M160 110V10H178C202 10 216 32 216 60C216 88 202 110 178 110Z",
  "M244 10V110",
  "M274 10V78C274 98 284 110 298 110C312 110 322 98 322 78V10",
  "M350 110V10L384 62L418 10V110",
];

function IntroMark() {
  return (
    <svg className="intro-mark" viewBox="0 0 48 48" aria-hidden="true" fill="none">
      <path className="trace" d="M7 41 19 18 41 7 30 29 7 41Z" pathLength={1} />
      <path className="trace t2" d="m8 40 18-11L40 8 29 21 8 40Z" pathLength={1} />
      <g className="solid">
        <path d="M7 41 19 18 41 7 30 29 7 41Z" fill="currentColor" opacity=".18" />
        <path d="m8 40 18-11L40 8 29 21 8 40Z" fill="currentColor" />
        <path d="m18 31 11-10 4 4-15 6Z" fill="var(--color-background)" opacity=".9" />
        <path d="M5 26 19 19M10 34l12-9" stroke="currentColor" strokeWidth="2" />
      </g>
    </svg>
  );
}

function IntroWord() {
  return (
    <svg className="intro-word" viewBox="0 0 440 120" aria-hidden="true" fill="none">
      {WORD_PATHS.map((d, index) => (
        <path
          key={index}
          className="letter"
          style={{ "--i": index } as CSSProperties}
          d={d}
          pathLength={1}
        />
      ))}
    </svg>
  );
}

function IntroSequence({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<"run" | "exit">("run");
  const [count, setCount] = useState(0);
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      doneRef.current();
      return;
    }
    const start = performance.now();
    const total = 1650;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / total);
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase("exit");
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className={`intro-overlay${phase === "exit" ? " is-exiting" : ""}`}
      onAnimationEnd={(event) => {
        if (event.animationName === "intro-exit") doneRef.current();
      }}
    >
      <div className="intro-stage">
        <IntroMark />
        <div className="intro-word-wrap">
          <IntroWord />
          <span className="intro-scan" />
        </div>
        <div className="intro-counter">
          <span>INITIALIZING IRIDIUM</span>
          <strong>{String(count).padStart(3, "0")}%</strong>
          <i className="intro-track"><b style={{ transform: `scaleX(${count / 100})` }} /></i>
        </div>
      </div>
    </div>
  );
}

function SignalCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.body.classList.add("signal-cursor");
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let ringX = x;
    let ringY = y;
    let raf = 0;
    let active = false;
    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      const target = event.target as Element | null;
      const hover = Boolean(target?.closest?.("a, button, .bento-card"));
      if (hover !== active) {
        active = hover;
        ringRef.current?.classList.toggle("is-active", active);
      }
    };
    const tick = () => {
      ringX += (x - ringX) * 0.18;
      ringY += (y - ringY) * 0.18;
      if (ringRef.current) ringRef.current.style.transform = `translate(${ringX}px, ${ringY}px)`;
      if (dotRef.current) dotRef.current.style.transform = `translate(${x}px, ${y}px)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.body.classList.remove("signal-cursor");
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}

function ProductWindow() {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--tilt-x", `${y * -2.6}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${x * 3.5}deg`);
  };

  const reset = () => {
    ref.current?.style.setProperty("--tilt-x", "0deg");
    ref.current?.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <div className="product-stage" onPointerMove={handleMove} onPointerLeave={reset} ref={ref}>
      <div className="product-glow" />
      <figure className="interface-frame">
        <img src={interfaceAsset.url} alt="Iridium executor interface showing the Explorer, script workspace, and terminal" />
      </figure>
    </div>
  );
}

function IridiumPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const completeIntro = useCallback(() => setIntroDone(true), []);

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("intro-lock", !introDone);
    return () => document.documentElement.classList.remove("intro-lock");
  }, [introDone]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = document.querySelectorAll<HTMLElement>("[data-magnetic]");
    const move = (event: PointerEvent) => {
      const el = event.currentTarget as HTMLElement;
      const bounds = el.getBoundingClientRect();
      const dx = (event.clientX - (bounds.left + bounds.width / 2)) / bounds.width;
      const dy = (event.clientY - (bounds.top + bounds.height / 2)) / bounds.height;
      el.style.translate = `${(dx * 9).toFixed(1)}px ${(dy * 6).toFixed(1)}px`;
    };
    const leave = (event: PointerEvent) => {
      (event.currentTarget as HTMLElement).style.translate = "0px 0px";
    };
    targets.forEach((target) => {
      target.addEventListener("pointermove", move);
      target.addEventListener("pointerleave", leave);
    });
    return () => {
      targets.forEach((target) => {
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerleave", leave);
      });
    };
  }, []);

  useEffect(() => {
    if (!downloadOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDownloadOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [downloadOpen]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const targets = document.querySelectorAll<HTMLElement>(
      ".section-heading, .bento-card, .performance-copy, .ready-panel, .download-section > *",
    );
    document.documentElement.classList.add("motion-ready");
    targets.forEach((target) => target.classList.add("scroll-reveal"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );
    targets.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("motion-ready");
    };
  }, []);

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>(".bento-card");
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const card = event.currentTarget as HTMLElement;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty("--card-tilt-x", `${y * -3}deg`);
      card.style.setProperty("--card-tilt-y", `${x * 3}deg`);
      card.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    const onLeave = (event: PointerEvent) => {
      const card = event.currentTarget as HTMLElement;
      card.style.setProperty("--card-tilt-x", "0deg");
      card.style.setProperty("--card-tilt-y", "0deg");
    };

    cards.forEach((card) => {
      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);
    });
    return () => {
      cards.forEach((card) => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
      });
    };
  }, []);

  return (
    <main className={introDone ? "site-shell" : "site-shell intro-wait"}>
      {!introDone && <IntroSequence onComplete={completeIntro} />}
      <SignalCursor />
      {portalRoot && createPortal(
        <div className={`character-journey${introDone ? " is-active" : ""}`} aria-hidden="true">
          <ClientOnly fallback={null}>
            <Suspense fallback={null}>
              <CharacterScene />
            </Suspense>
          </ClientOnly>
          <span className="character-scene-label"><i /> IRIDIUM / IN MOTION</span>
        </div>,
        portalRoot,
      )}
      <section className="hero" id="top">
        <SignalField />
        <div className="grid-overlay" aria-hidden="true" />
        <header className="site-nav">
          <a className="brand" href="#top" aria-label="Iridium home"><MeteorMark /><span>IRIDIUM</span></a>
          <nav className="nav-links" aria-label="Main navigation">
            <a href="#interface">Interface</a><a href="#capabilities">Capabilities</a><a href="#status">Status</a>
          </nav>
          <a className="nav-download" href="#download" data-magnetic><Download size={14} /> Download</a>
          <button className="menu-button" type="button" aria-label="Toggle menu" onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          {menuOpen && <div className="mobile-menu"><a href="#interface" onClick={() => setMenuOpen(false)}>Interface</a><a href="#capabilities" onClick={() => setMenuOpen(false)}>Capabilities</a><a href="#status" onClick={() => setMenuOpen(false)}>Status</a><a href="#download" onClick={() => setMenuOpen(false)}>Download</a></div>}
        </header>

        <div className="hero-inner">
          <div className="hero-copy">
            <div className="eyebrow reveal-one"><span className="live-dot" /> SYSTEM ONLINE <span>BUILD 01</span></div>
            <h1 className="reveal-two">STRIKE<br /><span>BEYOND</span><br />LIMITS.</h1>
            <p className="hero-lede reveal-three">A precision-built Windows executor with a focused workspace, fast workflow, and uncompromising control.</p>
            <div className="hero-actions reveal-four">
              <a href="#download" className="primary-action" data-magnetic><Download size={18} />Download for Windows</a>
              <a href="#interface" className="text-action">Explore the interface <ArrowDown size={16} /></a>
            </div>
            <div className="hero-specs reveal-four"><span>WINDOWS 10 / 11</span><span>X64 BUILD</span><span>VERSION 1.0</span></div>
          </div>
          <div className="hero-visual reveal-three" id="interface"><ProductWindow /></div>
        </div>
        <div className="hero-index" aria-hidden="true"><span>01</span><i /></div>
      </section>

      <section className="statement-band">
        <div className="statement-track"><span>PRECISION ENGINEERED</span><i /> <span>BUILT FOR CONTROL</span><i /> <span>ZERO DISTRACTIONS</span><i /> <span>PRECISION ENGINEERED</span></div>
      </section>

      <section className="capabilities section-wrap" id="capabilities">
        <div className="section-heading">
          <div><span className="kicker">02 / CAPABILITIES</span><h2>Everything you need.<br /><em>Nothing you don’t.</em></h2></div>
          <p>Iridium keeps the workflow direct: connect, write, execute, and inspect from one disciplined workspace.</p>
        </div>
        <div className="bento-grid">
          <article className="bento-card bento-main">
            <span className="card-number">01</span><div className="feature-icon"><Zap size={21} /></div>
            <div><h3>Immediate execution</h3><p>Move from idea to output without stepping through unnecessary screens or configuration.</p></div>
            <div className="signal-graph" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
          </article>
          <article className="bento-card score-card"><span className="card-number">02</span><div className="feature-icon"><Braces size={20} /></div><div className="capability-score"><strong>100%</strong><span>sUNC</span></div><p>Complete sUNC environment support for broad script compatibility.</p></article>
          <article className="bento-card score-card"><span className="card-number">03</span><div className="feature-icon"><Gauge size={20} /></div><div className="capability-score"><strong>100%</strong><span>UNC</span></div><p>Full UNC compatibility across the complete function set.</p></article>
          <article className="bento-card"><span className="card-number">04</span><div className="feature-icon"><ShieldCheck size={20} /></div><h3>Focused control</h3><p>Session tools are kept close without crowding the code.</p></article>
          <article className="bento-card wide-card"><span className="card-number">05</span><div className="wide-content"><div className="feature-icon"><Cpu size={20} /></div><div><h3>Native Windows experience</h3><p>A desktop-first interface designed to feel fast, familiar, and precise.</p></div></div><div className="platform-lockup"><span>WIN</span><strong>10 / 11</strong><small>64-BIT</small></div></article>
        </div>
      </section>

      <section className="performance" id="status">
        <div className="section-wrap performance-inner">
          <div className="performance-copy"><span className="kicker">03 / SYSTEM</span><h2>Read the signal.<br /><em>Stay in control.</em></h2><p>Every important state has a place: connection, runtime, editor, and output. Nothing is buried.</p></div>
          <div className="telemetry ready-panel">
            <div className="telemetry-top"><span><Activity size={14} /> SYSTEM STATUS</span><span className="ready-label"><i /> LIVE</span></div>
            <div className="ready-state"><span className="ready-orbit" aria-hidden="true"><i /></span><div><small>IRIDIUM STATUS</small><strong>READY</strong><p>All systems operational</p></div></div>
          </div>
        </div>
      </section>

      <section className="download-section section-wrap" id="download">
        <div className="download-mark"><MeteorMark /></div>
        <span className="kicker">04 / DOWNLOAD</span>
        <h2>ENTER THE<br /><em>IRIDIUM FIELD.</em></h2>
        <p>The Iridium Windows build is live. Check the requirements before starting the download.</p>
        <button className="download-button" type="button" data-magnetic onClick={() => setDownloadOpen(true)}><Download size={19} /> Download for Windows</button>
        <div className="download-meta"><span>WINDOWS 10 / 11</span><i /><span>64-BIT</span><i /><span>BUILD 01</span></div>
      </section>

      {downloadOpen && (
        <div className="download-overlay" role="presentation" onClick={() => setDownloadOpen(false)}>
          <div
            className="download-notice"
            role="dialog"
            aria-modal="true"
            aria-labelledby="download-notice-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="notice-top">
              <span className="notice-eyebrow"><span className="live-dot" /> PRE-DOWNLOAD NOTICE</span>
              <button className="notice-close" type="button" aria-label="Close notice" onClick={() => setDownloadOpen(false)}><X size={18} /></button>
            </div>
            <h3 id="download-notice-title">READ BEFORE<br /><em>YOU DOWNLOAD.</em></h3>
            <ul className="notice-list">
              <li><i /><div><strong>.NET 10.0 required</strong><p>Install .NET 10.0 on Windows before running Iridium.</p></div></li>
              <li><i /><div><strong>Run as administrator</strong><p>Only grant administrator access if you trust the download source and understand why Iridium needs it.</p></div></li>
            </ul>
            <div className="notice-actions">
              <a className="primary-action" href="https://work.ink/33yZ/iridium-download" target="_blank" rel="noopener noreferrer"><Download size={17} /> Continue to download</a>
              <button className="notice-cancel" type="button" onClick={() => setDownloadOpen(false)}>Not now</button>
            </div>
            <p className="notice-foot">This opens the official Iridium download page in a new tab.</p>
          </div>
        </div>
      )}

      <footer>
        <a className="brand footer-brand" href="#top"><MeteorMark compact /><span>IRIDIUM</span></a>
        <p>Precision-built software. © 2026 Iridium.</p>
        <div className="footer-links"><span title="Official Discord link not supplied">Discord</span><span title="Terms page not supplied">Terms</span><a href="#top">Back to top</a></div>
      </footer>
    </main>
  );
}