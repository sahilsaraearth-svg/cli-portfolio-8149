import { useState, useEffect, useRef, useCallback } from "react";
import { PROFILE, SKILLS, PROJECTS, EXPERIENCE } from "../data/portfolio";

// ─── Types ────────────────────────────────────────────────────────────────────
type KVLine   = { _type: "kv";    key: string; value: string };
type TableRow = { _type: "row";   cols: string[]; green?: boolean };
type TableHdr = { _type: "thead"; cols: string[] };
type ContentItem = string | KVLine | TableRow | TableHdr;

type OutputLine = {
  id: number;
  type: "command" | "output" | "error" | "system" | "ascii" | "blank" | "badge";
  content: string | ContentItem[];
};

type NavSection = "home" | "projects" | "about" | "experience" | "contact";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const kv    = (key: string, value: string): KVLine   => ({ _type: "kv",    key, value });
const row   = (cols: string[], green = false): TableRow => ({ _type: "row", cols, green });
const thead = (cols: string[]): TableHdr => ({ _type: "thead", cols });

// ─── ASCII ────────────────────────────────────────────────────────────────────
const ASCII_NAME = [
  " ____    _    _  _   _  _     ",
  "/ ___|  / \\  | || | | || |    ",
  "\\___ \\ / _ \\ | __ | | || |_  ",
  " ___) / ___ \\| |  | |  _  |  ",
  "|____/_/   \\_|_|  |_| |_| |_|",
].join("\n");

// ─── Content builders ─────────────────────────────────────────────────────────
function homeContent(): ContentItem[] {
  return [
    "Design Engineer who builds interactive web experiences.",
    "Full Stack Dev — TypeScript, React, Node.js, Bun, MongoDB.",
    "20 years old. Gujarat, India. Careful attention to interface and motion.",
  ];
}

function statusContent(): ContentItem[] {
  return [
    kv("LOCATION", PROFILE.location),
    kv("FOCUS",    "Full Stack Dev — Design Engineer — TypeScript"),
    kv("CONTACT",  PROFILE.github),
  ];
}

function aboutContent(): ContentItem[] {
  return [
    "Sahil Singh — 20y/o Design Engineer from Gujarat, India.",
    "",
    "I specialize in building interactive, performant web experiences",
    "with a strong eye for UI/UX and motion.",
    "",
    "Currently focused on full-stack development with TypeScript,",
    "React, Node.js, Bun and MongoDB.",
    "",
    "I believe great software is equal parts engineering and craft.",
    "",
    kv("PROJECTS",   `${PROJECTS.length}+ built`),
    kv("STARS",      "21+ on GitHub"),
    kv("INTERNSHIP", "Frontend Dev Intern @ Zero Dimensions"),
    kv("GITHUB",     PROFILE.github),
    kv("WEBSITE",    PROFILE.website),
  ];
}

function projectsContent(): ContentItem[] {
  const rows: ContentItem[] = [
    `${PROJECTS.length} projects — type  cat <id>  to read details`,
    "",
    thead(["NAME", "STATUS", "TECH", "DESCRIPTION"]),
  ];
  PROJECTS.forEach(p => {
    rows.push(row([
      p.id + (p.npm ? ".npm" : p.status === "building" ? ".wip" : ".app"),
      p.status === "live" ? "LIVE" : "WIP",
      p.tech.slice(0, 2).join(", "),
      p.description.split(".")[0],
    ], true));
  });
  return rows;
}

function projectDetailContent(slug: string): ContentItem[] | null {
  const p = PROJECTS.find(
    proj =>
      proj.id.toLowerCase() === slug.toLowerCase() ||
      proj.title.toLowerCase().replace(/\s+/g, "") === slug.toLowerCase().replace(/\s+/g, "")
  );
  if (!p) return null;

  const words = p.description.split(" ");
  const descLines: string[] = [];
  let cur = "";
  words.forEach(w => {
    if ((cur + " " + w).trim().length > 64) { descLines.push(cur.trim()); cur = w; }
    else cur = (cur + " " + w).trim();
  });
  if (cur) descLines.push(cur);

  return [
    p.title.toUpperCase() + (p.npm ? "  [npm package]" : ""),
    "",
    kv("STATUS", p.status === "live" ? "● LIVE" : "◐ WIP"),
    kv("TECH",   p.tech.join(", ")),
    "",
    ...descLines,
    "",
    kv("GITHUB", p.github),
    kv("LIVE",   p.live),
    ...(p.npm ? [kv("NPM", p.npm)] : []),
  ];
}

