import { useEffect, useRef, useState } from "react";
import { lenses, log, profile, projects, type LensId } from "../data";
import { clusterCmd } from "./RaftCluster";

type Line = { kind: "in" | "out" | "err"; text: string };

const HELP = [
  "whoami               who is this",
  "lens <systems|backend|data|ai>   re-tailor the whole page",
  "ls                   list projects for the current lens",
  "ls -a                list every project",
  "open <project>       open a project repo / demo   (e.g. open raft)",
  "resume               download the resume for the current lens",
  "kill-leader          crash the Raft leader in the hero",
  "write                send a client write to the cluster",
  "log                  experience & wins, git-log style",
  "contact | github | linkedin",
  "clear | exit",
];

export default function Terminal({
  open,
  onClose,
  lens,
  setLens,
}: {
  open: boolean;
  onClose: () => void;
  lens: LensId;
  setLens: (l: LensId) => void;
}) {
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: "lochan@cluster:~ — type `help`  (Esc to close)" },
  ]);
  const [input, setInput] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 1e6 });
  }, [lines]);

  const out = (text: string | string[], kind: Line["kind"] = "out") =>
    setLines((l) => [...l, ...(Array.isArray(text) ? text : [text]).map((t) => ({ kind, text: t }))]);

  const go = (url: string) => window.open(url, "_blank", "noopener");
  const current = lenses.find((l) => l.id === lens)!;

  const run = (raw: string) => {
    const cmd = raw.trim();
    setLines((l) => [...l, { kind: "in", text: cmd }]);
    if (!cmd) return;
    setHist((h) => [cmd, ...h].slice(0, 30));
    const [c, ...args] = cmd.split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    switch (c.toLowerCase()) {
      case "help":
        return out(HELP);
      case "whoami":
        return out([
          `${profile.name}: ${current.role}`,
          `${profile.education}, class of ${profile.grad}, CGPA ${profile.cgpa}`,
          `based in ${profile.location}; can join immediately`,
        ]);
      case "lens": {
        const l = lenses.find((x) => x.id === arg || x.label.toLowerCase() === arg);
        if (!l) return out(`usage: lens ${lenses.map((x) => x.id).join("|")}`, "err");
        setLens(l.id);
        return out(`lens → ${l.label}. Projects, skills and resume re-tailored.`);
      }
      case "ls": {
        const ids = arg === "-a" ? Object.keys(projects) : current.projects;
        return out(ids.map((id) => `${id.padEnd(12)} ${projects[id].name}: ${projects[id].metrics[0].value} ${projects[id].metrics[0].label}`));
      }
      case "open": {
        const p = projects[arg] || Object.values(projects).find((x) => x.name.toLowerCase().includes(arg));
        if (!arg || !p) return out("usage: open <project>   (try `ls -a`)", "err");
        const url = p.live || p.repo;
        if (!url) {
          document.getElementById(`p-${p.id}`)?.scrollIntoView({ behavior: "smooth" });
          return out(`${p.name} has no public repo yet; scrolled to its card.`);
        }
        go(url);
        return out(`opening ${url}`);
      }
      case "resume":
      case "cv":
        go(current.resume);
        return out(`downloading ${current.label} resume…`);
      case "kill-leader":
      case "crash":
        clusterCmd("crash");
        document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
        return out("SIGKILL sent to the leader. Watch the election in the hero.");
      case "write":
        clusterCmd("write");
        return out("PUT sent. Watch it replicate and commit.");
      case "log":
        return out(log.map((e) => `${e.hash}  ${e.date.padEnd(13)} ${e.title}`));
      case "contact":
      case "email":
        window.location.href = `mailto:${profile.email}`;
        return out(`mailto:${profile.email}`);
      case "github":
        go(profile.github);
        return out(profile.github);
      case "linkedin":
        go(profile.linkedin);
        return out(profile.linkedin);
      case "clear":
        return setLines([]);
      case "exit":
      case "q":
        return onClose();
      case "sudo":
        return out("nice try. permission denied (but I do like the confidence)", "err");
      case "rm":
        return out("this cluster has replication. good luck.", "err");
      default:
        return out(`command not found: ${c}. try \`help\``, "err");
    }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div
        className="card w-full max-w-2xl overflow-hidden shadow-2xl shadow-black/60"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Command terminal"
      >
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-bad/80" />
          <span className="h-3 w-3 rounded-full bg-amber/80" />
          <span className="h-3 w-3 rounded-full bg-ok/80" />
          <span className="ml-3 font-mono text-xs text-mute">lochan@cluster: ~ · lens={lens}</span>
        </div>
        <div ref={bodyRef} className="h-[340px] overflow-y-auto px-4 py-3 font-mono text-[13px] leading-6">
          {lines.map((l, i) => (
            <div key={i} className={l.kind === "err" ? "text-bad" : l.kind === "in" ? "text-ink" : "text-mute"}>
              {l.kind === "in" && <span className="text-amber">❯ </span>}
              <span className="whitespace-pre-wrap">{l.text}</span>
            </div>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
              setInput("");
              setHi(-1);
            }}
            className="flex"
          >
            <span className="text-amber">❯&nbsp;</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") onClose();
                if (e.key === "ArrowUp" && hist.length) {
                  e.preventDefault();
                  const n = Math.min(hi + 1, hist.length - 1);
                  setHi(n);
                  setInput(hist[n]);
                }
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const n = Math.max(hi - 1, -1);
                  setHi(n);
                  setInput(n < 0 ? "" : hist[n]);
                }
              }}
              className="flex-1 bg-transparent text-ink caret-amber outline-none"
              spellCheck={false}
              autoComplete="off"
              aria-label="Command"
            />
          </form>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-line px-4 py-2.5">
          {["help", "whoami", "ls", "kill-leader", "resume"].map((c) => (
            <button key={c} onClick={() => run(c)} className="kbd hover:text-ink">
              {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
