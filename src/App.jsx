import React, { useState, useEffect, useRef } from 'react'
import MarkovLatticeCanvas from './components/MarkovLatticeCanvas'
import Hero3DCanvas from './components/Hero3DCanvas'
import {
  PrivAgentShieldSim,
  UrbanPulseSim,
  WorldMonitorSim,
  DvrNvrSim,
  BlinkitAnalyticsSim
} from './components/ProjectSimulations'

export default function App() {
  const [preloaderProgress, setPreloaderProgress] = useState(0)
  const [isPreloaderDone, setIsPreloaderDone] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeSkillCategory, setActiveSkillCategory] = useState('all')
  const [certViewMode, setCertViewMode] = useState('grid')
  const [activeCertIdx, setActiveCertIdx] = useState(0)
  const [selectedCertModal, setSelectedCertModal] = useState(null)
  const [sandboxProject, setSandboxProject] = useState(null)
  const [sandboxDevice, setSandboxDevice] = useState('desktop')
  const [sandboxKey, setSandboxKey] = useState(0)
  const [isSandboxLoading, setIsSandboxLoading] = useState(true)
  const [toastMessage, setToastMessage] = useState('')
  const [isAudioMuted, setIsAudioMuted] = useState(false)

  const handleOpenCertModal = (certItem) => setSelectedCertModal(certItem)
  const handleCloseCertModal = () => setSelectedCertModal(null)

  const handleOpenSandbox = (project) => {
    setSandboxProject(project)
    setSandboxDevice('desktop')
    setSandboxKey((prev) => prev + 1)
    setIsSandboxLoading(true)
  }
  const handleCloseSandbox = () => setSandboxProject(null)
  const handleDeviceChange = (device) => setSandboxDevice(device)
  const handleReloadSandbox = () => {
    setIsSandboxLoading(true)
    setSandboxKey((prev) => prev + 1)
  }

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  // Preloader Logic
  useEffect(() => {
    let currentProgress = 0
    let timer
    const animateCounter = () => {
      const increment = Math.random() * 9 + 4
      currentProgress = Math.min(currentProgress + increment, 100)
      setPreloaderProgress(Math.floor(currentProgress))
      if (currentProgress < 100) {
        timer = setTimeout(animateCounter, 40 + Math.random() * 50)
      } else {
        setPreloaderProgress(100)
        setTimeout(() => {
          setIsPreloaderDone(true)
          document.body.classList.add('is-loaded')
        }, 250)
      }
    }
    const initialDelay = setTimeout(animateCounter, 300)
    return () => {
      clearTimeout(initialDelay)
      clearTimeout(timer)
    }
  }, [])

  // Lock scroll when search, sandbox, or cert modal is open
  useEffect(() => {
    if (isSearchOpen || sandboxProject || selectedCertModal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }, [isSearchOpen, sandboxProject, selectedCertModal])

  // Global Ctrl+K / Cmd+K and Esc listener
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false)
        setSandboxProject(null)
        setSelectedCertModal(null)
      }
    }
    window.addEventListener('keydown', handleGlobalKey)
    return () => window.removeEventListener('keydown', handleGlobalKey)
  }, [])

  // Scrollspy & Back to Top listener
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 450)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })

    const sections = [
      { id: 'hero-section', name: 'hero' },
      { id: 'education', name: 'education' },
      { id: 'skills', name: 'skills' },
      { id: 'projects', name: 'projects' },
      { id: 'certificates', name: 'certificates' }
    ]

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sections.find((s) => s.id === entry.target.id)
            if (match) setActiveSection(match.name)
          }
        })
      },
      { root: null, rootMargin: '-20% 0px -50% 0px', threshold: 0.1 }
    )

    sections.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      observer.disconnect()
    }
  }, [])

  // Search items definition
  const searchableItems = [
    { type: 'Section', title: 'Home / Profile', desc: 'Charan H S overview, research author & Data Science', target: 'hero-section' },
    { type: 'Section', title: 'Education Journey', desc: 'Academic path: Schooling, Intermediate, B.E. Data Science (8.41 CGPA)', target: 'education' },
    { type: 'Section', title: 'Technical Skills', desc: 'Curated vertical competency matrix across 20 technologies', target: 'skills' },
    { type: 'Section', title: 'Featured Projects', desc: 'PrivAgentShield, UrbanPulse AI, Blinkit Analytics, DVR/NVR Forensics', target: 'projects' },
    { type: 'Section', title: 'Certificates & Credentials', desc: '7 accredited credentials from Cisco, Oracle, and Infosys', target: 'certificates' },
    { type: 'Project', title: 'PrivAgentShield', desc: 'Policy-aware runtime mediation for multi-agent LLMs (Springer Nature)', target: 'projects' },
    { type: 'Project', title: 'UrbanPulse AI', desc: 'Smart city platform with 15-language Voice AI & sensor fusion', target: 'projects' },
    { type: 'Project', title: 'Blinkit Grocery Analytics', desc: 'Power BI retail performance dashboard ($1.20M analyzed)', target: 'projects' },
    { type: 'Certificate', title: 'Python Essentials 1', desc: 'Credly-verified credential in Python algorithms & data structures', target: 'certificates' },
    { type: 'Certificate', title: 'C Essentials 1', desc: 'Credly-verified credential in C memory layout & pointers', target: 'certificates' },
    { type: 'Action', title: 'Download Resume (PDF)', desc: 'Official single-page PDF resume for Charan H S', action: () => window.open('/Charan_HS_Resume.pdf', '_blank') }
  ]

  const filteredSearchItems = searchableItems.filter((item) => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return true
    return item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.type.toLowerCase().includes(q)
  })

  const handleSelectSearchItem = (item) => {
    setIsSearchOpen(false)
    setSearchQuery('')
    if (item.action) {
      item.action()
    } else if (item.target) {
      const el = document.getElementById(item.target)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  // Education Roadmap Data (Matching Reference Screenshot 14.01.02 (2))
  const educationRoadmap = [
    {
      tag: '- THE FOUNDATION',
      title: 'Schooling',
      bullets: [
        'Strong distinction in mathematics & foundational sciences',
        'Early analytical reasoning & algorithmic problem solving',
        'Active participation in science & technical exhibitions'
      ],
      icon: '🏛️',
      institution: 'Secondary Education (CBSE)'
    },
    {
      tag: '- THE SCHOLAR',
      title: 'Intermediate',
      bullets: [
        '80.8% CBSE Senior Secondary (PCMC Stream)',
        'Rigorous grounding in Calculus, Physics, Chemistry & Computing',
        'Competitive analytical foundations & coding initiation'
      ],
      icon: '🏫',
      institution: 'Sri Chaitanya Techno School'
    },
    {
      tag: '- THE ENGINEER',
      title: 'Engineering',
      bullets: [
        '8.41 CGPA (Top-tier academic ranking in Data Science)',
        'Proficient in Python, SQL, C++, Machine Learning & Data Science',
        'First Author Springer Nature publication (Paper ID: 190)',
        '7 Verified Professional Certifications (Cisco, Oracle, Infosys)'
      ],
      icon: '🎓',
      institution: 'Nagarjuna College of Engg. & Technology'
    }
  ]

  // Skills Filter Categories & Granular Cards (Matching Reference Screenshots 14.01.00 - 14.01.02)
  const skillCategoriesFilter = [
    { id: 'all', label: 'All Competencies' },
    { id: 'programming', label: 'Programming' },
    { id: 'ai', label: 'Data Science & AI' },
    { id: 'databases', label: 'Databases' },
    { id: 'tools', label: 'Development Tools' },
    { id: 'core', label: 'Core Computer Science' },
    { id: 'web', label: 'Web & APIs' }
  ]

  const skillCardsList = [
    {
      id: 'python',
      category: 'programming',
      badge: 'Programming',
      title: 'Python',
      icon: '🐍',
      desc: 'Data manipulation, ML scripting, algorithmic automation, and backend workflows.'
    },
    {
      id: 'sql',
      category: 'databases',
      badge: 'Databases',
      title: 'SQL',
      icon: '🗄️',
      desc: 'Complex relational joins, schema normalization (3NF), aggregate views, and query optimization.'
    },
    {
      id: 'ml',
      category: 'ai',
      badge: 'Data Science & AI',
      title: 'Machine Learning',
      icon: '🧠',
      desc: 'Supervised & unsupervised algorithms, classification, minimax modeling, and Scikit-learn pipelines.'
    },
    {
      id: 'datascience',
      category: 'ai',
      badge: 'Data Science & AI',
      title: 'Data Science',
      icon: '📊',
      desc: 'Exploratory Data Analysis (EDA), statistical inference, Pandas/NumPy, and predictive pipelines.'
    },
    {
      id: 'powerbi',
      category: 'ai',
      badge: 'Data Science & AI',
      title: 'Power BI & DAX',
      icon: '📈',
      desc: 'Interactive executive dashboards, star schema data modeling, KPI tracking, and DAX formulas.'
    },
    {
      id: 'genai',
      category: 'ai',
      badge: 'Data Science & AI',
      title: 'Generative AI',
      icon: '✨',
      desc: 'LLM prompting paradigms, Groq Llama 3.1 inference, and conversational agents.'
    },
    {
      id: 'agentic',
      category: 'ai',
      badge: 'Data Science & AI',
      title: 'Agentic AI & Privacy',
      icon: '🛡️',
      desc: 'Autonomous agent orchestration, information flow control (IFC), and lattice clearance models.'
    },
    {
      id: 'dsa',
      category: 'core',
      badge: 'Core CS',
      title: 'Data Structures & Algorithms',
      icon: '🌲',
      desc: 'Trees, graphs, dynamic programming, sorting complexity, and memory optimizations.'
    },
    {
      id: 'dbms',
      category: 'core',
      badge: 'Core CS',
      title: 'DBMS Architecture',
      icon: '💾',
      desc: 'ACID properties, transaction concurrency, two-phase locking, indexing, and query cost estimation.'
    },
    {
      id: 'oop',
      category: 'core',
      badge: 'Core CS',
      title: 'Object Oriented Programming (OOP)',
      icon: '🧱',
      desc: 'Encapsulation, inheritance, polymorphism, abstraction, and clean SOLID design principles.'
    },
    {
      id: 'cn',
      category: 'core',
      badge: 'Core CS',
      title: 'Computer Networks',
      icon: '🌐',
      desc: 'OSI & TCP/IP models, routing protocols, HTTP/HTTPS, DNS, and socket telemetry.'
    },
    {
      id: 'c',
      category: 'programming',
      badge: 'Programming',
      title: 'C & C++',
      icon: '⚙️',
      desc: 'Procedural systems programming, memory pointers, bitwise logic, and low-level optimization.'
    },
    {
      id: 'java',
      category: 'programming',
      badge: 'Programming',
      title: 'Java',
      icon: '☕',
      desc: 'Object-oriented design, Collections framework, modular systems architecture, and unit testing.'
    },
    {
      id: 'react',
      category: 'web',
      badge: 'Web & APIs',
      title: 'React 19',
      icon: '⚛️',
      desc: 'Component lifecycle, custom hooks, reactive state management, and virtual DOM rendering.'
    },
    {
      id: 'fastapi',
      category: 'web',
      badge: 'Web & APIs',
      title: 'FastAPI & REST',
      icon: '⚡',
      desc: 'Asynchronous microservices, OpenAPI schemas, Pydantic validation, and WebSockets.'
    },
    {
      id: 'mysql',
      category: 'databases',
      badge: 'Databases',
      title: 'MySQL',
      icon: '🐬',
      desc: 'Relational schema design, 3NF normalization, foreign key constraints, and indexing.'
    },
    {
      id: 'mongodb',
      category: 'databases',
      badge: 'Databases',
      title: 'MongoDB',
      icon: '🍃',
      desc: 'NoSQL document store, aggregation pipelines, JSON BSON schemas, and dynamic indexing.'
    },
    {
      id: 'supabase',
      category: 'databases',
      badge: 'Databases',
      title: 'Supabase',
      icon: '⚡',
      desc: 'Cloud PostgreSQL, Row Level Security (RLS), real-time listeners, and Auth management.'
    },
    {
      id: 'git',
      category: 'tools',
      badge: 'Development Tools',
      title: 'Git & GitHub',
      icon: '🐙',
      desc: 'Distributed version control, atomic commits, branching workflows, and CI/CD pipelines.'
    },
    {
      id: 'vscode',
      category: 'tools',
      badge: 'Development Tools',
      title: 'VS Code & Linux',
      icon: '💻',
      desc: 'Integrated development environment, debugger setups, extensions, and Bash scripting.'
    }
  ]

  const filteredSkills = activeSkillCategory === 'all'
    ? skillCardsList
    : skillCardsList.filter((s) => s.category === activeSkillCategory)

  // Featured Projects Data (5 Projects)
  const projectsData = [
    {
      id: 'privagentshield',
      number: '01',
      category: 'ADVANCED AI & PRIVACY RESEARCH',
      title: 'PRIVAGENTSHIELD',
      tagline: 'Policy-Aware Runtime Mediation for Multi-Agent LLMs (Springer Nature).',
      venue: 'Accepted for Springer Nature Proceedings • ICMMDU 2026 (Paper ID: 190)',
      description: 'Formulated non-compensatory minimax Leakage Risk Index (LRI*) unifying payload sensitivity, lattice clearance dominance, and absorbing Markov reachability for multi-agent LLM systems to mitigate sensitive data leakage without model retraining.',
      tech: ['Python', 'IFC / ABAC', 'Markov Reachability', 'LLM Security', 'FastAPI'],
      liveUrl: 'https://priv-agent-shield-bice.vercel.app/',
      repoUrl: 'https://orcid.org/0009-0007-0553-6192',
      repoLabel: 'Research Spec ↗',
      browserUrl: 'priv-agent-shield-bice.vercel.app',
      hasLiveSandbox: true,
      simulation: <PrivAgentShieldSim />
    },
    {
      id: 'urbanpulse',
      number: '02',
      category: 'SMART CITY & MULTILINGUAL VOICE AI',
      title: 'URBANPULSE AI',
      tagline: 'Urban Intelligence & Accessible Multilingual Pedestrian Navigation.',
      venue: 'Production Smart City Infrastructure Platform',
      description: 'An AI-powered smart city platform engineered with 13 specialized modules addressing urban heat islands, air pollution, women safety, and accessibility navigation with 15-language Voice AI.',
      tech: ['React 19', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Groq (Llama 3.1)', 'Leaflet'],
      liveUrl: 'https://urbanpulse-ai.netlify.app/',
      repoUrl: 'https://github.com/Charan359/UrbanPulse_AI',
      repoLabel: 'Codebase ↗',
      browserUrl: 'urbanpulse-ai.netlify.app',
      hasLiveSandbox: true,
      simulation: <UrbanPulseSim />
    },
    {
      id: 'worldmonitor',
      number: '03',
      category: 'CYBERSECURITY & VULNERABILITY AUDITING',
      title: 'WORLDMONITOR',
      tagline: 'Automated Vulnerability Scanner & Security Correlation Engine.',
      venue: 'Smart India Hackathon 2026 Selection Track Nominee',
      description: 'Full-stack vulnerability assessment platform comprising 7 specialized security scanning engines inspecting authentication, authorization (BOLA/IDOR), API endpoints, and database privacy controls.',
      tech: ['FastAPI', 'Python', 'React', 'Semgrep AST', 'WebSockets', 'SHA-256'],
      liveUrl: 'https://securix-world-monitor.vercel.app/',
      repoUrl: 'https://github.com/Charan359/WorldMonitor',
      repoLabel: 'Codebase ↗',
      browserUrl: 'securix-world-monitor.vercel.app',
      hasLiveSandbox: true,
      simulation: <WorldMonitorSim />
    },
    {
      id: 'dvrnvr',
      number: '04',
      category: 'DIGITAL FORENSICS & VIDEO CARVING',
      title: 'DVR/NVR FORENSIC ANALYZER',
      tagline: 'Physical Disk Imaging & Proprietary CCTV Video Stream Carving.',
      venue: 'Smart India Hackathon 2026 Problem Statement SIH26150',
      description: 'Interactive digital forensics suite simulating physical drive acquisition, software write-blocking, bit-by-bit imaging, and proprietary CCTV file system parsing (DHFS, WFS, RSFS).',
      tech: ['JavaScript', 'HTML5', 'CSS3', 'Forensic Structures', 'SHA-256 Hashing', 'ISO/IEC 27037'],
      liveUrl: 'https://dvr-nvr-forensic-analyzer.vercel.app/',
      repoUrl: 'https://github.com/Charan359/DVR-NVR-Forensic-Analyzer',
      repoLabel: 'Codebase ↗',
      browserUrl: 'dvr-nvr-forensic-analyzer.vercel.app',
      hasLiveSandbox: true,
      simulation: <DvrNvrSim />
    },
    {
      id: 'groceryanalytics',
      number: '05',
      category: 'BUSINESS INTELLIGENCE & OPERATIONS',
      title: 'BLINKIT GROCERY ANALYTICS',
      tagline: 'Interactive Retail Performance & Quick Commerce Logistics Intelligence.',
      venue: 'Enterprise Data Modeling Case Study',
      description: 'Developed an end-to-end interactive Power BI dashboard analyzing $1.20M (Rs. 12.01 Lakhs) in cumulative sales across 1,559 items to optimize inventory distribution, outlet tiers (Tier 1-3), and fulfillment logistics.',
      tech: ['Power BI', 'Microsoft Excel', 'Data Analytics', 'DAX Formulas', 'Data Modeling'],
      liveUrl: 'https://github.com/Charan359/Grocery-Delivery-Analytics',
      repoUrl: 'https://github.com/Charan359/Grocery-Delivery-Analytics',
      repoLabel: 'Codebase ↗',
      browserUrl: 'github.com/Charan359/Grocery-Delivery-Analytics',
      hasLiveSandbox: true,
      simulation: <BlinkitAnalyticsSim />
    }
  ]

  // Verified Certifications Data (Matching Reference Screenshot 14.00.56)
  const certificationsData = [
    {
      id: 'cisco-python-essentials-1',
      title: 'Python Essentials 1',
      issuer: 'CISCO NETWORKING ACADEMY & OPENEDG',
      category: 'Data Science & Core Programming',
      code: 'PCEP-Ready Credential',
      issueDate: 'August 15, 2025',
      badge: 'Credly Verified',
      crest: 'Cisco',
      verifyUrl: 'https://www.credly.com/badges/e17059fd-5cf0-4c32-9401-43162e969e98/public_url',
      verifyLabel: 'Verify on Credly',
      fileUrl: '/certificates/cisco-python-essentials-1.pdf',
      fileType: 'pdf',
      desc: 'Mastery of foundational Python programming, algorithmic thinking, string parsing, multidimensional collections, and modular functions.',
      learned: [
        'Python programming syntax, control flow & data structures',
        'Modular procedural architecture & custom functions',
        'Data manipulation for analytics & machine learning pipelines'
      ],
      skills: ['Python 3', 'Algorithmic Problem Solving', 'Data Structures (Lists, Dicts, Tuples)', 'Modular Architecture', 'Exception Handling']
    },
    {
      id: 'cisco-c-essentials-1',
      title: 'C Essentials 1 — Basics of Programming',
      issuer: 'CISCO NETWORKING ACADEMY & OPENEDG',
      category: 'Systems & Core Programming',
      code: 'CLA-Ready Credential',
      issueDate: 'September 04, 2025',
      badge: 'Credly Verified',
      crest: 'Cisco',
      verifyUrl: 'https://www.credly.com/badges/3a1a3532-4479-4afa-a603-88443b7614a5/public_url',
      verifyLabel: 'Verify on Credly',
      fileUrl: '/certificates/cisco-c-essentials-1.pdf',
      fileType: 'pdf',
      desc: 'Core procedural programming concepts, memory pointers, bitwise arithmetic, array allocation, and compilation mechanics.',
      learned: [
        'C programming syntax, pointers & dynamic memory management',
        'Modular procedural architecture, control flow & data structures',
        'Low-level hardware optimization & machine semantics'
      ],
      skills: ['C Language', 'Pointers & Memory Layout', 'Modular Architecture', 'Bitwise Logic', 'Low-Level Optimization']
    },
    {
      id: 'vibexathon-coordinator',
      title: 'Coordinator — Vibexathon 1.0 (State Hackathon)',
      issuer: 'DEPT. OF CSE (DATA SCIENCE), NCET & IEEE',
      category: 'Hackathon Leadership & Technical Governance',
      code: 'VBX-B29BF820',
      issueDate: 'March 17, 2026',
      badge: 'Official Recognition',
      crest: 'NCET',
      verifyUrl: 'https://vibexathon.in/verify/VBX-B29BF820',
      verifyLabel: 'Verify on Vibexathon',
      fileUrl: '/certificates/vibexathon-coordinator.png',
      fileType: 'image',
      desc: 'Recognized with official Certificate of Appreciation for leadership and end-to-end event management of a 24-hour State-Level Hackathon with 200+ participants.',
      learned: [
        'End-to-end technical event management & panel coordination',
        'Problem statement formulation across AI/ML & data domains',
        'Leadership over student technical committees and IEEE compliance'
      ],
      skills: ['Hackathon Leadership', 'Problem Statement Formulation', 'Technical Logistics', 'Panel Coordination', 'Data Science Event Mgmt']
    },
    {
      id: 'sih-2026-finalist',
      title: 'Nominated Finalist — Smart India Hackathon (SIH 2026)',
      issuer: 'MINISTRY OF EDUCATION & AICTE',
      category: 'National Hackathon Nomination',
      code: 'SIH2026-FINALIST-NCET',
      issueDate: 'National Selection 2026',
      badge: 'Dual-Track Nominee',
      crest: 'AICTE',
      verifyUrl: null,
      verifyLabel: 'Institutional Record',
      fileUrl: '/certificates/sih-2026-certificate.pdf',
      fileType: 'pdf',
      desc: 'Qualified internal selection rounds and nominated across two distinct national problem statements: Automated Web Security Scanner and Forensic Video Carving.',
      learned: [
        'Automated vulnerability auditing & SAST/DAST correlation',
        'Proprietary CCTV video stream carving & unallocated sector recovery',
        'National-level hackathon engineering under time constraints'
      ],
      skills: ['Digital Forensics', 'Web Security Auditing', 'National Hackathon Strategy', 'Applied AI Systems', 'Rapid Prototyping']
    },
    {
      id: 'oracle-ai-foundations-2025',
      title: 'OCI 2025 Certified AI Foundations',
      issuer: 'ORACLE CLOUD INFRASTRUCTURE',
      category: 'AI & Cloud Infrastructure',
      code: 'OCI-AI-2025',
      issueDate: '2025',
      badge: 'Institutional Credential',
      crest: 'Oracle',
      verifyUrl: null,
      verifyLabel: 'Verified Institutional Credential',
      fileUrl: null,
      desc: 'Validated core competence in AI architectures, ML workloads, generative models, LLMs, and OCI infrastructure services.',
      learned: [
        'Cloud-scale machine learning workflows & generative AI deployment',
        'Foundation model architectures, retrieval systems & embeddings',
        'Scalable cloud infrastructure management on Oracle Cloud'
      ],
      skills: ['Generative AI', 'OCI AI Services', 'Deep Learning Concepts', 'Model Training Pipelines', 'Cloud AI Infrastructure']
    },
    {
      id: 'novitech-data-analytics-30d',
      title: '30 Days MasterClass in Data Analytics',
      issuer: 'NOVITECH R&D',
      category: 'Data Analytics & Business Intelligence',
      code: 'Industry MasterClass',
      issueDate: '2025',
      badge: 'Industry Certified',
      crest: 'Novi',
      verifyUrl: null,
      verifyLabel: 'Verified Industry Credential',
      fileUrl: null,
      desc: 'Hands-on training in exploratory data analysis (EDA), business intelligence metrics, feature preparation, and visual analytics.',
      learned: [
        'Exploratory Data Analysis (EDA) & missingness treatment',
        'Statistical modeling with Pandas, NumPy, and Seaborn',
        'Business KPI dashboard formulation & metric interpretation'
      ],
      skills: ['Exploratory Data Analysis (EDA)', 'Statistical Analysis', 'Pandas & NumPy', 'Data Visualization', 'Business Intelligence']
    },
    {
      id: 'infosys-software-engineering-alm',
      title: 'Software Engineering & ALM / Agile & DevOps',
      issuer: 'INFOSYS SPRINGBOARD',
      category: 'Software Engineering & Agile',
      code: 'Infosys Enterprise',
      issueDate: '2025',
      badge: 'Enterprise Verified',
      crest: 'Infosys',
      verifyUrl: null,
      verifyLabel: 'Verified Enterprise Credential',
      fileUrl: null,
      desc: 'Enterprise training in software development lifecycle (SDLC), Agile Scrum methodologies, version control governance, and CI/CD workflows.',
      learned: [
        'End-to-end SDLC models & Application Lifecycle Management (ALM)',
        'Automated CI/CD release pipelines, version control & defect tracking',
        'Agile Scrum sprint cadences & pull request review standards'
      ],
      skills: ['Agile Scrum', 'Application Lifecycle Management', 'SDLC', 'Git Workflows', 'CI/CD Principles']
    }
  ]

  return (
    <>
      {/* 1. Cinematic Preloader */}
      <div className={`preloader ${isPreloaderDone ? 'is-done' : ''}`} id="preloader">
        <div className="preloader__inner">
          <div className="preloader__text">
            {['W', 'E', 'L', 'C', 'O', 'M', 'E'].map((char, i) => (
              <span key={i} className="preloader__letter" style={{ '--i': i }}>
                {char}
              </span>
            ))}
          </div>
          <div className="preloader__line"></div>
          <div className="preloader__counter">{preloaderProgress}</div>
        </div>
      </div>

      {/* 2. Film Grain Overlay */}
      <div className="grain" aria-hidden="true"></div>

      {/* 3. Floating 3-Island Pill Header (Matching Reference Screenshots 14.00.55 & 14.01.03) */}
      <header className="nav-island-bar" role="banner">
        {/* Left Island: Identity */}
        <a href="#hero-section" className="nav-island nav-island--brand" aria-label="Charan H S Home">
          <span>Charan H S.</span>
        </a>

        {/* Center Island: Navigation Tabs */}
        <nav className="nav-island nav-island--nav" aria-label="Primary navigation">
          <a
            href="#hero-section"
            className={`nav-island-link ${activeSection === 'hero' ? 'is-active' : ''}`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span>Home</span>
          </a>

          <a
            href="#education"
            className={`nav-island-link ${activeSection === 'education' ? 'is-active' : ''}`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
              <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
            </svg>
            <span>Education</span>
          </a>

          <a
            href="#skills"
            className={`nav-island-link ${activeSection === 'skills' ? 'is-active' : ''}`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polyline points="16 18 22 12 16 6"></polyline>
              <polyline points="8 6 2 12 8 18"></polyline>
            </svg>
            <span>Skills</span>
          </a>

          <a
            href="#projects"
            className={`nav-island-link ${activeSection === 'projects' ? 'is-active' : ''}`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
            </svg>
            <span>Projects</span>
          </a>

          <a
            href="#certificates"
            className={`nav-island-link ${activeSection === 'certificates' ? 'is-active' : ''}`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="8" r="7"></circle>
              <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
            </svg>
            <span>Certificates</span>
          </a>
        </nav>

        {/* Right Island: Utility Controls */}
        <div className="nav-island nav-island--tools">
          <button
            type="button"
            className="nav-tool-btn"
            onClick={() => setIsSearchOpen(true)}
            title="Quick Search (Ctrl + K)"
            aria-label="Search"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <span className="nav-tool-badge">⌘K</span>
          </button>

          <button
            type="button"
            className="nav-tool-btn"
            onClick={() => {
              setIsAudioMuted(!isAudioMuted)
              showToast(isAudioMuted ? 'Audio enabled' : 'Audio muted')
            }}
            title={isAudioMuted ? 'Unmute Audio' : 'Mute Audio'}
            aria-label="Audio Toggle"
          >
            {isAudioMuted ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="1" y1="1" x2="23" y2="23"></line>
                <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              </svg>
            )}
          </button>

          <button
            type="button"
            className="nav-tool-btn"
            onClick={() => showToast('Editorial luxury cream theme active')}
            title="Theme: Luxury Editorial Cream"
            aria-label="Theme Mode"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          </button>
        </div>
      </header>

      {/* 4. Hero Editorial Section (Matching Reference Screenshot 14.01.03 (2)) */}
      <section className="hero-editorial" id="hero-section">
        {/* Subtle Watermark Behind Name */}
        <div className="hero-editorial-watermark" aria-hidden="true">
          Charan
        </div>

        <div className="hero-editorial-container">
          <div className="hero-editorial-grid">
            {/* Left Column: Editorial Display Typography & CTAs */}
            <div className="hero-editorial-left">
              <h1 className="hero-editorial-name">Charan</h1>
              <div className="hero-editorial-sub">
                DATA SCIENCE &amp; AI ENGINEER | MACHINE LEARNING &amp; ANALYTICS
              </div>

              {/* Social Icons Row */}
              <div className="hero-editorial-socials">
                <a
                  href="https://www.linkedin.com/in/charan-hs-4bbb9232b"
                  target="_blank"
                  rel="noreferrer"
                  className="hero-editorial-social-btn"
                  title="LinkedIn: Charan H S"
                  aria-label="LinkedIn Profile"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>

                <a
                  href="https://github.com/Charan359"
                  target="_blank"
                  rel="noreferrer"
                  className="hero-editorial-social-btn"
                  title="GitHub: Charan359"
                  aria-label="GitHub Profile"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </a>

                <a
                  href="mailto:charanhs359@gmail.com"
                  className="hero-editorial-social-btn"
                  title="Direct Email"
                  aria-label="Direct Email"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                  </svg>
                </a>
              </div>

              {/* Gold Pill CTA Button: Download Profile */}
              <a
                href="/Charan_HS_Resume.pdf"
                download="Charan_HS_Resume.pdf"
                className="btn-gold-pill"
                title="Download Charan H S Official Resume (PDF)"
              >
                <span>↓ Download Profile</span>
                <span className="btn-gold-pill__badge">PDF</span>
              </a>
            </div>

            {/* Right Column: High Quality Cutout Portrait Photo */}
            <div className="hero-editorial-right">
              <div className="hero-editorial-portrait-frame">
                <img
                  src="/charan-photo.png?v=2"
                  alt="Charan H S Portrait"
                  className="hero-editorial-portrait-img"
                />
              </div>
            </div>
          </div>

          {/* Editorial Quote Narrative Block */}
          <div className="hero-editorial-quote">
            <span className="hero-editorial-quote-mark" aria-hidden="true">“</span>
            <p className="hero-editorial-quote-text">
              A passionate Computer Science &amp; Data Science undergraduate at <strong>Nagarjuna College of Engineering and Technology</strong>, Bengaluru — building intelligent systems with Python, SQL, and Machine Learning, while exploring Agentic AI, Predictive Modeling, and Privacy Defense (Springer Nature) to shape the future of technology.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Impact at a Glance Banner (Matching Reference Screenshot 14.01.03 (1)) */}
      <section className="impact-banner" aria-label="Impact and Achievements at a Glance">
        <div className="impact-banner-inner">
          <span className="impact-eyebrow">- SINCE 2024</span>
          <h2 className="impact-heading">Impact at a glance</h2>

          <div className="impact-grid">
            <div className="impact-stat-item">
              <span className="impact-stat-value">7+</span>
              <span className="impact-stat-label">Certifications</span>
            </div>

            <div className="impact-stat-item">
              <span className="impact-stat-value">5+</span>
              <span className="impact-stat-label">Live Projects</span>
            </div>

            <div className="impact-stat-item">
              <span className="impact-stat-value">1st</span>
              <span className="impact-stat-label">Springer Nature Author</span>
            </div>

            <div className="impact-stat-item">
              <span className="impact-stat-value">8.41</span>
              <span className="impact-stat-label">Academic CGPA</span>
            </div>

            <div className="impact-stat-item">
              <span className="impact-stat-value">SIH</span>
              <span className="impact-stat-label">National Finalist</span>
            </div>

            <div className="impact-stat-item">
              <span className="impact-stat-value">200+</span>
              <span className="impact-stat-label">Attendees Coordinated</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Education Journey Section (Exact Staggered Layout Matching Reference Screenshot) */}
      <section className="edu-roadmap-section" id="education">
        <div className="edu-roadmap-container">
          <div className="edu-roadmap-viewport">
            <div className="edu-roadmap-dashed-line" aria-hidden="true"></div>

            <div className="edu-roadmap-track">
              {/* Card 1: Schooling (Positioned UP) */}
              <div className="edu-roadmap-col edu-roadmap-col--up">
                <div className="edu-roadmap-card">
                  <div>
                    <span className="edu-roadmap-card-tag">- THE FOUNDATION</span>
                    <h3 className="edu-roadmap-card-title">Schooling</h3>
                    <ul className="edu-roadmap-bullets">
                      <li className="edu-roadmap-bullet-item">Good at lesson reading &amp; academics</li>
                      <li className="edu-roadmap-bullet-item">Special interest in foundational computing &amp; sciences</li>
                      <li className="edu-roadmap-bullet-item">Analytical problem solving &amp; mathematics</li>
                    </ul>
                  </div>

                  <div className="edu-roadmap-card-bottom">
                    <div className="edu-roadmap-icon-box" title="Schooling">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <line x1="3" y1="21" x2="21" y2="21"></line>
                        <line x1="6" y1="21" x2="6" y2="10"></line>
                        <line x1="10" y1="21" x2="10" y2="10"></line>
                        <line x1="14" y1="21" x2="14" y2="10"></line>
                        <line x1="18" y1="21" x2="18" y2="10"></line>
                        <polygon points="12 3 2 10 22 10 12 3"></polygon>
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="edu-roadmap-stem-down">
                  <div className="edu-roadmap-stem-line-down"></div>
                  <div className="edu-roadmap-circle-hollow"></div>
                </div>
                <div className="edu-roadmap-label-text">
                  Secondary Schooling (CBSE)
                </div>
              </div>

              {/* Card 2: Intermediate (Positioned DOWN) */}
              <div className="edu-roadmap-col edu-roadmap-col--down">
                <div className="edu-roadmap-stem-up">
                  <div className="edu-roadmap-circle-hollow"></div>
                  <div className="edu-roadmap-stem-line-up"></div>
                </div>

                <div className="edu-roadmap-card">
                  <div>
                    <span className="edu-roadmap-card-tag">- THE SCHOLAR</span>
                    <h3 className="edu-roadmap-card-title">Intermediate</h3>
                    <ul className="edu-roadmap-bullets">
                      <li className="edu-roadmap-bullet-item">Scored good marks in academics (80.8% CBSE)</li>
                      <li className="edu-roadmap-bullet-item">Achieved strong analytical grounding in PCMC stream</li>
                      <li className="edu-roadmap-bullet-item">Focused on algorithmic fundamentals &amp; coding</li>
                    </ul>
                  </div>

                  <div className="edu-roadmap-card-bottom">
                    <div className="edu-roadmap-icon-box" title="Intermediate">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="edu-roadmap-label-text">
                  Sri Chaitanya Techno School
                </div>
              </div>

              {/* Card 3: Engineering (Positioned UP) */}
              <div className="edu-roadmap-col edu-roadmap-col--up">
                <div className="edu-roadmap-card">
                  <div>
                    <span className="edu-roadmap-card-tag">- THE ENGINEER</span>
                    <h3 className="edu-roadmap-card-title">Engineering</h3>
                    <ul className="edu-roadmap-bullets">
                      <li className="edu-roadmap-bullet-item">Good CGPA in academics (8.41 CGPA)</li>
                      <li className="edu-roadmap-bullet-item">Good at Coding (Python, SQL, C, C++, Java)</li>
                      <li className="edu-roadmap-bullet-item">First Author Springer Nature publication (Paper ID: 190)</li>
                      <li className="edu-roadmap-bullet-item">More than 7 Certificates earned</li>
                    </ul>
                  </div>

                  <div className="edu-roadmap-card-bottom">
                    <div className="edu-roadmap-icon-box" title="Code">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="16 18 22 12 16 6"></polyline>
                        <polyline points="8 6 2 12 8 18"></polyline>
                      </svg>
                    </div>
                    <div className="edu-roadmap-icon-box" title="Analytics">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="20" x2="18" y2="10"></line>
                        <line x1="12" y1="20" x2="12" y2="4"></line>
                        <line x1="6" y1="20" x2="6" y2="14"></line>
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="edu-roadmap-stem-down">
                  <div className="edu-roadmap-stem-line-down"></div>
                  <div className="edu-roadmap-circle-solid"></div>
                </div>
                <div className="edu-roadmap-label-text">
                  Nagarjuna College of Engg. &amp; Tech
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Technical Skills Section (Matching Reference Screenshots 14.01.00 - 14.01.02) */}
      <section className="skills-editorial-section" id="skills">
        <div className="skills-editorial-container">
          <div className="section-editorial-header">
            <span className="section-eyebrow-gold">SYSTEMS &amp; COMPETENCIES</span>
            <h2 className="section-title-editorial">
              Technical Skills<span className="period-gold">.</span>
            </h2>
            <p className="section-desc-editorial">
              Organized across core engineering verticals. Click any skill tile to view practical applications, related projects, and key architectural concepts without artificial percentage ratings.
            </p>
            <div className="section-divider-bar"></div>
          </div>

          {/* Filter Pills */}
          <div className="skills-filter-pills" role="tablist" aria-label="Skills Category Filter">
            {skillCategoriesFilter.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeSkillCategory === tab.id}
                className={`skill-filter-pill-btn ${activeSkillCategory === tab.id ? 'is-active' : ''}`}
                onClick={() => setActiveSkillCategory(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Granular White Skill Cards Grid */}
          <div className="skills-editorial-grid">
            {filteredSkills.map((skill) => (
              <div key={skill.id} className="skill-card-editorial">
                <div>
                  <div className="skill-card-top-row">
                    <div className="skill-card-icon-box">
                      <span>{skill.icon}</span>
                    </div>
                    <span className="skill-category-badge">{skill.badge}</span>
                  </div>
                  <h3 className="skill-card-title">{skill.title}</h3>
                  <p className="skill-card-desc">{skill.desc}</p>
                </div>

                <a href="#projects" className="skill-card-link">
                  <span>Explore Details ›</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Featured Projects Section (Matching Reference Screenshots 14.00.57 - 14.00.59) */}
      <section className="projects-editorial-section" id="projects">
        <div className="projects-editorial-container">
          <div className="section-editorial-header">
            <span className="section-eyebrow-gold">PORTFOLIO OF WORK</span>
            <h2 className="section-title-editorial">
              Featured Projects<span className="period-gold">.</span>
            </h2>
            <p className="section-desc-editorial">
              Rigorous engineering solutions spanning multi-agent AI privacy defense, voice-navigated smart city infrastructure, automated cybersecurity scanning, and retail business analytics.
            </p>
            <div className="section-divider-bar"></div>
          </div>

          <div className="projects-editorial-stack">
            {projectsData.map((project) => (
              <article key={project.id} className="project-editorial-card">
                {/* Mac-Style Interactive Simulation Frame */}
                {project.simulation}

                {/* Project Editorial Content Specs & Actions */}
                <div className="project-editorial-info">
                  <span className="project-editorial-eyebrow">{project.category}</span>
                  <h3 className="project-editorial-title">{project.title}</h3>
                  <p className="project-editorial-tagline">{project.tagline}</p>
                  <p className="project-editorial-desc">{project.description}</p>

                  <div className="project-editorial-tech-pills">
                    {project.tech.map((t, tIdx) => (
                      <span key={tIdx} className="project-tech-pill">{t}</span>
                    ))}
                  </div>

                  <div className="project-editorial-actions">
                    <button
                      type="button"
                      className="btn-black-pill"
                      onClick={() => handleOpenSandbox(project)}
                      title={`Open Interactive Demo of ${project.title}`}
                    >
                      <span>View Details &amp; Architecture →</span>
                    </button>

                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline-pill"
                        title="Open Source / Specification in new tab"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                          <polyline points="15 3 21 3 21 9"></polyline>
                          <line x1="10" y1="14" x2="21" y2="3"></line>
                        </svg>
                        <span>{project.repoLabel || 'Codebase ↗'}</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Verified Certificates Showcase (Matching Reference Screenshot 14.00.56) */}
      <section className="certs-editorial-section" id="certificates">
        <div className="certs-editorial-container">
          <div className="section-editorial-header">
            <span className="section-eyebrow-gold">CREDENTIALS &amp; ACCREDITATIONS</span>
            <h2 className="section-title-editorial">
              Verified Certificates<span className="period-gold">.</span>
            </h2>
            <p className="section-desc-editorial">
              Validated industry and academic credentials in Python, low-level systems programming, AI cloud infrastructure, database architecture, and agile engineering.
            </p>
            <div className="section-divider-bar"></div>
          </div>

          {/* Header Bar with Count & Stack/Grid Toggle Button */}
          <div className="certs-header-bar">
            <div className="certs-count-badge">
              <span className="certs-count-dot"></span>
              <span>Showing {certificationsData.length} Verified Professional Credentials</span>
            </div>

            <button
              type="button"
              className="certs-toggle-stack-btn"
              onClick={() => setCertViewMode(certViewMode === 'grid' ? 'deck' : 'grid')}
              title={certViewMode === 'grid' ? 'Switch to 3D Deck View' : 'Switch to Grid View'}
            >
              <span>{certViewMode === 'grid' ? '↻ Stack them back' : '▦ Expand to Grid'}</span>
            </button>
          </div>

          {certViewMode === 'grid' ? (
            /* Grid View (Matching Reference Screenshot 14.00.56) */
            <div className="certs-editorial-grid">
              {certificationsData.map((cert) => (
                <div key={cert.id} className="cert-grid-card">
                  <div>
                    {/* Thumbnail Document Viewport with Crest */}
                    <div className="cert-grid-card-thumb-wrap">
                      <div className="cert-grid-card-issuer-crest" title={`Issued by ${cert.issuer}`}>
                        {cert.crest || 'CERT'}
                      </div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100%',
                        padding: '1.5rem',
                        textAlign: 'center',
                        background: 'linear-gradient(135deg, #fdfbf7 0%, #f4ede1 100%)'
                      }}>
                        <div>
                          <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: '#b88f3c', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                            {cert.badge}
                          </div>
                          <strong style={{ fontSize: '1rem', color: '#141414', fontFamily: 'var(--font-display)' }}>
                            {cert.title}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <span className="cert-grid-card-issuer-lbl">{cert.issuer}</span>
                    <h3 className="cert-grid-card-title">{cert.title}</h3>

                    {/* What I Learned Inset Box (Reference Image Pattern) */}
                    <div className="cert-learned-box">
                      <div className="cert-learned-header">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        <span>WHAT I LEARNED</span>
                      </div>
                      <ul className="cert-learned-bullets">
                        {cert.learned.map((point, pIdx) => (
                          <li key={pIdx} className="cert-learned-item">{point}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="cert-grid-card-footer">
                    <span className="cert-grid-card-date">{cert.issueDate}</span>
                    <button
                      type="button"
                      className="cert-grid-card-action-btn"
                      onClick={() => handleOpenCertModal(cert)}
                    >
                      <span>View Certificate ↗</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* 3D Deck View */
            <div className="cert-deck-container">
              <div
                className="cert-deck-stage"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') setActiveCertIdx((prev) => (prev > 0 ? prev - 1 : certificationsData.length - 1))
                  if (e.key === 'ArrowRight') setActiveCertIdx((prev) => (prev < certificationsData.length - 1 ? prev + 1 : 0))
                }}
                aria-label="Interactive certificate cards deck"
              >
                {certificationsData.map((cert, idx) => {
                  const offset = idx - activeCertIdx
                  const isActive = idx === activeCertIdx
                  return (
                    <div
                      key={cert.id}
                      className={`cert-deck-card ${isActive ? 'is-active' : ''} ${offset < 0 ? 'is-left' : ''} ${offset > 0 ? 'is-right' : ''}`}
                      style={{
                        '--card-offset': offset,
                        '--abs-offset': Math.abs(offset),
                        zIndex: isActive ? 30 : 25 - Math.min(Math.abs(offset), 20)
                      }}
                      onClick={() => setActiveCertIdx(idx)}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="cert-deck-card__inner">
                        <div className="cert-deck-card__header">
                          <div className="cert-deck-card__badge-row">
                            <span className="cert-deck-card__issuer-pill">{cert.issuer}</span>
                            <span className="cert-deck-card__verif-pill is-verified-online">
                              ✓ {cert.badge}
                            </span>
                          </div>
                          <span className="cert-deck-card__index-num">#{String(idx + 1).padStart(2, '0')}</span>
                        </div>

                        <div className="cert-deck-card__category">{cert.category}</div>
                        <h4 className="cert-deck-card__title">{cert.title}</h4>

                        <div className="cert-deck-card__meta">
                          <span className="cert-deck-card__code"><strong>Code:</strong> {cert.code}</span>
                          <span className="cert-deck-card__date"><strong>Date:</strong> {cert.issueDate}</span>
                        </div>

                        <p className="cert-deck-card__desc">{cert.desc}</p>

                        <div className="cert-deck-card__skills">
                          {cert.skills.slice(0, 3).map((sk, sIdx) => (
                            <span key={sIdx} className="cert-deck-card__skill-pill">{sk}</span>
                          ))}
                        </div>

                        <div className="cert-deck-card__actions" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="cert-action-btn cert-action-btn--primary"
                            onClick={() => handleOpenCertModal(cert)}
                          >
                            <span>View Certificate 👁️</span>
                          </button>
                          {cert.verifyUrl && (
                            <a
                              href={cert.verifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="cert-action-btn cert-action-btn--verify"
                            >
                              <span>Verify ↗</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="cert-deck-controls">
                <button
                  type="button"
                  className="cert-deck-nav-btn cert-deck-nav-btn--prev"
                  onClick={() => setActiveCertIdx((prev) => (prev > 0 ? prev - 1 : certificationsData.length - 1))}
                >
                  ← Prev Card
                </button>
                <div className="cert-deck-indicator">
                  <span>Card {activeCertIdx + 1} of {certificationsData.length}</span>
                </div>
                <button
                  type="button"
                  className="cert-deck-nav-btn cert-deck-nav-btn--next"
                  onClick={() => setActiveCertIdx((prev) => (prev < certificationsData.length - 1 ? prev + 1 : 0))}
                >
                  Next Card →
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 10. Minimalist Editorial Footer (Matching Reference Screenshot 14.00.55) */}
      <footer className="footer-editorial" role="contentinfo">
        <div className="footer-editorial-container">
          <div className="footer-editorial-main">
            <div>
              <h2 className="footer-editorial-brand-name">Charan H S.</h2>
              <p className="footer-editorial-role">
                Data Science &amp; AI Engineer &bull; Machine Learning &bull; Analytics
              </p>
              <p className="footer-editorial-note">
                Designed and engineered with bespoke editorial typography, minimalist precision, and modern web standards. Nagarjuna College of Engineering &amp; Technology, Bengaluru.
              </p>
            </div>

            <div className="footer-editorial-right">
              <button
                type="button"
                className="footer-top-btn"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                aria-label="Scroll to top of page"
              >
                <span>^ Top</span>
              </button>
            </div>
          </div>

          <div className="footer-editorial-bottom">
            <span>&copy; {new Date().getFullYear()} Charan H S. All rights reserved.</span>
            <span>Nagarjuna College of Engineering and Technology, Bengaluru</span>
          </div>
        </div>
      </footer>

      {/* Quick Search Palette Modal */}
      <div className={`search-modal ${isSearchOpen ? 'is-open' : ''}`} id="search-modal" aria-hidden={!isSearchOpen}>
        <div className="search-modal__backdrop" onClick={() => setIsSearchOpen(false)}></div>
        <div className="search-modal__box">
          <div className="search-modal__input-row">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              className="search-modal__input"
              placeholder="Search projects, skills, education, or press Esc to close..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus={isSearchOpen}
            />
            <span className="search-modal__kbd">ESC</span>
          </div>

          <div className="search-modal__results">
            {filteredSearchItems.length > 0 ? (
              filteredSearchItems.map((item, idx) => (
                <div
                  key={idx}
                  className="search-modal__item"
                  onClick={() => handleSelectSearchItem(item)}
                >
                  <span className={`search-modal__tag search-modal__tag--${item.type.toLowerCase()}`}>
                    {item.type}
                  </span>
                  <div className="search-modal__item-info">
                    <span className="search-modal__item-title">{item.title}</span>
                    <span className="search-modal__item-desc">{item.desc}</span>
                  </div>
                  <span className="search-modal__item-arrow">↵</span>
                </div>
              ))
            ) : (
              <div className="search-modal__empty">
                No matching results found for "{searchQuery}". Try "Python", "Springer", "Education", or "Skills".
              </div>
            )}
          </div>

          <div className="search-modal__footer">
            <span>Tip: Press <strong>Ctrl + K</strong> anywhere to toggle quick search.</span>
          </div>
        </div>
      </div>

      {/* Floating Back to Top Button */}
      <button
        type="button"
        className={`back-to-top ${showBackToTop ? 'is-visible' : ''}`}
        onClick={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        aria-label="Back to Top"
        title="Scroll to Top"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      </button>

      {/* Interactive Live Sandbox Modal */}
      {sandboxProject && (
        <div className="sandbox-modal" role="dialog" aria-modal="true" aria-label={`Live Demo of ${sandboxProject.title}`}>
          <div className="sandbox-modal__backdrop" onClick={handleCloseSandbox}></div>

          <div className={`sandbox-modal__window sandbox-modal__window--${sandboxDevice}`}>
            <div className="sandbox-modal__header">
              <div className="sandbox-modal__header-left">
                <div className="sandbox-modal__traffic-lights">
                  <button
                    type="button"
                    className="sandbox-modal__traffic-dot sandbox-modal__traffic-dot--close"
                    onClick={handleCloseSandbox}
                    title="Close Sandbox (Esc)"
                    aria-label="Close"
                  >
                    <span>&times;</span>
                  </button>
                  <button
                    type="button"
                    className="sandbox-modal__traffic-dot sandbox-modal__traffic-dot--min"
                    onClick={handleCloseSandbox}
                    title="Minimize"
                    aria-label="Minimize"
                  ></button>
                  <button
                    type="button"
                    className="sandbox-modal__traffic-dot sandbox-modal__traffic-dot--max"
                    onClick={() => setSandboxDevice(sandboxDevice === 'desktop' ? 'tablet' : 'desktop')}
                    title="Toggle Dimensions"
                    aria-label="Toggle Dimensions"
                  ></button>
                </div>

                <div className="sandbox-modal__project-meta">
                  <span className="sandbox-modal__badge">{sandboxProject.category}</span>
                  <strong className="sandbox-modal__title">{sandboxProject.title}</strong>
                </div>
              </div>

              {/* Viewport Device Switcher */}
              <div className="sandbox-modal__device-switcher">
                <button
                  type="button"
                  className={`sandbox-modal__device-btn ${sandboxDevice === 'desktop' ? 'is-active' : ''}`}
                  onClick={() => handleDeviceChange('desktop')}
                >
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  className={`sandbox-modal__device-btn ${sandboxDevice === 'tablet' ? 'is-active' : ''}`}
                  onClick={() => handleDeviceChange('tablet')}
                >
                  <span>Tablet</span>
                </button>
                <button
                  type="button"
                  className={`sandbox-modal__device-btn ${sandboxDevice === 'mobile' ? 'is-active' : ''}`}
                  onClick={() => handleDeviceChange('mobile')}
                >
                  <span>Mobile</span>
                </button>
              </div>

              <div className="sandbox-modal__header-right">
                <div className="sandbox-modal__urlbar">
                  <span className="sandbox-modal__url">{sandboxProject.browserUrl}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCloseSandbox}
                  className="sandbox-modal__close-btn"
                  title="Close (Esc)"
                >
                  &times;
                </button>
              </div>
            </div>

            <div className="sandbox-modal__viewport-wrap">
              {isSandboxLoading && sandboxProject.id !== 'groceryanalytics' && (
                <div className="sandbox-modal__loader">
                  <div className="sandbox-modal__spinner"></div>
                  <div className="sandbox-modal__loader-info">
                    <strong>Connecting to Live Platform...</strong>
                    <span>{sandboxProject.title} &bull; {sandboxProject.browserUrl}</span>
                  </div>
                </div>
              )}

              {sandboxProject.id === 'groceryanalytics' ? (
                <div className="sandbox-modal__powerbi-view">
                  <div className="sandbox-modal__powerbi-kpis">
                    <div className="sandbox-modal__powerbi-kpi">
                      <span className="sandbox-modal__powerbi-val">$1.20M</span>
                      <span className="sandbox-modal__powerbi-lbl">Total Sales (₹12.01 Lakhs)</span>
                    </div>
                    <div className="sandbox-modal__powerbi-kpi">
                      <span className="sandbox-modal__powerbi-val">1,559</span>
                      <span className="sandbox-modal__powerbi-lbl">Items Analyzed</span>
                    </div>
                    <div className="sandbox-modal__powerbi-kpi">
                      <span className="sandbox-modal__powerbi-val">3.92 ★</span>
                      <span className="sandbox-modal__powerbi-lbl">Average Rating</span>
                    </div>
                  </div>
                  <div className="sandbox-modal__powerbi-media">
                    <img
                      src="/groceryanalytics-screen.png"
                      alt="Blinkit Grocery Analytics Dashboard"
                      className="sandbox-modal__powerbi-img"
                    />
                  </div>
                </div>
              ) : (
                <iframe
                  key={sandboxKey}
                  src={sandboxProject.liveUrl}
                  title={`Live Demo of ${sandboxProject.title}`}
                  className="sandbox-modal__iframe"
                  loading="eager"
                  allow="geolocation; microphone; camera; encrypted-media; clipboard-read; clipboard-write;"
                  onLoad={() => setIsSandboxLoading(false)}
                ></iframe>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Certificate Lightbox Modal */}
      {selectedCertModal && (
        <div
          className="cert-modal-overlay"
          onClick={handleCloseCertModal}
          role="dialog"
          aria-modal="true"
        >
          <div className="cert-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="cert-modal-header">
              <div className="cert-modal-header__left">
                <span className="cert-modal-badge">{selectedCertModal.category}</span>
                <h3 className="cert-modal-title">{selectedCertModal.title}</h3>
                <span className="cert-modal-issuer">{selectedCertModal.issuer}</span>
              </div>
              <button
                type="button"
                className="cert-modal-close-btn"
                onClick={handleCloseCertModal}
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            <div className="cert-modal-body">
              <div className="cert-modal-viewer">
                {selectedCertModal.fileUrl ? (
                  selectedCertModal.fileType === 'pdf' ? (
                    <iframe
                      src={`${selectedCertModal.fileUrl}#toolbar=0&navpanes=0`}
                      title={selectedCertModal.title}
                      className="cert-modal-iframe"
                    />
                  ) : (
                    <img
                      src={selectedCertModal.fileUrl}
                      alt={selectedCertModal.title}
                      className="cert-modal-img"
                    />
                  )
                ) : (
                  <div className="cert-modal-placeholder">
                    <div className="cert-modal-placeholder__seal">🎖️</div>
                    <h4>{selectedCertModal.title}</h4>
                    <p>{selectedCertModal.issuer}</p>
                    <span className="cert-modal-placeholder__verif">
                      ✓ {selectedCertModal.badge || 'Verified Institutional Credential'}
                    </span>
                  </div>
                )}
              </div>

              <div className="cert-modal-details">
                <div className="cert-modal-meta-grid">
                  <div className="cert-modal-meta-cell">
                    <span className="cert-modal-meta-lbl">Credential ID / Code</span>
                    <strong className="cert-modal-meta-val">{selectedCertModal.code || 'VERIFIED'}</strong>
                  </div>
                  <div className="cert-modal-meta-cell">
                    <span className="cert-modal-meta-lbl">Date of Issuance</span>
                    <strong className="cert-modal-meta-val">{selectedCertModal.issueDate}</strong>
                  </div>
                </div>

                <div className="cert-modal-section">
                  <h5>Description &amp; Scope</h5>
                  <p>{selectedCertModal.desc}</p>
                </div>

                {selectedCertModal.skills && (
                  <div className="cert-modal-section">
                    <h5>Validated Skills</h5>
                    <div className="cert-modal-skills-cloud">
                      {selectedCertModal.skills.map((sk, sIdx) => (
                        <span key={sIdx} className="cert-modal-skill-chip">{sk}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="cert-modal-actions">
                  {selectedCertModal.verifyUrl && (
                    <a
                      href={selectedCertModal.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cert-action-btn cert-action-btn--verify"
                    >
                      <span>{selectedCertModal.verifyLabel || 'Verify Online ↗'}</span>
                    </a>
                  )}
                  {selectedCertModal.fileUrl && (
                    <a
                      href={selectedCertModal.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cert-action-btn cert-action-btn--primary"
                    >
                      <span>Open Document in New Tab ↗</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast notification message */}
      {toastMessage && (
        <div className="toast-notification" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </>
  )
}
