import { useEffect, useRef, useState } from "react";

/*
 * A small, honest Raft simulation: randomized election timeouts, RequestVote,
 * heartbeats that carry log entries, majority commit. Timeouts are slowed
 * down ~7x so humans can watch an election happen.
 */

type Role = "follower" | "candidate" | "leader";
type Kind = "vote" | "grant" | "append" | "ack";

type RNode = {
  id: number;
  role: Role;
  up: boolean;
  term: number;
  votedFor: number | null;
  votes: Set<number>;
  deadline: number;
  timeout: number;
  nextBeat: number;
  log: number;
  commit: number;
  match: number[];
};

type Packet = {
  from: number;
  to: number;
  kind: Kind;
  term: number;
  t0: number;
  dur: number;
  log: number;
  commit: number;
  ok?: boolean;
};

export type ClusterEvent = { t: string; text: string; tone: "lead" | "bad" | "ok" | "info" };

const N = 5;
const MAJ = 3;
const BEAT = 650;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export const clusterBus = new EventTarget();
export const clusterCmd = (cmd: "crash" | "write" | "revive") =>
  clusterBus.dispatchEvent(new CustomEvent("cmd", { detail: cmd }));

const C = {
  ink: "#ece9e4",
  mute: "#5a5a58",
  line: "#1f2124",
  amber: "#ffb224",
  ok: "#3ddc97",
  bad: "#ff5d5d",
  sky: "#6cb6ff",
};