function skillsContent(): ContentItem[] {
  const cats: Record<string, string[]> = {};
  SKILLS.forEach(s => { if (!cats[s.category]) cats[s.category] = []; cats[s.category].push(s.name); });
  const labels: Record<string, string> = {
    lang: "LANGUAGES", framework: "FRAMEWORKS", runtime: "RUNTIMES",
    database: "DATABASES", styling: "STYLING", animation: "ANIMATION",
    tool: "TOOLS", design: "DESIGN", ui: "UI LIBS", backend: "BACKEND",
  };
  return Object.entries(cats).map(([cat, skills]) =>
    kv(labels[cat] || cat.toUpperCase(), skills.join("  ·  "))
  );
}

function experienceContent(): ContentItem[] {
  const lines: ContentItem[] = [];
  EXPERIENCE.forEach(e => {
    lines.push(e.company.toUpperCase());
    lines.push("");
    lines.push(kv("ROLE",     e.role));
    lines.push(kv("PERIOD",   e.period));
    lines.push(kv("LOCATION", e.location));
    lines.push(kv("WEB",      e.website));
    lines.push("");
    e.description.forEach(d => lines.push("·  " + d));
    lines.push("");
    lines.push(kv("TECH", e.tech.join("  ·  ")));
  });
  return lines;
}

function contactContent(): ContentItem[] {
  return [
    kv("EMAIL",    "sahilcodex@gmail.com"),
    kv("GITHUB",   PROFILE.github),
    kv("LINKEDIN", PROFILE.linkedin),
    kv("WEBSITE",  PROFILE.website),
    "",
    "Available for freelance & collaborations.",
    "Open to full-time opportunities.",
    "",
    "open github    — open GitHub",
    "open linkedin  — open LinkedIn",
    "open site      — open portfolio",
  ];
}

function helpContent(): ContentItem[] {
  return [
    kv("whoami",      "show bio"),
    kv("about",       "about Sahil in detail"),
    kv("skills",      "tech stack"),
    kv("ls projects", "list all projects"),
    kv("cat <id>",    "project detail  (e.g. cat chefyai)"),
    kv("experience",  "work history"),
    kv("contact",     "contact info"),
    kv("open github", "open GitHub profile"),
    kv("open linkedin","open LinkedIn"),
    kv("open site",   "open portfolio"),
    kv("clear",       "clear terminal"),
    "",
    "TIP: ↑↓ arrows for command history",
  ];
}

// ─── Nav → command mapping ────────────────────────────────────────────────────
const NAV_COMMANDS: Record<NavSection, string> = {
  home:       "",
  projects:   "ls projects",
  about:      "about",
  experience: "experience",
  contact:    "contact",
};

// ─── id generator ────────────────────────────────────────────────────────────
let _gid = 0;
const gid = () => ++_gid;

// ─── Build initial home output ────────────────────────────────────────────────
function buildHome(): OutputLine[] {
  return [
    { id: gid(), type: "ascii",   content: ASCII_NAME },
    { id: gid(), type: "command", content: "whoami" },
    { id: gid(), type: "output",  content: homeContent() },
    { id: gid(), type: "blank",   content: "" },
    { id: gid(), type: "command", content: "cat status.txt" },
    { id: gid(), type: "output",  content: statusContent() },
    { id: gid(), type: "blank",   content: "" },
    { id: gid(), type: "badge",   content: "● OPEN TO WORK — FREELANCE + FULL-TIME" },
    { id: gid(), type: "blank",   content: "" },
    { id: gid(), type: "system",  content: "TIP: ↑↓ arrows to navigate — type help for commands" },
  ];
}

// ─── Shared max-width wrapper ─────────────────────────────────────────────────
const W = "860px";

