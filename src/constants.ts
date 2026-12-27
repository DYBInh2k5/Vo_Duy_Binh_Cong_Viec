export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  tech: string[];
  image: string;
  link: string;
  repo?: string;
  demo?: string;
  apiUrl?: string;
  secondaryLinks?: Array<{ label: string; url: string }>;
  color: "bauhaus-red" | "bauhaus-blue" | "bauhaus-yellow";
  status?: string;
  featured?: boolean;
  challenge?: string;
  solution?: string;
  highlights?: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "vittel-ai-race-2026",
    title: "VITTEL AI RACE 2026",
    tagline: "National/International Applied AI Competition (3 Tracks)",
    description: "Participated in 3 applied AI tracks: BTS Digital Twin (Novel View Synthesis), Ontological Reasoning in Medical Knowledge Retrieval, and LLM Inference Optimization Challenge.",
    category: "AI",
    tech: ["Python", "Deep Learning", "LLM", "Knowledge Graph", "Computer Vision"],
    image: "https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5/BTS-Digital-Twin",
    repo: "https://github.com/DYBInh2k5/BTS-Digital-Twin",
    secondaryLinks: [
      { label: "Track 1: BTS Digital Twin", url: "https://github.com/DYBInh2k5/BTS-Digital-Twin" },
      { label: "Track 2: Ontological Reasoning", url: "https://github.com/DYBInh2k5/Ontological-Reasoning-in-Medical-Knowledge-Retrieval" },
      { label: "Track 3: LLM Inference Optimization", url: "https://github.com/DYBInh2k5/LLM-Inference-Optimization-Challenge" }
    ],
    color: "bauhaus-blue",
    status: "COMPETITION",
    featured: true,
    challenge: "Addressing three distinct applied AI engineering challenges spanning 3D novel view synthesis for BTS infrastructure, structured medical knowledge retrieval, and efficient LLM inference.",
    solution: "Built three dedicated Python repositories isolating each track's methodology: visual reconstruction workflows, ontological reasoning over knowledge graphs, and LLM inference optimization pipelines.",
    highlights: [
      "Track 1: BTS Digital Twin — Novel View Synthesis (Python)",
      "Track 2: Ontological Reasoning in Medical Knowledge Retrieval (Python)",
      "Track 3: LLM Inference Optimization Challenge (Python)"
    ]
  },
  {
    id: "htqllh",
    title: "SCHOOL MANAGEMENT SYSTEM (HTQLLH)",
    tagline: "Live production school system (Circular 22) + VietQR",
    description: "Full-stack management system for high schools and middle schools aligned with Circular 22 (Thông tư 22), featuring VietQR tuition payment integration and Clean Architecture. Currently in active use at school.",
    category: "Web",
    tech: ["React", "Tailwind CSS", "Node.js", "Express.js", "Clean Architecture", "Neon PostgreSQL", "VietQR", "REST API"],
    image: "https://images.unsplash.com/photo-1574169208507-84376144848b?q=80&w=800&auto=format&fit=crop",
    link: "https://htqllh-frontend.vercel.app",
    repo: "https://github.com/DYBInh2k5/Phat-Trien-Du-An-Phan-Mem",
    demo: "https://htqllh-frontend.vercel.app",
    apiUrl: "https://htqllh-backend.vercel.app",
    color: "bauhaus-red",
    status: "PRODUCTION",
    featured: true,
    challenge: "Schools needed a structured management workflow aligned with Vietnam's Circular 22 (Thông tư 22) regulations along with convenient digital tuition payment handling.",
    solution: "Architected a full-stack application following Clean Architecture with React + Tailwind CSS on the frontend, Node.js + Express.js REST API on the backend, Neon PostgreSQL storage, and VietQR payment integration.",
    highlights: [
      "Aligned with Circular 22 (Thông tư 22) school management standards",
      "Integrated VietQR for tuition payment workflows",
      "Deployed separate frontend and backend services on Vercel; in real school use"
    ]
  },
  {
    id: "documind-ai",
    title: "DOCUMIND AI",
    tagline: "AI Document Intelligence & RAG Platform",
    description: "Intelligent document analysis and Q&A platform powered by a RAG pipeline and vector search using Next.js 14, TypeScript, Supabase, Pinecone, and OpenAI.",
    category: "AI",
    tech: ["Next.js 14", "TypeScript", "Supabase", "Pinecone", "OpenAI"],
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop",
    link: "https://docu-mind-ai-one.vercel.app",
    repo: "https://github.com/DYBInh2k5/DocuMind-AI",
    demo: "https://docu-mind-ai-one.vercel.app",
    color: "bauhaus-yellow",
    status: "DEPLOYED",
    featured: true,
    challenge: "Extracting accurate, context-grounded answers from large uploaded documents without hallucination.",
    solution: "Combined Next.js 14 and TypeScript with Supabase for auth/data storage, Pinecone for vector indexing and semantic search, and OpenAI API for RAG-based document Q&A.",
    highlights: [
      "End-to-end RAG pipeline with semantic vector search",
      "Supabase auth & persistence integrated with Pinecone vector store",
      "Production deployment available on Vercel"
    ]
  },
  {
    id: "shopgenius-ai",
    title: "SHOPGENIUS AI",
    tagline: "AI-Enhanced E-Commerce Platform",
    description: "AI-integrated e-commerce web application built with TypeScript (hosted under the binhvo20055-cloud GitHub account) and deployed on Netlify.",
    category: "AI",
    tech: ["TypeScript", "AI", "E-Commerce", "Netlify"],
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop",
    link: "https://shopgenius-ai.netlify.app",
    repo: "https://github.com/binhvo20055-cloud/AI_Shop_e-commerce",
    demo: "https://shopgenius-ai.netlify.app",
    color: "bauhaus-blue",
    status: "DEPLOYED",
    featured: false,
    challenge: "Combining modern e-commerce flows with AI-assisted discovery and shopping experience in a responsive web app.",
    solution: "Developed an AI-focused online retail platform in TypeScript and deployed to production via Netlify.",
    highlights: [
      "AI-powered e-commerce experience",
      "Hosted on GitHub (@binhvo20055-cloud) & live on Netlify"
    ]
  },
  {
    id: "flutter-task-planner",
    title: "FLUTTER TASK PLANNER APP",
    tagline: "Cross-platform mobile calendar & task app",
    description: "Android & iOS calendar and task-management mobile app built from Business Analysis specifications using Flutter, Dart, and a TypeScript REST API backend deployed on Vercel.",
    category: "Mobile",
    tech: ["Flutter", "Dart", "TypeScript", "REST API", "Vercel"],
    image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5/Task-Planner-Mobile-App",
    repo: "https://github.com/DYBInh2k5/Task-Planner-Mobile-App",
    apiUrl: "https://task-planner-backend-iota.vercel.app",
    color: "bauhaus-red",
    status: "DEPLOYED",
    featured: false,
    challenge: "Translating BA requirements into a responsive cross-platform mobile calendar and task manager for Android and iOS.",
    solution: "Engineered Flutter/Dart mobile UI and state flows connected to a TypeScript REST API backend deployed on Vercel.",
    highlights: [
      "Built from structured BA requirements & functional specs",
      "Runs on real Android & iOS environments",
      "Dedicated TypeScript REST API backend deployed on Vercel"
    ]
  },
  {
    id: "music-player-pro-v2",
    title: "MUSIC PLAYER PRO V2",
    tagline: "Modern TypeScript web music player",
    description: "Interactive web-based music player featuring a clean modern interface built with TypeScript and deployed on Vercel.",
    category: "Web",
    tech: ["TypeScript", "Vercel"],
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop",
    link: "https://music-player-pro-v2.vercel.app",
    repo: "https://github.com/DYBInh2k5/Music-Player-Pro",
    demo: "https://music-player-pro-v2.vercel.app",
    color: "bauhaus-yellow",
    status: "DEPLOYED",
    featured: false,
    challenge: "Delivering a responsive, clean playback interface in the browser.",
    solution: "Built a TypeScript web music player deployed to production on Vercel.",
    highlights: [
      "Modern, responsive audio player UI",
      "Live production deployment on Vercel"
    ]
  },
  {
    id: "vo-duy-binh-fashion",
    title: "VO DUY BINH FASHION",
    tagline: "Full-flow clothing e-commerce storefront",
    description: "Apparel e-commerce web application built with React and JavaScript implementing the complete online shopping flow, deployed on Vercel.",
    category: "Web",
    tech: ["JavaScript", "React", "Vercel"],
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=800&auto=format&fit=crop",
    link: "https://vo-duy-binh-fashion.vercel.app",
    repo: "https://github.com/DYBInh2k5/VO-DUY-BINH-FASHION",
    demo: "https://vo-duy-binh-fashion.vercel.app",
    color: "bauhaus-red",
    status: "DEPLOYED",
    featured: false,
    challenge: "Designing and shipping an end-to-end clothing storefront experience on the web.",
    solution: "Built a React/JavaScript e-commerce flow with responsive catalog and checkout interfaces hosted on Vercel.",
    highlights: [
      "Complete e-commerce shopping flow",
      "Production deployment ready on Vercel"
    ]
  },
  {
    id: "coffee-ecommerce",
    title: "COFFEE E-COMMERCE WEB APP",
    tagline: "Specialty coffee e-commerce storefront",
    description: "Specialty coffee online store built with TypeScript and React/Next.js, deployed on Vercel.",
    category: "Web",
    tech: ["TypeScript", "React", "Next.js", "Vercel"],
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop",
    link: "https://coffewebapp.vercel.app",
    repo: "https://github.com/DYBInh2k5/Coffee_E_Commerce_Web_App",
    demo: "https://coffewebapp.vercel.app",
    color: "bauhaus-blue",
    status: "DEPLOYED",
    featured: false,
    challenge: "Creating a crisp, fast digital storefront for specialty coffee products.",
    solution: "Built with TypeScript and React/Next.js and deployed live via Vercel.",
    highlights: [
      "Specialty coffee online shopping UI",
      "Deployed live on Vercel"
    ]
  },
  {
    id: "tin-trong-ngay",
    title: "TIN TRONG NGÀY (RSS)",
    tagline: "Automated Vietnamese news RSS aggregator",
    description: "Automated news dashboard aggregating RSS feeds from VnExpress, Tuổi Trẻ, Thanh Niên, Dân Trí, and Người Lao Động.",
    category: "Web",
    tech: ["JavaScript", "RSS", "Vercel"],
    image: "https://images.unsplash.com/photo-1535016120720-40c646be5580?q=80&w=800&auto=format&fit=crop",
    link: "https://tin-trong-ngay.vercel.app",
    repo: "https://github.com/DYBInh2k5/tin-trong-ngay",
    demo: "https://tin-trong-ngay.vercel.app",
    color: "bauhaus-yellow",
    status: "DEPLOYED",
    featured: false,
    challenge: "Consolidating daily Vietnamese journalism from multiple publications into one readable feed.",
    solution: "Implemented an RSS aggregation dashboard pulling feeds from five major Vietnamese news outlets.",
    highlights: [
      "Aggregates VnExpress, Tuổi Trẻ, Thanh Niên, Dân Trí, and Người Lao Động",
      "Live deployment on Vercel"
    ]
  },
  {
    id: "ai-bookmark-hub",
    title: "AI BOOKMARK HUB",
    tagline: "AI-assisted smart bookmark manager",
    description: "TypeScript web application for organizing and managing bookmarks with AI assistance, deployed on Vercel.",
    category: "AI",
    tech: ["TypeScript", "AI", "Vercel"],
    image: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop",
    link: "https://ai-bookmark-hub-nine.vercel.app",
    demo: "https://ai-bookmark-hub-nine.vercel.app",
    color: "bauhaus-blue",
    status: "DEPLOYED",
    featured: false,
    challenge: "Keeping saved resources searchable and organized across daily research.",
    solution: "Built a TypeScript bookmarking tool enhanced with AI-powered organization and deployed on Vercel.",
    highlights: [
      "Smart bookmark curation with AI",
      "Production deployment on Vercel"
    ]
  },
  {
    id: "ai-agile-workspace",
    title: "AI AGILE WORKSPACE",
    tagline: "AI + Project Management workspace",
    description: "Workspace combining Agile project management workflows with AI tooling in TypeScript.",
    category: "PM/BA",
    tech: ["TypeScript", "AI", "Agile / Scrum"],
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5/ai-agile-workspace",
    repo: "https://github.com/DYBInh2k5/ai-agile-workspace",
    color: "bauhaus-red",
    status: "OPEN SOURCE",
    featured: false,
    challenge: "Streamlining Agile/Scrum coordination with practical AI assistance.",
    solution: "Designed a TypeScript workspace uniting project tracking and AI-supported workflows.",
    highlights: [
      "Combines AI tooling with Agile project management",
      "Open-source repository on GitHub"
    ]
  },
  {
    id: "duy-binh-survival-shooter",
    title: "DUY BINH SURVIVAL SHOOTER",
    tagline: "Zombie Hunter Last Stand — Python/Pygame",
    description: "2D zombie survival shooter game built with Python and Pygame.",
    category: "Game",
    tech: ["Python", "Pygame"],
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5/Duy-Binh-Survival-Shooter",
    repo: "https://github.com/DYBInh2k5/Duy-Binh-Survival-Shooter",
    color: "bauhaus-yellow",
    status: "OPEN SOURCE",
    featured: false,
    challenge: "Building an engaging real-time survival shooter loop with pure Python and Pygame.",
    solution: "Developed Zombie Hunter Last Stand featuring wave combat, sprite handling, and game loop management in Pygame.",
    highlights: [
      "Built in Python with Pygame",
      "Open-source repository on GitHub"
    ]
  }
];