export default function RaftCluster() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [events, setEvents] = useState<ClusterEvent[]>([]);
  const [status, setStatus] = useState({ leader: -1, term: 0, commit: 0, up: N });

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext("2d")!;
    let sim = 0;
    let last = performance.now();
    let visible = true;
    let raf = 0;
    let hover = -1;
    const t0 = Date.now();

    const nodes: RNode[] = Array.from({ length: N }, (_, id) => {
      const timeout = rand(1500, 2900);
      return {
        id,
        role: "follower",
        up: true,
        term: 0,
        votedFor: null,
        votes: new Set(),
        deadline: 700 + id * 450 + rand(0, 150),
        timeout,
        nextBeat: 0,
        log: 0,
        commit: 0,
        match: Array(N).fill(0),
      };
    });
    let packets: Packet[] = [];
    let drops: { x: number; y: number; t: number }[] = [];

    const emit = (text: string, tone: ClusterEvent["tone"]) => {
      const s = ((Date.now() - t0) / 1000).toFixed(1).padStart(5, " ");
      setEvents((e) => [{ t: `+${s}s`, text, tone }, ...e].slice(0, 7));
    };

    let W = 0;
    let H = 0;
    const pos = (i: number) => {
      const r = Math.min(W, H) * 0.34;
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
      return { x: W / 2 + r * Math.cos(a), y: H / 2 + r * Math.sin(a) + 6 };
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = wrap.clientWidth;
      H = wrap.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);

    const send = (from: number, to: number, kind: Kind, extra: Partial<Packet> = {}) => {
      const a = pos(from);
      const b = pos(to);
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      packets.push({
        from,
        to,
        kind,
        term: nodes[from].term,
        t0: sim,
        dur: 260 + d * 1.1,
        log: nodes[from].log,
        commit: nodes[from].commit,
        ...extra,
      });
    };

    const resetTimer = (n: RNode) => {
      n.timeout = rand(1500, 2900);
      n.deadline = sim + n.timeout;
    };

    const stepDown = (n: RNode, term: number) => {
      if (term > n.term) {
        n.term = term;
        n.votedFor = null;
      }
      if (n.role === "leader") emit(`n${n.id + 1} sees term ${term}, steps down`, "info");
      n.role = "follower";
    };

    const startElection = (n: RNode) => {
      n.role = "candidate";
      n.term += 1;
      n.votedFor = n.id;
      n.votes = new Set([n.id]);
      resetTimer(n);
      emit(`n${n.id + 1} timed out → candidate for term ${n.term}`, "info");
      for (let j = 0; j < N; j++) if (j !== n.id) send(n.id, j, "vote");
    };

    const becomeLeader = (n: RNode) => {
      n.role = "leader";
      n.nextBeat = sim;
      n.match = nodes.map((m) => (m.id === n.id ? n.log : 0));
      emit(`n${n.id + 1} elected leader, term ${n.term} (${n.votes.size}/${N} votes)`, "lead");
    };

    const deliver = (p: Packet) => {
      const n = nodes[p.to];
      const q = pos(p.to);
      if (!n.up) {
        drops.push({ x: q.x, y: q.y, t: sim });
        return;
      }
      if (p.term > n.term) stepDown(n, p.term);
      switch (p.kind) {
        case "vote": {
          // Raft's up-to-date check, simplified to log length.
          const fresh = p.log >= n.log;
          if (p.term === n.term && fresh && (n.votedFor === null || n.votedFor === p.from)) {
            n.votedFor = p.from;
            resetTimer(n);
            send(n.id, p.from, "grant", { ok: true });
          }
          break;
        }
        case "grant": {
          if (n.role === "candidate" && p.term === n.term) {
            n.votes.add(p.from);
            if (n.votes.size >= MAJ) becomeLeader(n);
          }
          break;
        }
        case "append": {
          if (p.term < n.term) break;
          if (n.role !== "follower") n.role = "follower";
          resetTimer(n);
          n.log = Math.max(n.log, p.log);
          n.commit = Math.max(n.commit, Math.min(p.commit, n.log));
          send(n.id, p.from, "ack", { log: n.log });
          break;
        }
        case "ack": {
          if (n.role !== "leader" || p.term !== n.term) break;
          n.match[p.from] = Math.max(n.match[p.from], p.log);
          n.match[n.id] = n.log;
          const sorted = [...n.match].sort((a, b) => b - a);
          const majority = sorted[MAJ - 1];
          if (majority > n.commit) {
            for (let k = n.commit + 1; k <= majority; k++)
              emit(`entry #${k} committed on a majority`, "ok");
            n.commit = majority;
          }
          break;
        }
      }
    };

    const leader = () => nodes.find((n) => n.up && n.role === "leader");

    const toggle = (i: number) => {
      const n = nodes[i];
      n.up = !n.up;
      if (!n.up) {
        emit(`n${i + 1} crashed${n.role === "leader" ? " (it was the leader)" : ""}`, "bad");
        n.role = "follower";
      } else {
        n.role = "follower";
        n.votedFor = null;
        resetTimer(n);
        emit(`n${i + 1} restarted, catching up`, "info");
      }
    };

    const write = () => {
      const l = leader();
      if (!l) {
        emit("client PUT rejected: no leader yet, retrying…", "bad");
        return;
      }
      l.log += 1;
      l.match[l.id] = l.log;
      emit(`client PUT → n${l.id + 1} appends entry #${l.log}`, "info");
      l.nextBeat = sim;
    };

    const onCmd = (e: Event) => {
      const cmd = (e as CustomEvent).detail;
      if (cmd === "crash") {
        const l = leader();
        if (l) toggle(l.id);
        else emit("no leader to crash right now", "info");
      } else if (cmd === "write") write();
      else if (cmd === "revive") nodes.forEach((n, i) => !n.up && toggle(i));
    };
    clusterBus.addEventListener("cmd", onCmd);

    const hit = (x: number, y: number) => {
      for (let i = 0; i < N; i++) {
        const p = pos(i);
        if (Math.hypot(p.x - x, p.y - y) < 30) return i;
      }
      return -1;
    };
    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      hover = hit(e.clientX - r.left, e.clientY - r.top);
      canvas.style.cursor = hover >= 0 ? "pointer" : "default";
    };
    const onClick = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      const i = hit(e.clientX - r.left, e.clientY - r.top);
      if (i >= 0) toggle(i);
    };
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("click", onClick);

    // auto client traffic so the log moves even if nobody clicks
    let nextAuto = 4000;
    let lastStatus = "";

    const step = () => {
      for (const n of nodes) {
        if (!n.up) continue;
        if (n.role !== "leader" && sim > n.deadline) startElection(n);
        if (n.role === "leader" && sim >= n.nextBeat) {
          n.nextBeat = sim + BEAT;
          for (let j = 0; j < N; j++) if (j !== n.id) send(n.id, j, "append");
        }
      }
      const arrived = packets.filter((p) => sim >= p.t0 + p.dur);
      packets = packets.filter((p) => sim < p.t0 + p.dur);
      arrived.forEach(deliver);
      drops = drops.filter((d) => sim - d.t < 600);
      if (sim > nextAuto) {
        nextAuto = sim + rand(3500, 6000);
        if (leader()) write();
      }
      const l = leader();
      const st = {
        leader: l ? l.id : -1,
        term: Math.max(...nodes.map((n) => n.term)),
        commit: Math.max(...nodes.map((n) => n.commit)),
        up: nodes.filter((n) => n.up).length,
      };
      const key = JSON.stringify(st);
      if (key !== lastStatus) {
        lastStatus = key;
        setStatus(st);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      // mesh
      ctx.lineWidth = 1;
      for (let i = 0; i < N; i++)
        for (let j = i + 1; j < N; j++) {
          const a = pos(i);
          const b = pos(j);
          const dead = !nodes[i].up || !nodes[j].up;
          ctx.strokeStyle = dead ? "rgba(255,93,93,0.10)" : "rgba(255,255,255,0.07)";
          ctx.setLineDash(dead ? [4, 6] : []);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      ctx.setLineDash([]);

      // packets
      for (const p of packets) {
        const k = Math.min(1, (sim - p.t0) / p.dur);
        const a = pos(p.from);
        const b = pos(p.to);
        const x = a.x + (b.x - a.x) * k;
        const y = a.y + (b.y - a.y) * k;
        const col =
          p.kind === "vote" ? C.sky : p.kind === "grant" ? C.ok : p.kind === "append" ? C.amber : "rgba(236,233,228,0.5)";
        const big = p.kind === "append" && p.log > nodes[p.to].log;
        ctx.fillStyle = col;
        ctx.globalAlpha = p.kind === "ack" ? 0.45 : 0.95;
        ctx.beginPath();
        ctx.arc(x, y, big ? 4.5 : p.kind === "append" ? 2.6 : 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      // dropped packets
      for (const d of drops) {
        const k = (sim - d.t) / 600;
        ctx.strokeStyle = `rgba(255,93,93,${1 - k})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 26 + k * 16, 0, Math.PI * 2);
        ctx.stroke();
      }

      // nodes
      for (const n of nodes) {
        const { x, y } = pos(n.id);
        const R = 22;
        if (n.role === "leader") {
          const g = ctx.createRadialGradient(x, y, R * 0.6, x, y, R * 2.6);
          g.addColorStop(0, "rgba(255,178,36,0.35)");
          g.addColorStop(1, "rgba(255,178,36,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, R * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        // election timer ring
        if (n.up && n.role !== "leader") {
          const left = Math.max(0, Math.min(1, (n.deadline - sim) / n.timeout));
          ctx.strokeStyle = n.role === "candidate" ? C.sky : "rgba(236,233,228,0.28)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, R + 6, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2);
          ctx.stroke();
        }
        ctx.lineWidth = hover === n.id ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.arc(x, y, R, 0, Math.PI * 2);
        if (!n.up) {
          ctx.fillStyle = "#130b0b";
          ctx.fill();
          ctx.strokeStyle = C.bad;
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(x - 7, y - 7);
          ctx.lineTo(x + 7, y + 7);
          ctx.moveTo(x + 7, y - 7);
          ctx.lineTo(x - 7, y + 7);
          ctx.stroke();
        } else {
          ctx.fillStyle = n.role === "leader" ? C.amber : "#0f1012";
          ctx.fill();
          ctx.strokeStyle = n.role === "leader" ? C.amber : n.role === "candidate" ? C.sky : C.ink;
          ctx.stroke();
          ctx.fillStyle = n.role === "leader" ? "#08090a" : C.ink;
          ctx.font = "600 12px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`n${n.id + 1}`, x, y + 0.5);
        }
        // label
        ctx.font = "10px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = n.up ? (n.role === "leader" ? C.amber : C.mute) : C.bad;
        const lbl = n.up ? `${n.role} · T${n.term}` : "down";
        ctx.fillText(lbl, x, y + R + 12);
        // log blocks
        const show = Math.min(n.log, 8);
        const start = n.log - show;
        for (let k = 0; k < show; k++) {
          const idx = start + k + 1;
          const bx = x - (show * 7) / 2 + k * 7;
          const by = y + R + 26;
          ctx.fillStyle = idx <= n.commit ? C.ok : "transparent";
          ctx.strokeStyle = idx <= n.commit ? C.ok : C.amber;
          ctx.lineWidth = 1;
          ctx.fillRect(bx, by, 5, 5);
          ctx.strokeRect(bx + 0.5, by + 0.5, 4, 4);
        }
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      if (visible && !document.hidden) {
        sim += dt;
        step();
        draw();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      clusterBus.removeEventListener("cmd", onCmd);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("click", onClick);
    };
  }, []);

  const tone = { lead: "text-amber", bad: "text-bad", ok: "text-ok", info: "text-mute" } as const;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-[11px] text-mute">
        <span className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${status.leader >= 0 ? "bg-ok" : "bg-bad animate-pulse"}`} />
          raft-cluster · {status.up}/{N} up
        </span>
        <span>
          leader <span className="text-amber">{status.leader >= 0 ? `n${status.leader + 1}` : "—"}</span> · term {status.term} ·
          commit #{status.commit}
        </span>
      </div>
      <div ref={wrapRef} className="relative h-[330px] sm:h-[370px]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Live simulation of a 5-node Raft cluster. Click a node to crash or restart it."
        />
        <div className="pointer-events-none absolute left-4 top-3 font-mono text-[10px] leading-5 text-mute">
          <div><span className="text-sky">●</span> vote request <span className="ml-2 text-ok">●</span> vote</div>
          <div><span className="text-amber">●</span> heartbeat / append <span className="ml-2 text-ok">■</span> committed</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
        <button onClick={() => clusterCmd("crash")} className="rounded-lg border border-bad/40 px-3 py-1.5 font-mono text-xs text-bad hover:bg-bad/10">
          kill leader
        </button>
        <button onClick={() => clusterCmd("write")} className="rounded-lg border border-amber/40 px-3 py-1.5 font-mono text-xs text-amber hover:bg-amber/10">
          client write
        </button>
        <button onClick={() => clusterCmd("revive")} className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-mute hover:text-ink">
          restart all
        </button>
        <span className="ml-auto self-center font-mono text-[10px] text-mute">click any node to crash it · timeouts slowed ~7×</span>
      </div>
      <ol className="h-[150px] overflow-hidden border-t border-line bg-void/60 px-4 py-3 font-mono text-[11px] leading-5" aria-live="polite">
        {events.map((e, i) => (
          <li key={e.t + e.text + i} className={`${tone[e.tone]} ${i === 0 ? "" : "opacity-70"}`}>
            <span className="mr-2 text-mute/60">{e.t}</span>
            {e.text}
          </li>
        ))}
        {events.length === 0 && <li className="text-mute">booting 5 nodes… waiting for the first election timeout</li>}
      </ol>
    </div>
  );
}
