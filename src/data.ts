export type LensId = "systems" | "backend" | "data" | "ai";

export const profile = {
  name: "Lochan S",
  email: "lochan1310.s@gmail.com",
  github: "https://github.com/Lochan-01",
  linkedin: "https://www.linkedin.com/in/lochan-s-7560b9292",
  location: "Bengaluru, India",
  education: "B.E. Computer Science, Vidyavardhaka College of Engineering, Mysuru",
  grad: "2027",
  cgpa: "8.27",
};

export type Lens = {
  id: LensId;
  label: string;
  role: string;
  headline: string;
  summary: string;
  resume: string;
  projects: string[];
  skills: string[];
};

export const lenses: Lens[] = [
  {
    id: "systems",
    label: "Systems",
    role: "Distributed Systems & Infrastructure",
    headline: "I build systems that keep working when parts of them fail.",
    summary:
      "From first principles: a Raft-replicated database, an LSM-tree storage engine and a search engine over 241K Wikipedia articles. Each one is tested with fault injection or a reference model, and benchmarked.",
    resume: "/resume/Lochan_S_Resume_Systems.pdf",
    projects: ["raft", "lsm", "search", "miniredis"],
    skills: ["Raft consensus", "Replication", "LSM / WAL / SSTables", "Concurrency", "Java 21", "Fault injection", "Benchmarking", "Information retrieval"],
  },
  {
    id: "backend",
    label: "Backend",
    role: "Backend & Full-Stack Engineer",
    headline: "I build APIs that are fast, secure and tested.",
    summary:
      "REST services with authentication I wrote myself, caching, rate limiting and load tests, with clean front ends on top. Everything is containerised and covered by automated tests.",
    resume: "/resume/Lochan_S_Resume_Backend.pdf",
    projects: ["taskflow", "snaplink", "miniredis", "outbox", "resumenest"],
    skills: ["FastAPI", "Node.js / Express", "REST design", "JWT / auth", "SQL & indexing", "Caching", "Rate limiting", "Docker", "pytest / JUnit"],
  },
  {
    id: "data",
    label: "Data",
    role: "Data Analyst / Data Scientist",
    headline: "I turn raw data into decisions someone can act on.",
    summary:
      "SQL analysis of ₹4.0 Cr in revenue, a churn model that flags 82% of churners, and an A/B test read correctly: power analysis, checks for broken randomisation, and honest confidence intervals.",
    resume: "/resume/Lochan_S_Resume_Data.pdf",
    projects: ["sales", "churn", "abtest", "kestrel"],
    skills: ["SQL (CTEs, window functions)", "pandas / NumPy", "A/B testing", "Hypothesis tests", "scikit-learn", "RFM & cohorts", "Plotly dashboards"],
  },
  {
    id: "ai",
    label: "AI / ML",
    role: "AI / ML Engineer",
    headline: "I ship models inside products that help real people.",
    summary:
      "A hearing-assistance app with AI noise cancellation, a CNN that detects dysgraphia from handwriting, and medical-imaging and fitness apps. Two hackathon podiums and an AI internship.",
    resume: "/resume/Lochan_S_Resume_AI.pdf",
    projects: ["earvan", "enhanz", "woundkiller", "fitai", "churn"],
    skills: ["PyTorch / CNNs", "GRU audio models", "Image preprocessing", "FastAPI model serving", "MediaPipe", "LLM APIs (Gemini)", "Model evaluation"],
  },
];

export type Metric = { value: string; label: string };
export type Project = {
  id: string;
  name: string;
  tagline: string;
  stack: string[];
  metrics: Metric[];
  points: string[];
  repo?: string;
  live?: string;
  year: string;
};

const gh = (r: string) => `https://github.com/Lochan-01/${r}`;