// ─── Component ────────────────────────────────────────────────────────────────
export default function Terminal() {
  const [output,    setOutput]    = useState<OutputLine[]>([]);
  const [input,     setInput]     = useState("");
  const [history,   setHistory]   = useState<string[]>([]);
  const [histIdx,   setHistIdx]   = useState(-1);
  const [activeNav, setActiveNav] = useState<NavSection>("home");
  const [booted,    setBooted]    = useState(false);
  const [bootLines, setBootLines] = useState<string[]>([]);

  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);
  const bootedRef = useRef(false);

  const scrollBottom = useCallback(() => {
    setTimeout(() => { outputRef.current && (outputRef.current.scrollTop = outputRef.current.scrollHeight); }, 40);
  }, []);

  const finishBoot = useCallback(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    setBooted(true);
    setOutput(buildHome());
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  useEffect(() => {
    const seq = [
      "BIOS v2.4.1 — Initializing...",
      "Loading kernel modules... OK",
      `Mounting ${PROFILE.sysNode}... OK`,
      "Starting services... OK",
      "Loading portfolio data... OK",
      "",
      `Welcome to ${PROFILE.sysName}`,
      "SYS.AUTH : GUEST_ACCESS_GRANTED",
      "",
      "Press any key to continue...",
    ];
    let i = 0;
    const t = setInterval(() => {
      if (i < seq.length) setBootLines(p => [...p, seq[i++]]);
      else { clearInterval(t); setTimeout(finishBoot, 400); }
    }, 70);
    return () => clearInterval(t);
  }, [finishBoot]);

  useEffect(() => { scrollBottom(); }, [output, scrollBottom]);

  // ─── Command processor ──────────────────────────────────────────────────────
  const run = useCallback((raw: string) => {
    const cmd   = raw.trim();
    const lower = cmd.toLowerCase();
    const parts = lower.split(/\s+/);
    const push  = (lines: OutputLine[]) => setOutput(p => [...p, ...lines]);
    const base: OutputLine[] = [{ id: gid(), type: "command", content: cmd }];

    if (!lower) { push(base); setInput(""); return; }

    if (lower === "help") {
      push([...base, { id: gid(), type: "output", content: helpContent() }, { id: gid(), type: "blank", content: "" }]);
    } else if (lower === "whoami") {
      push([...base, { id: gid(), type: "output", content: homeContent() }, { id: gid(), type: "blank", content: "" }]);
    } else if (lower === "about") {
      push([...base, { id: gid(), type: "output", content: aboutContent() }, { id: gid(), type: "blank", content: "" }]);
    } else if (lower === "skills") {
      push([...base, { id: gid(), type: "output", content: skillsContent() }, { id: gid(), type: "blank", content: "" }]);
    } else if (["ls projects","projects","ls","ls -la","ls -l"].includes(lower)) {
      push([...base, { id: gid(), type: "output", content: projectsContent() }, { id: gid(), type: "blank", content: "" }]);
    } else if (parts[0] === "cat" && parts.length >= 2) {
      const slug   = parts.slice(1).join(" ");
      const detail = projectDetailContent(slug);
      if (detail) push([...base, { id: gid(), type: "output", content: detail }, { id: gid(), type: "blank", content: "" }]);
      else push([...base, { id: gid(), type: "error", content: `cat: '${slug}' not found — try: tcxcommit chefyai nova findmovie imageeditorai pricetracker` }, { id: gid(), type: "blank", content: "" }]);
    } else if (["experience","exp","work"].includes(lower)) {
      push([...base, { id: gid(), type: "output", content: experienceContent() }, { id: gid(), type: "blank", content: "" }]);
    } else if (lower === "contact") {
      push([...base, { id: gid(), type: "output", content: contactContent() }, { id: gid(), type: "blank", content: "" }]);
    } else if (parts[0] === "open") {
      const t = parts[1];
      const url = t === "github" ? PROFILE.github
                : t === "linkedin" ? PROFILE.linkedin
                : (t === "site" || t === "website" || t === "portfolio") ? PROFILE.website
                : t?.startsWith("http") ? t : "";
      if (url) { window.open(url, "_blank"); push([...base, { id: gid(), type: "output", content: [`Opening ${url}`] }, { id: gid(), type: "blank", content: "" }]); }
      else push([...base, { id: gid(), type: "error", content: `open: unknown '${t}' — try: github, linkedin, site` }, { id: gid(), type: "blank", content: "" }]);
    } else if (["clear","cls"].includes(lower)) {
      setOutput([]); setInput(""); return;
    } else if (lower === "home") {
      setOutput(buildHome()); setActiveNav("home"); setInput(""); return;
    } else {
      push([...base, { id: gid(), type: "error", content: `command not found: ${parts[0]} — type 'help'` }, { id: gid(), type: "blank", content: "" }]);
    }
    setInput("");
  }, []);

  // ─── Nav ────────────────────────────────────────────────────────────────────
  const handleNav = (section: NavSection) => {
    setActiveNav(section);
    setInput("");
    if (section === "home") {
      setOutput(buildHome());
    } else {
      const contentMap: Record<string, () => ContentItem[]> = {
        projects:   projectsContent,
        about:      aboutContent,
        experience: experienceContent,
        contact:    contactContent,
      };
      const builder = contentMap[section];
      if (builder) {
        setOutput([{ id: gid(), type: "output", content: builder() }]);
      }
    }
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (input.trim()) { setHistory(p => [input.trim(), ...p]); setHistIdx(-1); }
      run(input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const ni = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(ni);
      if (history[ni] !== undefined) setInput(history[ni]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const ni = Math.max(histIdx - 1, -1);
      setHistIdx(ni);
      setInput(ni === -1 ? "" : (history[ni] ?? ""));
    }
  };

  // ─── Render one content item ─────────────────────────────────────────────────
  const renderItem = (item: ContentItem, i: number) => {
    const raw = item ?? "";

    if (typeof raw === "object" && (raw as KVLine)._type === "kv") {
      const { key, value } = raw as KVLine;
      const isLink = value.startsWith("http");
      const isGreen = isLink || value.startsWith("●");
      return (
        <div key={i} style={{ display:"flex", lineHeight:"1.9" }}>
          <span style={{ color:"#444", minWidth:"120px", flexShrink:0 }}>{key}</span>
          <span
            style={{ color: isGreen ? "#4ade80" : "#c0c0c0", cursor: isLink ? "pointer" : "default" }}
            onClick={isLink ? () => window.open(value, "_blank") : undefined}
          >{value}</span>
        </div>
      );
    }

    if (typeof raw === "object" && (raw as TableHdr)._type === "thead") {
      const { cols } = raw as TableHdr;
      return (
        <div key={i} style={{ display:"flex", marginBottom:"6px", marginTop:"4px" }}>
          {cols.map((c, ci) => (
            <span key={ci} style={{
              color:"#444", fontSize:"0.7rem",
              minWidth: ci===0 ? "200px" : ci===1 ? "80px" : ci===2 ? "160px" : "auto",
              flexGrow: ci === cols.length-1 ? 1 : 0,
            }}>{c}</span>
          ))}
        </div>
      );
    }

    if (typeof raw === "object" && (raw as TableRow)._type === "row") {
      const { cols, green } = raw as TableRow;
      return (
        <div key={i} style={{ display:"flex", lineHeight:"1.9" }}>
          {cols.map((c, ci) => (
            <span key={ci} style={{
              color: ci===0 && green ? "#4ade80" : ci===1 ? (c==="LIVE" ? "#4ade80" : "#fbbf24") : "#777",
              minWidth: ci===0 ? "200px" : ci===1 ? "80px" : ci===2 ? "160px" : "auto",
              flexGrow: ci === cols.length-1 ? 1 : 0,
              overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
            }}>{c}</span>
          ))}
        </div>
      );
    }

    const l = String(raw);
    if (l === "") return <div key={i} style={{ height:"1.4em" }} />;
    const isLink = l.includes("http");
    const isDot  = l.trimStart().startsWith("·");
    return (
      <div key={i} style={{ color: isLink ? "#4ade80" : isDot ? "#666" : "#c0c0c0", lineHeight:"1.9", cursor: isLink ? "pointer":"default" }}
        onClick={isLink ? () => { const m = l.match(/https?:\/\/\S+/); if (m) window.open(m[0],"_blank"); } : undefined}
      >{l}</div>
    );
  };

  // ─── Nav items (no blogs) ───────────────────────────────────────────────────
  const NAV_ITEMS: { id: NavSection; label: string }[] = [
    { id: "home",       label: "01._HOME"       },
    { id: "projects",   label: "02._PROJECTS"   },
    { id: "about",      label: "03._ABOUT"      },
    { id: "experience", label: "04._EXPERIENCE" },
    { id: "contact",    label: "05._CONTACT"    },
  ];

  // ─── Boot screen ────────────────────────────────────────────────────────────
  if (!booted) {
    return (
      <div style={{ width:"100vw", height:"100vh", background:"#0d0d0d", fontFamily:"'JetBrains Mono',monospace", overflow:"hidden", cursor:"pointer" }}
        onClick={finishBoot}
      >
        <div style={{ maxWidth:W, margin:"0 auto", padding:"48px 48px" }}>
          <div style={{ fontSize:"0.72rem", lineHeight:2 }}>
            {bootLines.map((rawLine, i) => {
              const line = rawLine ?? "";
              return (
                <div key={i} style={{
                  color: line.startsWith("Welcome") || line.startsWith("SYS.AUTH") ? "#4ade80"
                       : line.startsWith("Press") ? "#555" : line === "" ? "transparent" : "#3a3a3a",
                  fontWeight: line.startsWith("Welcome") ? "bold" : "normal",
                }}>
                  {line || "\u00a0"}
                </div>
              );
            })}
            <span style={{ display:"inline-block", width:"9px", height:"1em", background:"#4ade80", verticalAlign:"text-bottom", animation:"blink 1s step-end infinite" }} />
          </div>
        </div>
      </div>
    );
  }

  // ─── Main terminal ───────────────────────────────────────────────────────────
  return (
    <div
      style={{ width:"100vw", height:"100vh", background:"#0d0d0d", fontFamily:"'JetBrains Mono',monospace", display:"flex", justifyContent:"center" }}
      onClick={e => { const t = e.target as HTMLElement; if (t.tagName !== "BUTTON" && t.tagName !== "INPUT") inputRef.current?.focus(); }}
    >
      {/* ── Single centered column ── */}
      <div style={{ width:"100%", maxWidth:W, height:"100vh", display:"flex", flexDirection:"column", overflow:"hidden" }}>

      {/* ── Sysbar ── */}
      <div style={{ borderBottom:"1px solid #1c1c1c", flexShrink:0 }}>
        <div style={{ padding:"10px 0", display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div style={{ display:"flex", flexDirection:"column", gap:"2px", fontSize:"0.68rem" }}>
            {([["SYS.NAME", PROFILE.sysName, "#888"],["SYS.AUTH","GUEST_ACCESS_GRANTED","#4ade80"],["SYS.NODE",PROFILE.sysNode,"#888"]] as [string,string,string][]).map(([k,v,c])=>(
              <div key={k} style={{ display:"flex", gap:"8px" }}>
                <span style={{ color:"#333", minWidth:"80px" }}>{k}</span>
                <span style={{ color:"#333" }}>:</span>
                <span style={{ color:c, fontWeight:k==="SYS.AUTH"?"bold":"normal" }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:"2px", fontSize:"0.68rem" }}>
            {([["UPTIME","20y 0d","#888"],["TERMINAL","TTY0","#888"],["STATUS","200","#4ade80"]] as [string,string,string][]).map(([k,v,c])=>(
              <div key={k} style={{ display:"flex", gap:"8px", justifyContent:"flex-end" }}>
                <span style={{ color:"#333" }}>{k}</span>
                <span style={{ color:"#333" }}>:</span>
                <span style={{ color:c, fontWeight:k==="STATUS"?"bold":"normal" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Output ── */}
      <div ref={outputRef} style={{ flex:1, overflowY:"auto" }}>
        <div style={{ padding:"40px 0 16px" }}>
          {output.map(line => {
            if (line.type === "blank") return <div key={line.id} style={{ height:"1.2em" }} />;
            if (line.type === "ascii") return (
              <pre key={line.id} style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:"0.75rem", lineHeight:1.2, color:"#4ade80", textShadow:"0 0 10px rgba(74,222,128,0.3)", marginBottom:"28px", whiteSpace:"pre" }}>
                {line.content as string}
              </pre>
            );
            if (line.type === "command") return (
              <div key={line.id} style={{ marginBottom:"10px", fontSize:"0.78rem" }}>
                <span style={{ color:"#4ade80" }}>$ </span>
                <span style={{ color:"#e0e0e0" }}>{line.content as string}</span>
              </div>
            );
            if (line.type === "error") return (
              <div key={line.id} style={{ color:"#f87171", marginBottom:"10px", fontSize:"0.78rem" }}>{line.content as string}</div>
            );
            if (line.type === "system") return (
              <div key={line.id} style={{ color:"#333", fontSize:"0.72rem" }}>{line.content as string}</div>
            );
            if (line.type === "badge") return (
              <div key={line.id} style={{ marginBottom:"4px" }}>
                <span style={{ display:"inline-block", border:"1px solid #4ade80", color:"#4ade80", padding:"3px 14px", fontSize:"0.72rem", letterSpacing:"0.04em" }}>
                  {line.content as string}
                </span>
              </div>
            );
            if (Array.isArray(line.content)) return (
              <div key={line.id} style={{ fontSize:"0.78rem", marginBottom:"8px" }}>
                {(line.content as ContentItem[]).map((item, i) => renderItem(item, i))}
              </div>
            );
            return <div key={line.id} style={{ color:"#c0c0c0", fontSize:"0.78rem" }}>{line.content as string}</div>;
          })}

          {/* live cursor */}
          <div style={{ display:"flex", alignItems:"center", marginTop:"8px", fontSize:"0.78rem" }}>
            <span style={{ color:"#4ade80" }}>$ </span>
            <span style={{ marginLeft:4, color:"#e0e0e0" }}>{input}</span>
            <span style={{ display:"inline-block", width:"9px", height:"1em", background:"#4ade80", marginLeft:"2px", verticalAlign:"text-bottom", animation:"blink 1s step-end infinite" }} />
          </div>
        </div>
      </div>

      {/* ── Input bar ── */}
      <div style={{ borderTop:"1px solid #1c1c1c", flexShrink:0 }}>
        <div style={{ padding:"10px 0", display:"flex", alignItems:"center" }}>
          <span style={{ color:"#4ade80", fontSize:"0.78rem", whiteSpace:"nowrap" }}>sahil@portfolio:~$&nbsp;</span>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus autoComplete="off" autoCorrect="off" spellCheck={false}
            placeholder="type a command (try: help)"
            style={{ flex:1, background:"transparent", border:"none", color:"#e0e0e0", caretColor:"#4ade80", fontFamily:"'JetBrains Mono',monospace", fontSize:"0.78rem", outline:"none" }}
          />
        </div>
      </div>

      {/* ── Nav bar — label row + tabs row ── */}
      <div style={{ borderTop:"1px solid #161616", flexShrink:0 }}>
        <div style={{ padding:"6px 0 4px" }}>
          {/* hint line */}
          <div style={{ color:"#2a2a2a", fontSize:"0.63rem", marginBottom:"4px" }}>
            root@sahil/nav &gt;
          </div>
          {/* tabs line */}
          <div style={{ display:"flex", gap:"0" }}>
            {NAV_ITEMS.map(item => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  style={{
                    background: active ? "#4ade80" : "transparent",
                    color: active ? "#0d0d0d" : "#3a3a3a",
                    border:"none", padding:"2px 16px",
                    fontFamily:"'JetBrains Mono',monospace", fontSize:"0.68rem",
                    cursor:"pointer", fontWeight: active ? "bold" : "normal",
                    whiteSpace:"nowrap",
                    display:"flex", alignItems:"center", gap:"4px",
                  }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.color="#4ade80"; }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.color="#3a3a3a"; }}
                >
                  {active && <span>&gt;&nbsp;</span>}{item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      </div>{/* end centered column */}
    </div>
  );
}
