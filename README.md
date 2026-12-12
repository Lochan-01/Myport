# lochan.cluster — portfolio v2

Live: https://myport-v94j.vercel.app

My portfolio, built as a running distributed system instead of a template.

- **Live Raft cluster in the hero.** A 5-node simulation with randomized election timeouts, RequestVote, heartbeats that carry log entries, and majority commit. Click a node to crash it, or press **kill leader**, then watch a new leader get elected and writes commit again. It's the algorithm behind my [raft-kv-store](https://github.com/Lochan-01/raft-kv-store).
- **Role lenses: Systems / Backend / Data / AI.** One page and four tailored resumes. The lens re-writes the headline, re-orders projects, highlights the matching skills and swaps the resume PDF. Links can be shared per role: `?lens=data`.
- **Benchmarked project cards.** Every project shows the numbers I measured (failover latency, throughput, MRR, ROC-AUC…).
- **Terminal.** Press `Ctrl K` or `/`. Try `help`, `ls -a`, `lens backend`, `open raft`, `kill-leader`, `resume`.
- **`git log` timeline** of experience, hackathon wins and certifications.

Stack: React 18, TypeScript, Vite, Tailwind CSS, framer-motion, plain Canvas 2D (no 3D library). About 93 KB gzipped.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

Content lives in `src/data.ts`, and the resumes are in `public/resume/`.