export const EXPERIMENTS = [
  {
    id: "e1",
    title: "E-UREKA 28",
    description: "Scientific research project for the E-UREKA 28 competition (github.com/DYBInh2k5/Eureka_28).",
    date: "RESEARCH"
  },
  {
    id: "e2",
    title: "PROMPT FIREWALL BINARY PROJECT",
    description: "AI security project focused on prompt injection defense in Python.",
    date: "SECURITY"
  },
  {
    id: "e3",
    title: "DOC-AI & DATA NOTEBOOKS",
    description: "Python document processing (doc-ai) plus Deep Learning & Data Analytics Jupyter notebooks.",
    date: "LAB"
  },
  {
    id: "e4",
    title: "BA & PM KNOWLEDGE GUIDES",
    description: "Open-source repositories: software-project-lifecycle (12 phases, 11 roles, 7 templates), BA_Guide & PM_Project-Management_GUIDE.",
    date: "DOCS"
  }
];

export interface ExperienceProject {
  id: string;
  name: string;
  role: string;
  period: string;
  status: "COMPLETED" | "IN PROGRESS" | "ARCHIVED" | "DEPLOYED";
  summary: string;
  deliverables: string[];
  techOrTools: string[];
  metrics: string;
  link?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  employmentType: string;
  description: string;
  color: "bauhaus-red" | "bauhaus-blue" | "bauhaus-yellow";
  tags: string[];
  highlights: string[];
  projects: ExperienceProject[];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "reputyze-asia",
    company: "Reputyze Asia",
    role: "IT PROJECT MANAGER / BUSINESS ANALYST / PO",
    period: "17 AUG 2026 — 25 DEC 2026",
    location: "Ho Chi Minh City",
    employmentType: "PM / BA / PO",
    description: "Managed delivery and requirements across CRM, HRM, ERP, POS screen, and customer-management SaaS app systems for client Menas Group.",
    color: "bauhaus-yellow",
    tags: ["AGILE / SCRUM", "PRODUCT DISCOVERY", "BRD / PRD / SRS", "UAT / GO-LIVE"],
    highlights: [
      "Interviewed and surveyed users (Product Discovery); authored BRD/PRD/SRS and User Stories with Acceptance Criteria.",
      "Prioritized features using MoSCoW/RICE; created project plans covering scope, milestones, and resource allocation.",
      "Led cross-functional teams (Dev, Tester, BA) in Agile/Scrum; tracked progress daily and escalated blockers with recommendations.",
      "Coordinated UAT, user training, go-live, and hypercare; reported status to leadership and C-level clients.",
      "Applied AI tools (ChatGPT, Copilot, n8n) to automate reporting workflows."
    ],
    projects: [
      {
        id: "reputyze-menas-group",
        name: "Menas Group Enterprise Systems (CRM, HRM, ERP, POS & SaaS App)",
        role: "IT Project Manager / Business Analyst / PO",
        period: "17 AUG 2026 — 25 DEC 2026",
        status: "COMPLETED",
        summary: "End-to-end delivery coordination, business analysis, and product ownership across CRM, HRM, ERP, POS screen, and customer-management SaaS app initiatives for Menas Group.",
        deliverables: [
          "BRD, PRD, SRS, and User Stories with Acceptance Criteria",
          "Feature prioritization matrix (MoSCoW / RICE) & project plans",
          "UAT coordination, user training, go-live, and hypercare support",
          "Automated status reporting workflows via ChatGPT, Copilot & n8n"
        ],
        techOrTools: ["Agile / Scrum", "Jira", "Notion", "ChatGPT", "Copilot", "n8n"],
        metrics: "Delivered across CRM, HRM, ERP, POS & customer SaaS app scope for Menas Group (exact team/go-live counts pending confirmation)."
      }
    ]
  },
  {
    id: "viewfindermedia",
    company: "ViewfinderMedia",
    role: "AI AUTOMATION & VIDEO PRODUCTION SUPPORT",
    period: "09 JUL 2025 — 19 SEP 2025",
    location: "Ho Chi Minh City",
    employmentType: "Internship / Support",
    description: "Supported video production (pre/production/post) while researching and deploying AI automation pipelines into media workflows.",
    color: "bauhaus-red",
    tags: ["N8N", "AI AUTOMATION", "VIDEO PRODUCTION", "CURSOR / COPILOT"],
    highlights: [
      "Supported pre-production, production, and post-production video workflows.",
      "Deployed AI tools into workflows: n8n automation, AI video editing, AI content generation, auto subtitles, and speech-to-text.",
      "Built n8n pipelines for content distribution, metadata processing, asset management, and performance reporting.",
      "Evaluated and proposed AI solutions, trained the team on new tools, and used Cursor & Copilot to automate repetitive tasks."
    ],
    projects: [
      {
        id: "viewfinder-n8n",
        name: "AI Automation & n8n Media Pipelines",
        role: "AI Automation & Production Support",
        period: "09 JUL 2025 — 19 SEP 2025",
        status: "COMPLETED",
        summary: "Integrated n8n workflow automation and generative AI tooling across content distribution, metadata handling, asset management, and video post-production.",
        deliverables: [
          "n8n pipelines for distribution, metadata processing, asset management & performance reporting",
          "AI video editing, speech-to-text, auto subtitle & content generation workflows",
          "Team onboarding & tool adoption training"
        ],
        techOrTools: ["n8n", "Cursor", "GitHub Copilot", "ChatGPT", "AI Video Editing", "Speech-to-Text"],
        metrics: "Deployed automation pipelines and trained production team on AI workflows."
      }
    ]
  },
  {
    id: "fbnc",
    company: "FBNC",
    role: "DATA ANALYST INTERN",
    period: "31 MAR 2025 — 01 MAY 2025",
    location: "Ho Chi Minh City",
    employmentType: "Internship",
    description: "Analyzed customer shopping behavior, cleaned multi-source datasets using advanced Excel and SQL, built dashboards, and proposed data-backed business improvements.",
    color: "bauhaus-blue",
    tags: ["SQL", "EXCEL", "DASHBOARD", "CUSTOMER ANALYTICS"],
    highlights: [
      "Analyzed customer shopping behavior to identify patterns, trends, and funnel bottlenecks.",
      "Cleaned and consolidated multi-source data using advanced Excel (Pivot, VLOOKUP, SUMIFS) and SQL.",
      "Built visualization dashboards and presented actionable insights to the business team.",
      "Proposed data-backed solutions to improve shopping experience, optimize conversion, and increase retention."
    ],
    projects: [
      {
        id: "fbnc-customer-analytics",
        name: "Customer Shopping Behavior Analysis & Dashboards",
        role: "Data Analyst Intern",
        period: "31 MAR 2025 — 01 MAY 2025",
        status: "COMPLETED",
        summary: "Consolidated shopping behavior data across sources to pinpoint customer journey bottlenecks and deliver actionable recommendations.",
        deliverables: [
          "Cleaned & consolidated datasets (Excel Pivot, VLOOKUP, SUMIFS & SQL)",
          "Visual dashboards & funnel bottleneck findings",
          "Data-driven conversion & retention recommendations for business stakeholders"
        ],
        techOrTools: ["Excel (Pivot, VLOOKUP, SUMIFS)", "SQL", "Dashboards"],
        metrics: "Delivered actionable insights and dashboards for the FBNC business team."
      }
    ]
  },
  {
    id: "inkdev-vietnam",
    company: "Inkdev Việt Nam",
    role: "MOBILE APP DEVELOPER INTERN (FLUTTER)",
    period: "02 JAN 2025 — 04 FEB 2025",
    location: "Ho Chi Minh City",
    employmentType: "Internship",
    description: "Developed a Flutter calendar and task-management mobile app, implementing UI screens, state management, event features, and REST API integration.",
    color: "bauhaus-yellow",
    tags: ["FLUTTER", "DART", "REST API", "MOBILE UI/UX"],
    highlights: [
      "Implemented UI screens, state management, and business logic from design specifications.",
      "Built calendar features: displaying, creating, editing, and deleting events, reminders, and data sync.",
      "Collaborated with design and backend teams for consistent UI/UX and accurate REST API integration."
    ],
    projects: [
      {
        id: "inkdev-calendar-app",
        name: "Flutter Calendar & Task-Management Mobile App",
        role: "Mobile App Developer Intern",
        period: "02 JAN 2025 — 04 FEB 2025",
        status: "COMPLETED",
        summary: "Participated in building a cross-platform calendar and task-management mobile application using Flutter and Dart.",
        deliverables: [
          "Responsive Flutter UI screens & state management logic",
          "Event CRUD, reminders, and data synchronization features",
          "Backend REST API integration aligned with specifications"
        ],
        techOrTools: ["Flutter", "Dart", "REST API", "Figma", "Git"],
        metrics: "Implemented core calendar/task modules across design and backend teams."
      }
    ]
  },
  {
    id: "microsoft-for-startups",
    company: "Microsoft for Startups Program",
    role: "FRONT-END DEVELOPER INTERN",
    period: "24 MAR 2024 — 31 AUG 2024",
    location: "Ho Chi Minh City",
    employmentType: "Internship",
    description: "Built responsive front-end web interfaces for startup website projects within the Microsoft ecosystem (Azure, Microsoft 365, GitHub) using Agile practices.",
    color: "bauhaus-blue",
    tags: ["REACT", "JAVASCRIPT", "AZURE", "MICROSOFT 365"],
    highlights: [
      "Developed responsive web interfaces and optimized performance and UX for website projects.",
      "Gained hands-on exposure to the Microsoft ecosystem: Azure, Microsoft 365, GitHub, and engineering best practices.",
      "Collaborated in an Agile startup environment aligned with Microsoft standards."
    ],
    projects: [
      {
        id: "ms-startups-web",
        name: "Responsive Startup Web Interfaces",
        role: "Front-end Developer Intern",
        period: "24 MAR 2024 — 31 AUG 2024",
        status: "COMPLETED",
        summary: "Built and optimized responsive front-end interfaces while adopting Microsoft engineering practices across Azure, M365, and GitHub.",
        deliverables: [
          "Responsive HTML/CSS/JavaScript/React website interfaces",
          "UX and front-end performance improvements",
          "Agile collaboration within Microsoft ecosystem tooling"
        ],
        techOrTools: ["HTML", "CSS", "JavaScript", "React", "Azure", "Microsoft 365", "GitHub"],
        metrics: "5-month internship in the Microsoft for Startups program."
      }
    ]
  },
  {
    id: "it-helpdesk-school",
    company: "IT Outsourcing Company (International School, HCMC)",
    role: "IT HELPDESK (OUTSOURCED)",
    period: "12 OCT 2023 — 31 DEC 2023",
    location: "Ho Chi Minh City",
    employmentType: "Outsourced Specialist",
    description: "Provided on-site IT Helpdesk support at an international school in HCMC covering hardware, software, printers, LAN/WAN/WiFi networks, user accounts, and SLA ticketing.",
    color: "bauhaus-red",
    tags: ["IT HELPDESK", "LAN/WAN/WIFI", "M365", "SLA TICKETING"],
    highlights: [
      "Installed, configured, and maintained computers, printers, and office equipment across the school.",
      "Resolved hardware, software, and educational management system issues for teachers and staff.",
      "Supported LAN/WAN/WiFi networking, user accounts, and email administration.",
      "Triaged tickets and resolved incidents within SLA; maintained incident logs and periodic reports."
    ],
    projects: [
      {
        id: "helpdesk-school-ops",
        name: "On-site School IT Helpdesk & Network Support",
        role: "IT Helpdesk (Outsourced)",
        period: "12 OCT 2023 — 31 DEC 2023",
        status: "COMPLETED",
        summary: "Day-to-day technical support and incident resolution for an international school campus in Ho Chi Minh City.",
        deliverables: [
          "Computer, printer & office device setup and maintenance",
          "User account, email & education software support",
          "LAN/WAN/WiFi troubleshooting, SLA ticketing & incident logs"
        ],
        techOrTools: ["Windows", "Microsoft 365", "LAN/WAN/WiFi", "Helpdesk Ticketing"],
        metrics: "Maintained school IT reliability and resolved staff tickets within SLA."
      }
    ]
  }
];

