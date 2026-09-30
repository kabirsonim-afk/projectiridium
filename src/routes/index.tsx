import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowDown,
  Braces,
  ChevronRight,
  CircleCheck,
  Copy,
  Cpu,
  Download,
  FolderOpen,
  Gauge,
  Maximize2,
  Menu,
  Play,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
  Zap,
} from "lucide-react";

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

const scriptLines = [
  ["1", "local Players = game:GetService(\"Players\")"],
  ["2", "local RunService = game:GetService(\"RunService\")"],
  ["3", ""],
  ["4", "local player = Players.LocalPlayer"],
  ["5", "local signal = Iridium:CreateSignal()"],
  ["6", ""],
  ["7", "signal:Connect(function(runtime)"],
  ["8", "    runtime:Synchronize()"],
  ["9", "    print(\"Iridium ready\")"],
  ["10", "end)"],
];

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
      <div className="app-window">
        <div className="window-bar">
          <div className="window-brand"><MeteorMark compact /><span>IRIDIUM</span></div>
          <div className="window-title">Workspace / main.lua</div>
          <div className="window-actions"><span /><span /><Maximize2 size={12} /><X size={13} /></div>
        </div>
        <div className="app-body">
          <aside className="tool-rail" aria-label="Editor tools">
            <button type="button" aria-label="Files" className="tool-active"><FolderOpen size={17} /></button>
            <button type="button" aria-label="Search"><Search size={17} /></button>
            <button type="button" aria-label="Scripts"><Braces size={17} /></button>
            <button type="button" aria-label="Settings"><Settings size={17} /></button>
          </aside>
          <aside className="file-panel">
            <div className="panel-heading"><span>EXPLORER</span><Plus size={13} /></div>
            <div className="folder-row"><ChevronRight size={11} /> IRIDIUM WORKSPACE</div>
            <div className="file-row active"><Braces size={13} />main.lua</div>
            <div className="file-row"><Braces size={13} />movement.lua</div>
            <div className="file-row"><Braces size={13} />visuals.lua</div>
          </aside>
          <section className="editor-pane">
            <div className="tabs"><span className="tab-active"><Braces size={12} /> main.lua <X size={11} /></span></div>
            <div className="code-area">
              {scriptLines.map(([number, code]) => (
                <div className="code-line" key={number}>
                  <span>{number}</span><code>{code}</code>
                </div>
              ))}
            </div>
            <div className="console">
              <div className="console-head"><span>TERMINAL</span><span>OUTPUT</span><span>PROBLEMS</span><X size={11} /></div>
              <p><span>[Iridium]</span> Runtime initialized</p>
              <p><span>[Signal]</span> Target connection established</p>
              <p><span>[Output]</span> Iridium ready<span className="cursor">_</span></p>
            </div>
          </section>
        </div>
        <div className="status-bar">
          <span><CircleCheck size={11} /> Connected</span><span>main.lua</span><span>Ln 10, Col 4</span><span>UTF-8</span><span>Luau</span>
        </div>
      </div>
    </div>
  );
}

function IridiumPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="site-shell">
      <section className="hero" id="top">
        <SignalField />
        <div className="grid-overlay" aria-hidden="true" />
        <header className="site-nav">
          <a className="brand" href="#top" aria-label="Iridium home"><MeteorMark /><span>IRIDIUM</span></a>
          <nav className="nav-links" aria-label="Main navigation">
            <a href="#interface">Interface</a><a href="#capabilities">Capabilities</a><a href="#status">Status</a>
          </nav>
          <a className="nav-download" href="#download"><Download size={14} /> Download</a>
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
              <a href="#download" className="primary-action"><Download size={18} />Download for Windows</a>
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
        <p>The Iridium Windows build is being prepared. Join the official channel for release updates.</p>
        <button className="download-disabled" type="button" disabled title="The official download link has not been supplied"><Download size={19} /> Download coming soon</button>
        <div className="download-meta"><span>WINDOWS 10 / 11</span><i /><span>64-BIT</span><i /><span>BUILD 01</span></div>
      </section>

      <footer>
        <a className="brand footer-brand" href="#top"><MeteorMark compact /><span>IRIDIUM</span></a>
        <p>Precision-built software. © 2026 Iridium.</p>
        <div className="footer-links"><span title="Official Discord link not supplied">Discord</span><span title="Terms page not supplied">Terms</span><a href="#top">Back to top</a></div>
      </footer>
    </main>
  );
}