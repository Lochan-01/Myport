import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import RaftCluster from "./components/RaftCluster";
import Terminal from "./components/Terminal";
import { lenses, log, profile, projects, type LensId, type Project } from "./data";

const tagColor: Record<string, string> = {
  work: "text-amber border-amber/40",
  win: "text-ok border-ok/40",
  cert: "text-sky border-sky/40",
  edu: "text-ink border-line",
};

function useLens(): [LensId, (l: LensId) => void] {
  const read = (): LensId => {
    const h = new URLSearchParams(window.location.search).get("lens");
    return (lenses.find((l) => l.id === h)?.id ?? "systems") as LensId;
  };
  const [lens, set] = useState<LensId>(read);
  const setLens = (l: LensId) => {
    set(l);
    const u = new URL(window.location.href);
    u.searchParams.set("lens", l);
    window.history.replaceState(null, "", u);
  };
  return [lens, setLens];
}

function ProjectCard({ p, i, wide }: { p: Project; i: number; wide: boolean }) {
  return (
    <motion.article
      id={`p-${p.id}`}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, delay: i * 0.05 }}
      className={`card group flex flex-col p-6 transition-colors hover:border-amber/40 ${wide ? "md:col-span-2" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold tracking-tight">{p.name}</h3>
          <p className="mt-1 text-sm text-mute">{p.tagline}</p>
        </div>
        <span className="font-mono text-[11px] text-mute">{p.year}</span>
      </div>
      <div className={`mt-6 grid gap-3 ${i === 0 ? "sm:grid-cols-3" : "grid-cols-3"}`}>
        {p.metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-line bg-void/60 px-3 py-3">
            <div className={`font-mono font-bold text-amber ${i === 0 ? "text-2xl" : "text-lg"}`}>{m.value}</div>
            <div className="mt-1 text-[11px] leading-4 text-mute">{m.label}</div>
          </div>
        ))}
      </div>
      <ul className="mt-5 space-y-2 text-sm leading-6 text-ink/80">
        {p.points.map((pt) => (
          <li key={pt} className="flex gap-2">
            <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-amber" />
            {pt}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
        {p.stack.map((s) => (
          <span key={s} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-mute">
            {s}
          </span>
        ))}
        <span className="ml-auto flex gap-3 font-mono text-xs">
          {p.live && (
            <a href={p.live} target="_blank" rel="noreferrer" className="text-ok link-u">
              live ↗
            </a>
          )}
          {p.repo && (
            <a href={p.repo} target="_blank" rel="noreferrer" className="link-u">
              code ↗
            </a>
          )}
        </span>
      </div>
    </motion.article>
  );
}

export default function App() {
  const [lens, setLens] = useLens();
  const [term, setTerm] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const L = lenses.find((l) => l.id === lens)!;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setTerm((t) => !t);
      } else if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        setTerm(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const featured = L.projects.map((id) => projects[id]);
  const rest = Object.values(projects).filter((p) => !L.projects.includes(p.id));

  return (
    <div id="top" className="min-h-screen">
      {/* nav */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-void/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
          <a href="#top" className="flex items-center gap-2 font-mono text-sm">
            <img src="/logo.svg" alt="" className="h-6 w-6" />
            lochan<span className="text-amber">.cluster</span>
          </a>
          <nav className="ml-auto hidden gap-6 text-sm text-mute md:flex">
            <a href="#work" className="hover:text-ink">work</a>
            <a href="#log" className="hover:text-ink">log</a>
            <a href="#contact" className="hover:text-ink">contact</a>
          </nav>
          <button onClick={() => setTerm(true)} className="ml-auto flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-mute hover:text-ink md:ml-0">
            terminal <span className="kbd">Ctrl K</span>
          </button>
        </div>
      </header>

      {/* hero */}
      <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-14 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-20">
        <div>
          <p className="section-label">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-ok align-middle" />
            open to internships &amp; new-grad roles · {profile.location}
          </p>
          <h1 className="mt-5 text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
            {profile.name}
            <span className="mt-3 block text-2xl font-medium tracking-normal text-mute sm:text-3xl">{L.role}</span>
          </h1>
          <AnimatePresence mode="wait">
            <motion.div key={lens} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
              <p className="mt-6 text-2xl font-medium leading-snug text-ink">{L.headline}</p>
              <p className="mt-4 max-w-xl leading-7 text-mute">{L.summary}</p>
            </motion.div>
          </AnimatePresence>

          {/* lens switch */}
          <div className="mt-8">
            <p className="section-label mb-3">pick the lens you're hiring for</p>
            <div className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-panel p-1" role="tablist">
              {lenses.map((l) => (
                <button
                  key={l.id}
                  role="tab"
                  aria-selected={lens === l.id}
                  onClick={() => setLens(l.id)}
                  className={`relative rounded-lg px-4 py-2 font-mono text-sm transition-colors ${lens === l.id ? "text-void" : "text-mute hover:text-ink"}`}
                >
                  {lens === l.id && <motion.span layoutId="lens" className="absolute inset-0 rounded-lg bg-amber" transition={{ type: "spring", duration: 0.4 }} />}
                  <span className="relative">{l.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={L.resume} download className="rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-void hover:bg-amber">
              ↓ {L.label} resume (PDF)
            </a>
            <a href="#work" className="rounded-xl border border-line px-5 py-3 text-sm hover:border-ink">
              see the work
            </a>
            <a href={`mailto:${profile.email}`} className="rounded-xl border border-line px-5 py-3 text-sm hover:border-ink">
              email me
            </a>
          </div>
        </div>
        <div>
          <RaftCluster />
          <p className="mt-3 text-center font-mono text-[11px] text-mute">
            ↑ a live Raft cluster, the algorithm behind my{" "}
            <a className="link-u text-ink" href={projects.raft.repo} target="_blank" rel="noreferrer">
              distributed KV store
            </a>
            . Break it.
          </p>
        </div>
      </section>

      {/* numbers strip */}
      <section className="border-y border-line bg-panel/50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-5 md:grid-cols-4">
          {[
            ["282 ms", "Raft leader failover"],
            ["5.1M ops/s", "mini-Redis with lock striping"],
            ["0.92", "search MRR@10 (from 0.54)"],
            ["2× 3rd", "hackathon podiums, 225+ teams"],
          ].map(([v, k]) => (
            <div key={k} className="px-2 py-7 md:px-6">
              <div className="font-mono text-2xl font-bold text-ink">{v}</div>
              <div className="mt-1 text-xs text-mute">{k}</div>
            </div>
          ))}
        </div>
      </section>

      {/* work */}
      <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-label">01 / selected work · lens: {L.label}</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight">Benchmarked, not just built.</h2>
            <p className="mt-3 max-w-xl text-mute">Every project lists the numbers I measured. Switch the lens above and this list re-orders itself.</p>
          </div>
          <div className="flex max-w-md flex-wrap gap-2">
            {L.skills.map((s) => (
              <span key={s} className="rounded-full border border-amber/30 bg-amber/5 px-3 py-1 font-mono text-[11px] text-amber">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {featured.map((p, i) => (
              <ProjectCard key={lens + p.id} p={p} i={i} wide={i === 0 || (i === featured.length - 1 && featured.length % 2 === 0)} />
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-10">
          <button onClick={() => setShowAll((s) => !s)} className="font-mono text-sm text-mute hover:text-ink">
            {showAll ? "− hide" : "+ show"} {rest.length} more projects from other lenses
          </button>
          <AnimatePresence>
            {showAll && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p) => (
                    <a
                      key={p.id}
                      id={`p-${p.id}`}
                      href={p.live || p.repo || "#work"}
                      target={p.live || p.repo ? "_blank" : undefined}
                      rel="noreferrer"
                      className="card block p-4 hover:border-amber/40"
                    >
                      <div className="flex justify-between">
                        <span className="font-semibold">{p.name}</span>
                        <span className="font-mono text-xs text-amber">{p.metrics[0].value}</span>
                      </div>
                      <p className="mt-1 text-xs text-mute">{p.tagline}</p>
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* git log */}
      <section id="log" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-20">
        <p className="section-label">02 / git log --oneline experience</p>
        <h2 className="mt-3 text-4xl font-bold tracking-tight">History, newest first.</h2>
        <div className="card mt-10 overflow-hidden">
          <div className="border-b border-line px-5 py-2.5 font-mono text-[11px] text-mute">
            $ git log --author="{profile.name}" --graph
          </div>
          <ol className="relative px-5 py-4">
            {log.map((e, i) => (
              <motion.li
                key={e.hash}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.05 }}
                className="relative grid gap-1 border-l border-line py-4 pl-7 sm:grid-cols-[150px_1fr] sm:gap-6"
              >
                <span className="absolute -left-[5px] top-[22px] h-[9px] w-[9px] rounded-full border border-amber bg-void" />
                <div className="font-mono text-xs">
                  <span className="text-amber">{e.hash}</span>
                  <div className="mt-1 text-mute">{e.date}</div>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded border px-1.5 font-mono text-[10px] uppercase ${tagColor[e.tag]}`}>{e.tag}</span>
                    <span className="font-semibold">{e.title}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-6 text-mute">{e.body}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* contact */}
      <section id="contact" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="section-label">03 / contact</p>
          <div className="mt-4 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div>
              <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                Need someone who measures before claiming?
                <span className="block text-amber">Let's talk.</span>
              </h2>
              <p className="mt-5 max-w-lg text-mute">
                Final-year CSE (graduating {profile.grad}), CGPA {profile.cgpa}. Available immediately for internships and new-grad roles in Bengaluru,
                remote or on-site.
              </p>
            </div>
            <div className="space-y-3 font-mono text-sm">
              {[
                ["email", profile.email, `mailto:${profile.email}`],
                ["github", "github.com/Lochan-01", profile.github],
                ["linkedin", "in/lochan-s-7560b9292", profile.linkedin],
              ].map(([k, v, href]) => (
                <a key={k} href={href} target={k === "email" ? undefined : "_blank"} rel="noreferrer" className="card flex items-center justify-between px-5 py-4 hover:border-amber/50">
                  <span className="text-mute">{k}</span>
                  <span className="text-ink">{v} ↗</span>
                </a>
              ))}
              <a href={L.resume} download className="card flex items-center justify-between border-amber/40 px-5 py-4 hover:bg-amber/5">
                <span className="text-mute">resume</span>
                <span className="text-amber">{L.label} edition ↓</span>
              </a>
            </div>
          </div>
        </div>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-5 py-6 font-mono text-[11px] text-mute">
            <span>© {new Date().getFullYear()} {profile.name} · hand-built with React, TypeScript, Canvas</span>
            <span>
              press <span className="kbd">/</span> for the terminal, then try <span className="text-ink">kill-leader</span>
            </span>
          </div>
        </footer>
      </section>

      <Terminal open={term} onClose={() => setTerm(false)} lens={lens} setLens={setLens} />
    </div>
  );
}