export const SKILLS = {
  pm_ba: [
    "Agile / Scrum",
    "Product Discovery",
    "BRD / PRD / SRS",
    "User Story & Acceptance Criteria",
    "MoSCoW / RICE",
    "As-Is / To-Be Process Mapping",
    "UAT / Go-live / Hypercare",
    "Stakeholder Management",
    "Jira",
    "Notion",
    "Confluence",
    "Trello",
    "MS Project",
    "Draw.io / Visio",
    "ClickUp"
  ],
  tech: [
    "React",
    "Next.js 14",
    "TypeScript",
    "JavaScript",
    "HTML / CSS",
    "Tailwind CSS",
    "Vite",
    "Node.js",
    "Express.js",
    "Clean Architecture",
    "REST API",
    "Neon PostgreSQL",
    "Supabase",
    "Firebase",
    "SQL",
    "SQLite",
    "MySQL",
    "PHP / WordPress / WooCommerce",
    "Flutter",
    "Dart",
    "Android SDK"
  ],
  ai: [
    "n8n Workflow Automation",
    "Cursor",
    "GitHub Copilot",
    "ChatGPT / OpenAI",
    "RAG (OpenAI + Pinecone + Supabase)",
    "Python",
    "Deep Learning (Jupyter)",
    "LLM Inference Optimization",
    "Computer Vision",
    "Knowledge Graph",
    "Prompt Engineering"
  ],
  qa_data: [
    "Test Plan / Test Case",
    "UAT Coordination",
    "Playwright",
    "Postman CLI",
    "Excel (Pivot, VLOOKUP, SUMIFS)",
    "Dashboards",
    "SQL",
    "Jupyter Notebooks",
    "MOS (Microsoft Office Specialist)"
  ],
  creative: [
    "Figma",
    "Video Production Support (Pre/Prod/Post)",
    "AI Video Editing",
    "Speech-to-Text & Auto Subtitles",
    "AI Content Generation",
    "Content Creation (YouTube / TikTok)"
  ],
  tools: [
    "Git / GitHub / GitHub Actions",
    "Vercel",
    "Netlify",
    "GitHub Pages",
    "Azure",
    "Docker Desktop",
    "Google Cloud (gcloud)",
    "LAN / WAN / WiFi",
    "IT Helpdesk (SLA)"
  ],
  ecosystem: [
    "Microsoft (M365, Azure)",
    "Google Workspace",
    "Apple / iOS"
  ]
};