export const projects: Record<string, Project> = {
  raft: {
    id: "raft",
    name: "Raft KV Store",
    tagline: "Fault-tolerant distributed key-value database, Raft consensus written from scratch",
    stack: ["Java 21", "Concurrency", "HTTP", "JUnit 5"],
    metrics: [
      { value: "282 ms", label: "median leader failover" },
      { value: "11K/s", label: "writes on 3 nodes" },
      { value: "0", label: "lost writes under chaos" },
    ],
    points: [
      "Leader election, batched log replication with fast backtracking, crash-safe disk log with CRC checksums and torn-write recovery.",
      "Linearizable, exactly-once PUT / GET / DELETE / CAS / INCR using client sequence numbers.",
      "Fault-injection simulator (drops, delays, crashes, partitions) and a chaos test showing no lost or duplicated writes.",
    ],
    repo: gh("raft-kv-store"),
    year: "2026",
  },
  lsm: {
    id: "lsm",
    name: "LSM-Tree Storage Engine",
    tagline: "RocksDB-style persistent storage engine",
    stack: ["Java 21", "File I/O", "Bloom filters"],
    metrics: [
      { value: "105K/s", label: "writes over 1M keys" },
      { value: "14×", label: "faster missing-key lookups" },
      { value: "3.0 → 0.02", label: "disk reads per miss" },
    ],
    points: [
      "Skip-list memtable, write-ahead log, block-indexed SSTables, background k-way-merge compaction.",
      "Atomic manifest updates and crash recovery; write amplification 4.8×.",
      "Checked against a TreeMap model with randomized operations and simulated crashes.",
    ],
    repo: gh("lsm-storage-engine"),
    year: "2026",
  },
  search: {
    id: "search",
    name: "Wikipedia Search Engine",
    tagline: "Full-text search over 241K articles (43M tokens), built from scratch",
    stack: ["Python", "NumPy", "FastAPI", "JavaScript"],
    metrics: [
      { value: "10.5 ms", label: "median query (p95 33 ms)" },
      { value: "0.54 → 0.92", label: "MRR@10 vs TF-IDF" },
      { value: "3.3×", label: "index compression" },
    ],
    points: [
      "Parallel SPIMI indexing with k-way merge; positional postings with delta + varbyte encoding.",
      "BM25F ranking, phrase and exclusion queries, Porter stemmer, spelling correction, autocomplete.",
      "Evaluated on 2,000 known-item queries; the evaluation exposed a ranking bug, which I fixed.",
    ],
    repo: gh("wiki-search-engine"),
    year: "2026",
  },
  miniredis: {
    id: "miniredis",
    name: "mini-Redis",
    tagline: "Concurrent in-memory database server over TCP",
    stack: ["Java 21", "TCP sockets", "Virtual threads", "JUnit 5"],
    metrics: [
      { value: "5.1M/s", label: "ops with lock striping" },
      { value: "3.4×", label: "vs single global lock" },
      { value: "50", label: "concurrent clients tested" },
    ],
    points: [
      "13-command text protocol; one Java 21 virtual thread per client.",
      "O(1) LRU cache, TTL expiry (lazy + background sweeper), append-only-file persistence.",
      "19 JUnit tests, including a 50-client concurrency test.",
    ],
    year: "2026",
  },
  taskflow: {
    id: "taskflow",
    name: "TaskFlow",
    tagline: "Full-stack task manager with authentication written from scratch",
    stack: ["FastAPI", "SQLAlchemy", "JavaScript", "Docker"],
    metrics: [
      { value: "9", label: "REST endpoints" },
      { value: "13", label: "pytest tests" },
      { value: "0", label: "auth libraries used" },
    ],
    points: [
      "CRUD with filtering, search, sorting and pagination over a relational database.",
      "Salted PBKDF2-SHA256 hashing, HMAC-signed JWTs, per-user authorization.",
      "Tests cover token tampering and access control, each with an isolated in-memory database.",
    ],
    repo: gh("taskflow"),
    year: "2026",
  },
  snaplink: {
    id: "snaplink",
    name: "SnapLink",
    tagline: "URL shortener with click analytics",
    stack: ["Node.js", "Express", "SQLite", "Docker"],
    metrics: [
      { value: "2.5K/s", label: "redirects" },
      { value: "36 ms", label: "p99 latency" },
      { value: "95%", label: "hot-link cache hit rate" },
    ],
    points: [
      "Collision-free Base62 codes, custom aliases, expiry, analytics by day / device / referrer.",
      "LRU cache, token-bucket rate limiter (HTTP 429), indexed schema, prepared statements.",
      "Load-tested with 50 concurrent clients; 12 automated tests.",
    ],
    year: "2026",
  },
  outbox: {
    id: "outbox",
    name: "Outbox",
    tagline: "Reliable email scheduler",
    stack: ["Next.js", "BullMQ", "Redis", "PostgreSQL", "Elasticsearch"],
    metrics: [
      { value: "Queue", label: "BullMQ + Redis jobs" },
      { value: "OAuth", label: "Google sign-in" },
      { value: "Live", label: "deployed on Vercel" },
    ],
    points: [
      "Scheduled email delivery backed by a Redis job queue and PostgreSQL.",
      "Search with Elasticsearch, Slack notifications, Google OAuth.",
    ],
    repo: gh("outbox"),
    live: "https://outbox-beta.vercel.app",
    year: "2026",
  },
  resumenest: {
    id: "resumenest",
    name: "ResumeNest",
    tagline: "AI-powered resume builder",
    stack: ["React", "Node.js", "MongoDB", "JWT", "Gemini"],
    metrics: [
      { value: "ATS", label: "friendly templates" },
      { value: "Live", label: "preview + PDF export" },
      { value: "AI", label: "Gemini rewriting" },
    ],
    points: [
      "Multiple templates with real-time preview in React + Tailwind.",
      "Node / Express / MongoDB backend with JWT accounts; Gemini improves the wording.",
    ],
    repo: gh("ResumeNest"),
    live: "https://resume-nest.vercel.app",
    year: "2025",
  },
  sales: {
    id: "sales",
    name: "E-Commerce Sales Analytics",
    tagline: "10 business questions answered in SQL, with recommendations",
    stack: ["SQL", "Python", "pandas", "Plotly"],
    metrics: [
      { value: "₹4.0 Cr", label: "revenue analysed" },
      { value: "24% → 48%", label: "customers → revenue (RFM)" },
      { value: "2.2×", label: "more failed COD orders" },
    ],
    points: [
      "Cleaned 6,000 customers / 19.7K orders and modelled them in a relational database.",
      "Electronics led sales at only 7.1% margin vs 36% for Fashion.",
      "Interactive KPI dashboard and three recommendations: prepaid incentives, a margin review and a loyalty programme.",
    ],
    repo: gh("ecommerce-sales-analytics"),
    year: "2026",
  },
  churn: {
    id: "churn",
    name: "Customer Churn Prediction",
    tagline: "Who will cancel, why, and who to call first",
    stack: ["Python", "scikit-learn", "SciPy"],
    metrics: [
      { value: "0.84", label: "ROC-AUC (5-fold CV)" },
      { value: "82%", label: "churners caught" },
      { value: "$18K", label: "monthly revenue at risk flagged" },
    ],
    points: [
      "7,043 telecom customers; chi-square tests found contract type and first-year tenure to be the main drivers.",
      "Logistic Regression vs Random Forest vs Gradient Boosting, with a tuned decision threshold.",
      "Risk bands with actual churn of 9% / 45% / 77%, and a 227-customer call list.",
    ],
    repo: gh("customer-churn-prediction"),
    year: "2026",
  },
  abtest: {
    id: "abtest",
    name: "A/B Test: Checkout Redesign",
    tagline: "End-to-end experiment analysis on 48,000 users",
    stack: ["Python", "SciPy", "statsmodels"],
    metrics: [
      { value: "+12.7%", label: "conversion lift (p < 0.001)" },
      { value: "+19.5%", label: "lift on mobile" },
      { value: "₹44L", label: "est. extra revenue / month" },
    ],
    points: [
      "Power analysis, sample-ratio-mismatch check, two-proportion z-test with a 95% confidence interval.",
      "Welch's t-test, Mann-Whitney U and bootstrapping confirmed order value held up.",
      "Bonferroni-corrected segment tests located the gain.",
    ],
    year: "2026",
  },
  kestrel: {
    id: "kestrel",
    name: "Kestrel Home Return-Risk",
    tagline: "Scores an order's return risk before it ships",
    stack: ["Python", "ML", "FastAPI"],
    metrics: [
      { value: "Pre-ship", label: "risk score per order" },
      { value: "FastAPI", label: "scoring endpoint" },
      { value: "₹", label: "call-vs-hold economics" },
    ],
    points: [
      "Time-validated model scores each order before dispatch.",
      "Served through a FastAPI endpoint and web screen, with a rupee-based decision to call the customer or hold the order.",
    ],
    repo: gh("Kestrel-Home"),
    year: "2026",
  },
  earvan: {
    id: "earvan",
    name: "Earvan",
    tagline: "AI hearing assistance on a smartphone",
    stack: ["GRU model", "Real-time audio", "AirPods"],
    metrics: [
      { value: "3rd", label: "of 150+ teams, VIT Chennai" },
      { value: "30%", label: "less background noise" },
      { value: "Paper", label: "under publication review" },
    ],
    points: [
      "Led a team of 4; adaptive noise cancellation and speech enhancement.",
      "AirPods integration with personalised hearing profiles.",
    ],
    repo: gh("Earvan"),
    year: "2026",
  },
  enhanz: {
    id: "enhanz",
    name: "En-HanZ",
    tagline: "Detecting and supporting dysgraphia in children",
    stack: ["CNN", "Flutter", "FastAPI", "Firebase"],
    metrics: [
      { value: "3rd", label: "of 75+ teams, PES University" },
      { value: "80%", label: "classification accuracy" },
      { value: "80K", label: "handwriting samples" },
    ],
    points: [
      "Trained the CNN myself; FastAPI serves handwriting analysis to a Flutter app.",
      "Tracing and word-copying practice games, plus a HandyBot assistant.",
    ],
    repo: gh("Enhanz"),
    year: "2025",
  },
  woundkiller: {
    id: "woundkiller",
    name: "WoundKiller AI",
    tagline: "Deep-learning wound image analysis",
    stack: ["Deep learning", "Computer vision", "Web"],
    metrics: [
      { value: "Size", label: "automatic wound measurement" },
      { value: "Tissue", label: "type classification" },
      { value: "Live", label: "deployed on Vercel" },
    ],
    points: [
      "Measures wound size, classifies tissue type (necrotic, granulating) and tracks healing over time.",
    ],
    repo: gh("WoundKiller-AI"),
    live: "https://wound-killer-ai.vercel.app/",
    year: "2026",
  },
  fitai: {
    id: "fitai",
    name: "FitAI",
    tagline: "AI gym and fitness coach",
    stack: ["React", "FastAPI", "MediaPipe", "Gemini"],
    metrics: [
      { value: "Pose", label: "detection with MediaPipe" },
      { value: "Plans", label: "workout + diet" },
      { value: "LLM", label: "coach chat" },
    ],
    points: ["Workout recommendations, diet planning, pose detection, habit tracking and an AI coach."],
    repo: gh("FITAI"),
    year: "2026",
  },
};

