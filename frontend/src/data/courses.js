function makeInstructorAvatar(initials) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
    <rect width="128" height="128" rx="64" fill="#1A1209"/>
    <circle cx="64" cy="64" r="58" stroke="#D9A21B" stroke-width="4"/>
    <text x="64" y="75" text-anchor="middle" fill="#FBF6EA" font-family="system-ui, -apple-system, sans-serif" font-size="38" font-weight="800">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const courses = [
  {
    id: "course-rag-agentic-ai",
    title: "RAG to Agentic AI Engineering",
    tagline: "141 topics from chunking & vector search to production AI agents.",
    level: "Intermediate",
    language: "English",
    lastUpdated: "December 2026",
    rating: 4.9,
    students: "320+ students",
    price: 299,
    oldPrice: 499,
    badge: "Bestseller",
    coverImage: "/images/courses/rag-agentic-ai.jpg",
    overview: [
      "Master Retrieval-Augmented Generation and multi-step agentic workflows across 141 structured engineering topics. Every concept moves straight from architecture diagrams to clean, runnable Python code.",
      "You will build production-grade hybrid retrieval pipelines, rerankers, tool-using agents, and automated evaluation suites instead of fragile toy demos.",
      "Includes live weekend architecture reviews and the complete RAG to Agentic AI Engineering PDF handbook at no extra cost.",
    ],
    learn: [
      "Design semantic chunking and metadata filtering strategies for enterprise docs",
      "Build hybrid dense + BM25 search with vector databases and cross-encoder reranking",
      "Implement tool-calling, structured outputs, and memory in agentic loops",
      "Add guardrails, citation verification, and hallucination checks",
      "Evaluate RAG quality with faithfulness, recall, and latency benchmarks",
      "Deploy observable, rate-limited AI services ready for real users",
    ],
    audience: [
      "Software engineers transitioning into Generative AI and LLM systems",
      "Data scientists who want production RAG and agent deployment patterns",
      "Final-year CS students preparing portfolio projects for AI engineer roles",
    ],
    requirements: [
      "Basic Python fluency (functions, virtual environments, JSON APIs)",
      "A laptop with 8 GB RAM and an API key or local model runner",
    ],
    modules: [
      {
        title: "Module 1: Retrieval Foundations & Embeddings",
        lectures: [
          { title: "RAG Architecture & Failure Modes", minutes: 18, type: "recorded", preview: true },
          { title: "Document Loaders, OCR & Layout-Aware Chunking", minutes: 24, type: "recorded", preview: false },
          { title: "Vector Stores, HNSW Indexing & Metadata Filters", minutes: 26, type: "recorded", preview: false },
          { title: "Live Lab: Benchmarking Chunk Sizes", minutes: 45, type: "live", preview: false },
        ],
      },
      {
        title: "Module 2: Hybrid Search, Reranking & Query Routing",
        lectures: [
          { title: "BM25 + Dense Vector Fusion (RRF)", minutes: 22, type: "recorded", preview: true },
          { title: "Cross-Encoder Rerankers & Query Rewriting", minutes: 25, type: "recorded", preview: false },
          { title: "Parent-Child & Graph Retrieval Patterns", minutes: 28, type: "recorded", preview: false },
        ],
      },
      {
        title: "Module 3: Tool-Using & Agentic Workflows",
        lectures: [
          { title: "Function Calling, Planning & Reflection Loops", minutes: 27, type: "recorded", preview: false },
          { title: "Short-Term & Long-Term Agent Memory", minutes: 23, type: "recorded", preview: false },
          { title: "Human-in-the-Loop Approvals & Guardrails", minutes: 21, type: "recorded", preview: false },
          { title: "Live Capstone Review: Multi-Tool Research Agent", minutes: 50, type: "live", preview: false },
        ],
      },
      {
        title: "Module 4: Evaluation, Cost Control & Deployment",
        lectures: [
          { title: "Automated RAG Evaluation & Golden Datasets", minutes: 24, type: "recorded", preview: false },
          { title: "Prompt Caching, Streaming & Latency Tuning", minutes: 20, type: "recorded", preview: false },
          { title: "Production FastAPI Service & Tracing", minutes: 29, type: "recorded", preview: false },
        ],
      },
    ],
    liveClasses: [
      {
        date: "Sat, 26 Dec 2026",
        time: "7:00 PM – 8:30 PM IST",
        topic: "Live Lab: Hybrid Search & Reranking Trade-offs in Production",
      },
      {
        date: "Sat, 2 Jan 2027",
        time: "7:00 PM – 8:30 PM IST",
        topic: "Live Capstone Walkthrough: Evaluating & Deploying Agentic RAG",
      },
    ],
    projects: [
      {
        title: "Enterprise Citation-Backed PDF Assistant",
        description: "Multi-document hybrid RAG engine with page-level citations and source verification.",
      },
      {
        title: "Autonomous Technical Research Agent",
        description: "Tool-calling agent that queries docs, runs Python checks, and drafts cited briefs.",
      },
      {
        title: "RAG Quality & Latency Evaluator",
        description: "Automated test harness measuring retrieval recall, answer faithfulness, and token cost.",
      },
    ],
    includes: [
      "14+ hours of HD recorded video lectures",
      "2 interactive weekend live classes with Q&A",
      "Free RAG to Agentic AI Engineering PDF handbook (₹499 value)",
      "Player with 0.5x–2x speed, quality selector & English subtitles",
      "Certificate of completion",
      "Lifetime access to all lessons & future updates",
    ],
    instructor: {
      name: "Aarav Mehta",
      role: "Principal AI Systems Engineer",
      bio: "Built production RAG and agentic search platforms for fintech and developer-tool teams, mentoring 1,000+ engineers into GenAI roles.",
      avatar: makeInstructorAvatar("AM"),
    },
    faqs: [
      {
        q: "Is the RAG to Agentic AI PDF handbook really included free?",
        a: "Yes. Enrolling in this course unlocks the companion PDF handbook inside your learning bundle at no extra charge.",
      },
      {
        q: "What if I miss a live class?",
        a: "Every live class recording is uploaded within 24 hours so you can watch anytime with full speed and subtitle controls.",
      },
      {
        q: "Do I need paid LLM APIs to complete the projects?",
        a: "No. Examples support both low-cost hosted APIs and free local models via Ollama.",
      },
      {
        q: "How does the 7-day refund policy work?",
        a: "If the course is not right for you within 7 days of purchase, email genaitechsolutions5@gmail.com for a full refund.",
      },
    ],
    freeHandbookId: "rag-agentic-ai",
  },
  {
    id: "course-python-programming",
    title: "Python Programming",
    tagline: "Beginner to advanced Python with OOP, async APIs & AI tooling.",
    level: "Beginner to Advanced",
    language: "English",
    lastUpdated: "December 2026",
    rating: 4.8,
    students: "280+ students",
    price: 199,
    oldPrice: 399,
    badge: "Bestseller",
    coverImage: "/images/courses/python-programming.jpg",
    overview: [
      "Go from your very first Python script to writing clean, typed, testable backend and AI automation code. Designed to build rock-solid fundamentals without skipping real-world engineering habits.",
      "You will master data structures, file handling, object-oriented design, decorators, async I/O, and REST API integration through bite-sized lessons and practical builds.",
      "Includes two live debugging workshops plus the full Python Programming PDF handbook free.",
    ],
    learn: [
      "Write clean Python using functions, comprehensions, and type hints",
      "Choose the right built-in data structures for speed and clarity",
      "Design reusable classes using OOP, dataclasses, and protocols",
      "Handle files, JSON, CSVs, exceptions, and virtual environments cleanly",
      "Build concurrent tasks using async/await and HTTP clients",
      "Write automated unit tests with pytest and structure real packages",
    ],
    audience: [
      "Absolute beginners starting a career in Python, data, or AI engineering",
      "Students moving from college syntax to industry-standard Python",
      "Analysts automating repetitive spreadsheets, reports, and API workflows",
    ],
    requirements: [
      "No prior programming experience required",
      "Any Windows, macOS, or Linux computer with VS Code installed",
    ],
    modules: [
      {
        title: "Module 1: Core Syntax & Problem Solving",
        lectures: [
          { title: "Variables, Types & Clean Control Flow", minutes: 16, type: "recorded", preview: true },
          { title: "Lists, Dicts, Sets & Comprehensions", minutes: 22, type: "recorded", preview: false },
          { title: "Functions, Scope & Type Annotations", minutes: 20, type: "recorded", preview: false },
        ],
      },
      {
        title: "Module 2: Files, Modules & Object-Oriented Python",
        lectures: [
          { title: "Pathlib, JSON/CSV Processing & Error Handling", minutes: 24, type: "recorded", preview: true },
          { title: "Classes, Inheritance & Dataclasses", minutes: 26, type: "recorded", preview: false },
          { title: "Virtual Environments, Packaging & Pytest", minutes: 21, type: "recorded", preview: false },
          { title: "Live Workshop: Refactoring Messy Scripts", minutes: 45, type: "live", preview: false },
        ],
      },
      {
        title: "Module 3: APIs, Async Python & Automation",
        lectures: [
          { title: "Decorators, Generators & Context Managers", minutes: 23, type: "recorded", preview: false },
          { title: "Working with REST APIs & Pydantic Models", minutes: 25, type: "recorded", preview: false },
          { title: "Asyncio Concurrency for Fast Data Fetching", minutes: 24, type: "recorded", preview: false },
          { title: "Live Project Build: CLI + API Automation Tool", minutes: 50, type: "live", preview: false },
        ],
      },
    ],
    liveClasses: [
      {
        date: "Sun, 27 Dec 2026",
        time: "6:00 PM – 7:30 PM IST",
        topic: "Live Code Clinic: Turning Beginner Scripts into Tested Modules",
      },
      {
        date: "Sun, 3 Jan 2027",
        time: "6:00 PM – 7:30 PM IST",
        topic: "Live Build: Async API Aggregator & Automated Report Exporter",
      },
    ],
    projects: [
      {
        title: "Smart Expense & CSV Analyzer CLI",
        description: "Command-line utility that validates, summarizes, and exports financial reports.",
      },
      {
        title: "Async News & API Digest Runner",
        description: "Concurrent Python fetcher with retry logic, caching, and structured JSON output.",
      },
    ],
    includes: [
      "11+ hours of HD recorded lectures",
      "2 live hands-on coding & debugging classes",
      "Free Python Programming PDF handbook included",
      "Speed (0.5x–2x), HD quality & subtitle controls",
      "Certificate of completion",
      "Lifetime access on desktop and mobile",
    ],
    instructor: {
      name: "Neha Kulkarni",
      role: "Senior Python & Backend Architect",
      bio: "Ten years shipping high-throughput Python services and teaching foundational software engineering to aspiring AI developers.",
      avatar: makeInstructorAvatar("NK"),
    },
    faqs: [
      {
        q: "Can a complete beginner follow this course?",
        a: "Yes. Module 1 starts from zero and gradually builds up to OOP, async code, and testing.",
      },
      {
        q: "Is Python 3.12+ covered?",
        a: "Yes, all examples use modern Python 3.11+ typing, pathlib, and dataclasses.",
      },
      {
        q: "Do I get the Python Programming PDF handbook too?",
        a: "Yes, the complete Python Programming PDF handbook is bundled free with enrollment.",
      },
      {
        q: "Can I get a refund if it does not fit my pace?",
        a: "Yes, you are covered by a no-questions-asked 7-day refund guarantee.",
      },
    ],
    freeHandbookId: "python-programming",
  },
  {
    id: "course-machine-learning",
    title: "Machine Learning",
    tagline: "Concepts, algorithms & end-to-end scikit-learn projects.",
    level: "Beginner to Intermediate",
    language: "English",
    lastUpdated: "December 2026",
    rating: 4.8,
    students: "210+ students",
    price: 249,
    oldPrice: 449,
    badge: "NEW",
    coverImage: "/images/courses/machine-learning.jpg",
    overview: [
      "Understand how machine learning algorithms actually work under the hood—without getting lost in dry derivations. Each algorithm is paired with intuitive visuals and scikit-learn implementation.",
      "You will progress from data cleaning and feature engineering to regression, tree ensembles, clustering, cross-validation, and model serving.",
      "Includes two live model-tuning clinics and the Machine Learning PDF handbook free.",
    ],
    learn: [
      "Explore, clean, and split tabular datasets without data leakage",
      "Engineer numerical, categorical, and time-based features effectively",
      "Train and interpret Linear, Logistic, SVM, and k-NN models",
      "Master Decision Trees, Random Forests, and Gradient Boosting (XGBoost)",
      "Evaluate models with ROC-AUC, F1, precision-recall, and k-fold CV",
      "Package pipelines with scikit-learn and serve predictions via an API",
    ],
    audience: [
      "Learners with basic Python aiming for ML Engineer or Data Scientist roles",
      "Software engineers who want to add predictive ML to their products",
      "Students preparing for technical machine learning interviews",
    ],
    requirements: [
      "Basic Python familiarity (loops, lists, dictionaries)",
      "High-school algebra; all ML math is explained visually from scratch",
    ],
    modules: [
      {
        title: "Module 1: Data Prep, EDA & Supervised Foundations",
        lectures: [
          { title: "How ML Models Learn: Loss, Bias & Variance", minutes: 19, type: "recorded", preview: true },
          { title: "NumPy, Pandas & Leakage-Free Preprocessing", minutes: 26, type: "recorded", preview: false },
          { title: "Linear & Ridge Regression from Intuition to Code", minutes: 24, type: "recorded", preview: false },
        ],
      },
      {
        title: "Module 2: Classification, Ensembles & Tuning",
        lectures: [
          { title: "Logistic Regression, Thresholds & ROC-AUC", minutes: 23, type: "recorded", preview: true },
          { title: "Decision Trees, Random Forests & XGBoost", minutes: 28, type: "recorded", preview: false },
          { title: "Cross-Validation & Hyperparameter Search", minutes: 22, type: "recorded", preview: false },
          { title: "Live Clinic: Diagnosing Overfitting & Class Imbalance", minutes: 45, type: "live", preview: false },
        ],
      },
      {
        title: "Module 3: Unsupervised ML & Model Deployment",
        lectures: [
          { title: "Clustering (k-Means, DBSCAN) & PCA Reduction", minutes: 24, type: "recorded", preview: false },
          { title: "Scikit-learn Pipelines & Model Serialization", minutes: 21, type: "recorded", preview: false },
          { title: "Live Capstone: End-to-End Churn Prediction API", minutes: 50, type: "live", preview: false },
        ],
      },
    ],
    liveClasses: [
      {
        date: "Sat, 2 Jan 2027",
        time: "11:00 AM – 12:30 PM IST",
        topic: "Live Feature Engineering & Imbalanced Dataset Workshop",
      },
      {
        date: "Sat, 9 Jan 2027",
        time: "11:00 AM – 12:30 PM IST",
        topic: "Live Deployment: Shipping a Scikit-learn Pipeline to Production",
      },
    ],
    projects: [
      {
        title: "House Price & Demand Forecasting Pipeline",
        description: "Reproducible scikit-learn regression pipeline with feature importance diagnostics.",
      },
      {
        title: "Customer Churn & Risk Scoring Engine",
        description: "Gradient-boosted classifier tuned for recall with threshold calibration.",
      },
      {
        title: "Customer Segmentation Explorer",
        description: "Unsupervised clustering and PCA dashboard uncovering actionable user cohorts.",
      },
    ],
    includes: [
      "12+ hours of HD recorded lectures",
      "2 live workshops with dataset walkthroughs",
      "Free Machine Learning PDF handbook included",
      "Video speed, HD quality & closed-caption controls",
      "Certificate of completion",
      "Lifetime access to lessons & notebooks",
    ],
    instructor: {
      name: "Dr. Rohan Deshmukh",
      role: "Lead ML Scientist",
      bio: "Applied machine learning practitioner with experience deploying tabular forecasting and risk models across e-commerce and healthcare.",
      avatar: makeInstructorAvatar("RD"),
    },
    faqs: [
      {
        q: "Do I need advanced calculus or linear algebra first?",
        a: "No. Every formula is introduced visually alongside working NumPy and scikit-learn code.",
      },
      {
        q: "Are Jupyter notebooks and datasets included?",
        a: "Yes, every module includes downloadable notebooks and clean practice datasets.",
      },
      {
        q: "Is the Machine Learning PDF handbook included free?",
        a: "Yes, you receive the complete Machine Learning PDF handbook at no extra cost.",
      },
      {
        q: "What if I want a refund?",
        a: "You have a full 7-day refund window from your enrollment date.",
      },
    ],
    freeHandbookId: "machine-learning",
  },
  {
    id: "course-langchain-langgraph",
    title: "LangChain and LangGraph",
    tagline: "Build stateful AI agents, graphs, retries & human checkpoints.",
    level: "Intermediate",
    language: "English",
    lastUpdated: "December 2026",
    rating: 4.7,
    students: "180+ students",
    price: 199,
    oldPrice: 399,
    badge: "NEW",
    coverImage: "/images/courses/langchain-langgraph.jpg",
    overview: [
      "Learn how to orchestrate deterministic and autonomous AI applications with LangChain runnables and stateful LangGraph workflows. Move beyond linear chains into cyclic graphs that plan, verify, and recover from errors.",
      "You will implement typed state schemas, conditional routing, persistent checkpoints, streaming tokens, and multi-agent supervisor patterns.",
      "Includes two live agent-debugging sessions plus the LangChain and LangGraph PDF handbook free.",
    ],
    learn: [
      "Compose prompts, models, and structured parsers using LCEL runnables",
      "Model explicit state, nodes, and conditional edges in LangGraph",
      "Build cyclic self-correction and tool-retry agent loops",
      "Persist conversation threads with checkpointing and time-travel replay",
      "Add human-in-the-loop interrupts before high-impact tool calls",
      "Coordinate supervisor and specialist multi-agent subgraphs",
    ],
    audience: [
      "Python developers building reliable LLM applications and workflows",
      "AI engineers migrating brittle prompt scripts into stateful graphs",
      "Builders creating customer-support, research, or coding copilots",
    ],
    requirements: [
      "Intermediate Python and basic familiarity with LLM prompts or APIs",
      "Familiarity with JSON schemas and REST endpoints",
    ],
    modules: [
      {
        title: "Module 1: LCEL & Structured LangChain Building Blocks",
        lectures: [
          { title: "Runnables, Streaming & Structured Output Schemas", minutes: 20, type: "recorded", preview: true },
          { title: "Custom Tools, Retries & Fallback Chains", minutes: 23, type: "recorded", preview: false },
          { title: "Integrating Retrievers into LCEL Flows", minutes: 21, type: "recorded", preview: false },
        ],
      },
      {
        title: "Module 2: Stateful Graphs with LangGraph",
        lectures: [
          { title: "StateGraphs, Reducers & Conditional Edges", minutes: 25, type: "recorded", preview: true },
          { title: "Cyclic Tool-Calling & Self-Correction Loops", minutes: 27, type: "recorded", preview: false },
          { title: "Checkpointers, Persistence & Thread Replay", minutes: 24, type: "recorded", preview: false },
          { title: "Live Build: Debugging Graph State Transitions", minutes: 45, type: "live", preview: false },
        ],
      },
      {
        title: "Module 3: Multi-Agent Systems & Human-in-the-Loop",
        lectures: [
          { title: "Human Approval Interrupts & State Editing", minutes: 22, type: "recorded", preview: false },
          { title: "Supervisor & Specialist Subgraph Architecture", minutes: 26, type: "recorded", preview: false },
          { title: "Live Review: Production Support Copilot Graph", minutes: 50, type: "live", preview: false },
        ],
      },
    ],
    liveClasses: [
      {
        date: "Sun, 3 Jan 2027",
        time: "8:00 PM – 9:30 PM IST",
        topic: "Live Graph Lab: Checkpointing, Interrupts & Error Recovery",
      },
      {
        date: "Sun, 10 Jan 2027",
        time: "8:00 PM – 9:30 PM IST",
        topic: "Live Multi-Agent System: Supervisor Routing & Streaming UI",
      },
    ],
    projects: [
      {
        title: "Stateful Support Triage Copilot",
        description: "LangGraph agent that classifies tickets, drafts replies, and pauses for human approval.",
      },
      {
        title: "Multi-Agent Content & Fact-Check Team",
        description: "Researcher, writer, and reviewer nodes coordinated by a supervisor graph.",
      },
    ],
    includes: [
      "10+ hours of HD recorded lectures",
      "2 interactive live agent-engineering sessions",
      "Free LangChain and LangGraph PDF handbook included",
      "Playback speed, quality & subtitle controls",
      "Certificate of completion",
      "Lifetime access to graph templates & updates",
    ],
    instructor: {
      name: "Aarav Mehta",
      role: "Principal AI Systems Engineer",
      bio: "Designs stateful LLM orchestration systems and multi-agent developer workflows for enterprise engineering teams.",
      avatar: makeInstructorAvatar("AM"),
    },
    faqs: [
      {
        q: "Should I take RAG to Agentic AI Engineering before this course?",
        a: "They complement each other well, though you can start directly here if you already know basic Python and LLM APIs.",
      },
      {
        q: "Does this cover modern LangGraph v0.2+ APIs?",
        a: "Yes. All lessons use current StateGraph, checkpointer, and interrupt patterns.",
      },
      {
        q: "Is the LangChain and LangGraph PDF handbook included?",
        a: "Yes, the companion PDF handbook is unlocked free when you enroll.",
      },
      {
        q: "Am I covered by the 7-day refund guarantee?",
        a: "Yes. Reach out within 7 days of purchase for a prompt full refund.",
      },
    ],
    freeHandbookId: "langchain-langgraph",
  },
];