export const PERSONAL_INFO = {
  fullName: "Võ Duy Bình",
  nickname: "coDY",
  birthday: "July 02, 2005",
  location: "KDC Ven Sông, Quận 7, TP. Hồ Chí Minh",
  education: "Software Engineering, Hoa Sen University (10/2023 – 12/2026)",
  educationPeriod: "10/2023 – 12/2026",
  expectedGraduation: "03/2027",
  gpa: "3.2 / 4.0",
  certifications: ["MOS (Microsoft Office Specialist)"],
  languages: ["Vietnamese (Native)", "English (IELTS 6.0)"],
  techEcosystem: ["Microsoft (M365, Azure)", "Google Workspace", "Apple / iOS"],
  email: "binhvo20055@gmail.com",
  phone: "0981 316 779",
  zalo: "0981316779",
  profileImage: "/profile_cody.jpg",
  socials: {
    portfolio: "https://www.voduybinh272005.me/",
    cvHub: "https://dybinh2k5.github.io/CV-IT-/",
    github: "https://github.com/DYBInh2k5",
    githubWork: "https://github.com/binhvo20055-cloud",
    gitlab: "https://gitlab.com/DYBInh2k5",
    linkedin: "https://www.linkedin.com/in/b%C3%ACnh-v%C3%B5-duy-5a9891308/",
    facebook: "https://www.facebook.com/binhdzkosai18cm",
    instagram: "https://www.instagram.com/codydyllian/",
    threads: "https://www.threads.com/@codydyllian",
    beacons: "https://beacons.ai/codybih",
    tiktok_food: "https://www.tiktok.com/@ssbiiiiiiiii",
    tiktok_tech: "https://www.tiktok.com/@dynamic2705",
    tiktok_fashion: "https://www.tiktok.com/@whyssb0",
    youtube: "https://www.youtube.com/@duybinh4741"
  }
};