export type LogEntry = { hash: string; date: string; title: string; body: string; tag: string };

export const log: LogEntry[] = [
  {
    hash: "a7f3c21",
    date: "Jul–Oct 2026",
    tag: "cert",
    title: "Database Solutions Expert, Wipro TalentNext",
    body: "Completed Wipro's Digital Skills Readiness Program.",
  },
  {
    hash: "9e1b4d0",
    date: "Apr–Sep 2026",
    tag: "work",
    title: "AI Intern @ UNLOX (remote)",
    body: "Built 3 AI/ML projects end to end, from data preprocessing through training and evaluation to a working prototype. Delivered 6 sprint deliverables on schedule. UNLOX Edge Certification (45 h).",
  },
  {
    hash: "5c08aa7",
    date: "Jan 2026",
    tag: "win",
    title: "3rd place, VIT Chennai Hackathon (150+ teams)",
    body: "Led a team of 4 to build Earvan, an AI hearing-assistance app. A co-authored paper on it is under publication review.",
  },
  {
    hash: "31d9f62",
    date: "Nov 2025",
    tag: "win",
    title: "3rd place, PES University Apex Club Hackathon (75+ teams)",
    body: "Built a CNN that detects dysgraphia from handwriting images.",
  },
  {
    hash: "c4e2b19",
    date: "Jul–Aug 2024",
    tag: "cert",
    title: "IBM SkillsBuild Summer Internship, AI",
    body: "IBM SkillsBuild & CSRBOX.",
  },
  {
    hash: "0b7712e",
    date: "2023 → 2027",
    tag: "edu",
    title: "B.E. Computer Science, VVCE Mysuru",
    body: "CGPA 8.27 / 10. Core member of CodeClub. Coursework: DSA, OS, DBMS, Computer Networks, OOP.",
  },
];