export interface BlogPostItem {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  category: string;
  tags: string[];
  image: string;
  author: string;
  readTime: string;
  color: "bauhaus-red" | "bauhaus-blue" | "bauhaus-yellow";
  published?: boolean;
}

export const DEFAULT_BLOG_POSTS: BlogPostItem[] = [
  {
    id: "neural-infrastructure-bauhaus",
    title: "BAUHAUS IN NEURAL INFRASTRUCTURE: FORM FOLLOWS FUNCTION IN AI SYSTEMS",
    excerpt: "How the 1919 Bauhaus school principles of functional rigor, geometric purity, and minimalism inform modern multi-agent systems and real-time inference pipelines.",
    category: "AI Architecture",
    date: "2026-08-20",
    tags: ["Bauhaus", "AI Architecture", "Systems", "Design"],
    image: "https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=1200&auto=format&fit=crop",
    author: "Võ Duy Bình (coDY)",
    readTime: "5 min read",
    color: "bauhaus-blue",
    published: true,
    content: `# Bauhaus in Neural Infrastructure: Form Follows Function in AI Systems

In 1919, Walter Gropius founded the Staatliches Bauhaus in Weimar with a manifesto declaring that design must strip away ornamental excess in favor of structural truth. More than a century later, modern software architecture—particularly distributed neural computing and multi-agent AI ecosystems—faces an analogous crisis of decoration.

We are suffocating in convoluted agent graphs, redundant orchestration layers, and unmaintainable prompt wrappers. The antidote is brutalist discipline.

---

## 1. The Principle of Reduction

Every component in a software system must exist because its absence would collapse the pipeline:

- **Zero-Pill Discipline**: Stop wrapping fundamental data queries in ten layers of abstraction.
- **Direct Input/Output Channels**: Route prompt transformations directly through typed schemas with compile-time guarantees.
- **Visual & Structural Honesty**: Expose state changes visibly instead of masking latency with deceptive animations.

\`\`\`ts
// Bauhaus Functional Agent Interface
export interface ProtocolNode<TInput, TOutput> {
  readonly id: string;
  readonly protocolVersion: string;
  execute(input: TInput): Promise<TOutput>;
  validate(data: unknown): data is TOutput;
}
\`\`\`

---

## 2. Rigid Grid as Cognitive Anchor

When designing operational consoles for complex AI models (such as LLM evaluation suites or multi-modal diffusion pipelines), the user's cognitive load must be dedicated to analyzing model drift and latency, not deciphering fluid layout shifts.

By locking the interface to rigid geometric cells (bordered in sharp black with primary accents of red, blue, and yellow), the engineer instinctively knows where the control plane ends and telemetry begins.

---

## 3. Forward Protocol

As we push deeper into autonomous agent swarms and edge-computing models, remember Gropius's foundational tenet:

> *"The mind is like an umbrella - it functions best when open to structural simplicity."*

Initialize the system. Maintain the structure. Keep the grid unbreakable.`
  },
  {
    id: "reputyze-pm-agile-ai",
    title: "AGILE AI PROJECT MANAGEMENT AT REPUTYZE ASIA: ORCHESTRATING TECH & CREATIVE",
    excerpt: "Reflections from stepping into the IT PM / BA / PO role at Reputyze Asia (17 Aug – 25 Dec 2026) supporting Menas Group's CRM, HRM, ERP, POS & SaaS app systems.",
    category: "Project Management",
    date: "2026-12-25",
    tags: ["Project Management", "Reputyze Asia", "Menas Group", "Agile"],
    image: "https://images.unsplash.com/photo-1574169208507-84376144848b?q=80&w=1200&auto=format&fit=crop",
    author: "Võ Duy Bình (coDY)",
    readTime: "6 min read",
    color: "bauhaus-yellow",
    published: true,
    content: `# Agile AI Project Management at Reputyze Asia: Orchestrating Tech & Creative

From August 17, 2026 to December 25, 2026, I worked as an IT Project Manager / Business Analyst / PO at Reputyze Asia, supporting CRM, HRM, ERP, POS screen, and customer-management SaaS app systems for Menas Group.

Here are the key practices and workflows applied during this engagement.

---

## 1. Product Discovery & Structured Documentation

Before engineering begins, clear scope alignment removes downstream friction:

- **Product Discovery**: User interviews and surveys to validate real workflows.
- **Specification Stack**: Authored BRD, PRD, SRS, and User Stories with explicit Acceptance Criteria.
- **Prioritization**: Ranked feature backlogs using MoSCoW and RICE frameworks.

---

## 2. Agile Execution & Reporting Automation

Coordinating Dev, Tester, and BA teams under Agile/Scrum demands consistent visibility:

- **Daily Tracking & Blocker Escalation**: Surface delivery blockers early alongside actionable recommendations.
- **AI-Assisted Reporting**: Automated status reporting workflows using ChatGPT, Copilot, and n8n to streamline updates for leadership and C-level clients.

---

## 3. UAT, Go-live & Hypercare

Shipping is only complete once users adopt the system smoothly. Coordinating UAT, user training, go-live, and hypercare bridges technical delivery with real operational needs.`
  },
  {
    id: "diffusion-models-video-pipeline",
    title: "AUTOMATING END-TO-END VIDEO SYNTHESIS: DIFFUSION MODELS & TIMELINE AUTOMATION",
    excerpt: "A breakdown of building automated cinema-grade video generation pipelines combining Stable Diffusion, FFmpeg programmatic stitching, and prompt engineering.",
    category: "Media Automation",
    date: "2026-07-28",
    tags: ["GenAI", "Video Automation", "Diffusion", "Media"],
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1200&auto=format&fit=crop",
    author: "Võ Duy Bình (coDY)",
    readTime: "7 min read",
    color: "bauhaus-red",
    published: true,
    content: `# Automating End-to-End Video Synthesis: Diffusion Models & Timeline Automation

During my work with media studios and automated content channels, producing dozens of high-retention short videos daily by hand quickly proved impossible. Scaling required a programmatic pipeline from script to final rendered MP4.

This article outlines the architecture of our automated video generation studio.

---

## Architecture Blueprint

The pipeline executes in four consecutive stages:

1. **Script & Beat Generation**: GPT-4 formats text into timestamped storyboard chunks with explicit visual scene prompts and voiceover pacing.
2. **Frame Synthesis**: High-throughput inference workers generate 9:16 keyframes using SDXL with ControlNet to maintain character consistency.
3. **Voice & Subtitle Synthesis**: Text-to-speech engine generates synchronized audio and generates word-level SRT timestamps.
4. **FFmpeg Assembly**: A Node.js worker pulls frames, applies pan/zoom transitions (Ken Burns effect), overlays dynamic styled captions, and muxes background audio.

\`\`\`bash
# FFmpeg headless pan & audio muxing snippet
ffmpeg -loop 1 -i scene_%03d.png -i voiceover.wav \\
  -vf "zoompan=z='min(zoom+0.0015,1.2)':d=125:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)',format=yuv420p" \\
  -c:v libx264 -t 5 -pix_fmt yuv420p -shortest render_segment.mp4
\`\`\`

---

## Key Technical Hurdles

- **Character Drift**: Solved by embedding reference character face vectors and LoRA weights into the pipeline.
- **Audio Clashing**: Normalizing speech levels to -14 LUFS with dynamic ducking on the musical bed.

The result is a zero-touch pipeline that cuts production cost by 90% while preserving high visual impact.`
  },
  {
    id: "zero-trust-firebase-workspace-integration",
    title: "FULL-STACK WORKSPACE PROTOCOLS: CONNECTING GOOGLE SHEETS & GMAIL API TO CLOUD INFRASTRUCTURE",
    excerpt: "Architecting zero-trust client-side OAuth 2.0 with Firebase Firestore rules to seamlessly manage enterprise spreadsheets and automated email dispatch.",
    category: "Cloud & APIs",
    date: "2026-07-10",
    tags: ["Firebase", "Google Workspace", "OAuth", "Cloud"],
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop",
    author: "Võ Duy Bình (coDY)",
    readTime: "4 min read",
    color: "bauhaus-blue",
    published: true,
    content: `# Full-Stack Workspace Protocols: Connecting Google Sheets & Gmail API to Cloud Infrastructure

Building modern web applications that integrate directly with enterprise productivity ecosystems requires clean separation of concerns:

- Secure token acquisition without leaking client secrets.
- Firestore security rules strictly validating incoming schema shapes.
- Direct Google REST API interactions directly in the user context.

---

## Client-Side OAuth Token Dispatch

By leveraging Google Identity Services (GIS) with token client authorization, the user grants scoped permissions without requiring roundtrips through high-risk third-party auth proxies.

\`\`\`ts
// Token client setup for Google Sheets & Gmail APIs
const client = window.google.accounts.oauth2.initTokenClient({
  client_id: CLIENT_ID,
  scope: [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/gmail.send'
  ].join(' '),
  callback: (response) => {
    if (response.access_token) {
      sessionStorage.setItem('workspace_token', response.access_token);
    }
  }
});
\`\`\`

---

## Hardening Firestore Rules

Coupled with granular Firestore security rules, only verified admins and authenticated owners can mutate production blueprints, ensuring zero unauthorized writes while maintaining full public transparency for portfolios and technical research logs.`
  }
];
