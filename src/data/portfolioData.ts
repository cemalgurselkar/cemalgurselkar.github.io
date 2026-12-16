export type Locale = "tr" | "en";

export type LocalizedText = Record<Locale, string>;

export interface ProjectItem {
  id: string;
  index: string;
  name: string;
  summary: LocalizedText;
  repoUrl: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  summary: LocalizedText;
  tags: string[];
}

export interface ArticleItem {
  id: string;
  date: string;
  title: string;
  url: string;
  tags: string[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export type DirectoryAction =
  | { type: "command"; command: string }
  | { type: "external"; url: string }
  | { type: "resume" };

export interface DirectoryEntry {
  permissions: string;
  name: string;
  badge: LocalizedText;
  isDirectory?: boolean;
  action: DirectoryAction;
}

export const PROMPT = "visitor@cemalgurselkar:~$";
export const WINDOW_TITLE = "visitor@cemalgurselkar: ~ (bash)";

export const portfolioData = {
  personal: {
    name: "CEMAL GÜRSEL KAR",
    headline: "CEMAL GÜRSEL KAR - Software Engineering (Ai&Data-driven System)",
    email: "cemalgurselkar@gmail.com",
    location: {
      tr: "Mersin/Türkiye",
      en: "Mersin/Turkiye",
    } satisfies LocalizedText,
    bio: {
      tr: "Makine öğrenmesi, veri mühendisliği ve LLM tabanlı otonom sistemler üzerine çalışıyorum. Deterministik değerlendirme odaklı RAG hatları, geri basınç (backpressure) kontrollü veri akış mimarileri ve durum tabanlı ajan/robot iş akışları geliştiriyorum.",
      en: "I work on machine learning, data engineering, and LLM-based autonomous systems. I build observable RAG pipelines with deterministic evaluation, streaming data architectures with explicit backpressure handling, and stateful agent/robot workflows.",
    } satisfies LocalizedText,
    hint: {
      tr: "Komutları yazabilir, listedeki öğelere veya sol masaüstü ikonlarına tıklayabilirsiniz.",
      en: "Type commands below, click highlighted entries, or use the desktop icons on the left.",
    } satisfies LocalizedText,
    githubUrl: "https://github.com/cemalgurselkar",
    linkedinUrl: "https://www.linkedin.com/in/cemal-g%C3%BCrsel-85498425a/",
    mediumUrl: "https://medium.com/@cemalgurselkar",
    resumeFile: "my_cv.pdf",
  },

  directory: [
    {
      permissions: "drwxr-xr-x",
      name: "projects/",
      isDirectory: true,
      badge: { tr: "[Tıkla]", en: "[Click]" },
      action: { type: "command", command: "ls projects/" },
    },
    {
      permissions: "drwxr-xr-x",
      name: "experience/",
      isDirectory: true,
      badge: { tr: "[Tıkla]", en: "[Click]" },
      action: { type: "command", command: "cat experience/recent" },
    },
    {
      permissions: "drwxr-xr-x",
      name: "articles/",
      isDirectory: true,
      badge: { tr: "[Tıkla]", en: "[Click]" },
      action: { type: "command", command: "ls articles/" },
    },
    {
      permissions: "-rw-r--r--",
      name: "contact.txt",
      badge: { tr: "[Tıkla]", en: "[Click]" },
      action: { type: "command", command: "cat contact.txt" },
    },
  ] satisfies DirectoryEntry[],

  projects: [
    {
      id: "llm-autonomous-robot",
      index: "[01]",
      name: "LLM-Autonomous-Robot",
      summary: {
        tr: "LLM tabanlı doğal dil ile otonom robot kontrol sistemi (Bitirme Tezi)",
        en: "Autonomous robot control with natural-language LLM planning in ROS 2 (Graduation Thesis)",
      },
      repoUrl:
        "https://github.com/cemalgurselkar/Clearpath_with_LanguageModels",
    },
    {
      id: "financial-research-agent",
      index: "[02]",
      name: "Financial-Research-Agent",
      summary: {
        tr: "LangGraph ve Gemini tabanlı çoklu ajan finansal araştırma sistemi",
        en: "Multi-agent financial research system powered by LangGraph and Gemini",
      },
      repoUrl:
        "https://github.com/cemalgurselkar/Financial_AI_Agent_with_ReAct_Architecture",
    },
    {
      id: "vectorch",
      index: "[03]",
      name: "Vectorch",
      summary: {
        tr: "NumPy tabanlı kalıcı vektör veritabanı (1M vektör benchmark, 19.97ms p50)",
        en: "Persistent NumPy vector database (1M vector benchmark, 19.97ms p50)",
      },
      repoUrl: "https://github.com/cemalgurselkar/VecTorch",
    },
    {
      id: "astrarag",
      index: "[04]",
      name: "astraRag",
      summary: {
        tr: "Hibrit arama (BM25 + Qdrant HNSW) ve adaptif yönlendirmeli RAG motoru",
        en: "Hybrid search (BM25 + Qdrant HNSW) and adaptive-routing RAG engine",
      },
      repoUrl: "https://github.com/cemalgurselkar/astraRag",
    },
    {
      id: "qwen-coder-peft",
      index: "[05]",
      name: "Qwen2.5-Coder-PEFT",
      summary: {
        tr: "LoRA ile alana özgü kodlama görevleri için ince ayar (Fine-Tuning)",
        en: "Domain-specific code fine-tuning pipeline using PEFT/LoRA",
      },
      repoUrl: "https://github.com/cemalgurselkar/Lora_Training",
    },
    {
      id: "marketstream",
      index: "[06]",
      name: "MarketStream",
      summary: {
        tr: "Apache Kafka, PySpark, Airflow ve DuckDB ile uçtan uca piyasa veri hattı",
        en: "End-to-end market-data pipeline with Apache Kafka, PySpark, Airflow, and DuckDB",
      },
      repoUrl: "https://github.com/cemalgurselkar/fast_orderbook",
    },
  ] satisfies ProjectItem[],

  experience: [
    {
      id: "technology-house",
      role: "AI Engineering Intern",
      company: "Technology House",
      summary: {
        tr: "Endüstriyel üretim hatlarında balık tespiti ve sayımı için YOLOv11 tabanlı bilgisayarlı görü pipeline'ı geliştirildi (%89 doğruluk ve özel takip algoritması).",
        en: "Developed a YOLOv11 computer-vision pipeline for industrial fish detection and counting (89% accuracy with custom tracking logic).",
      },
      tags: ["YOLOv11", "OpenCV", "Tracking", "Computer Vision"],
    },
    {
      id: "flyrank-ai",
      role: "AI & Data Engineer",
      company: "FlyRank AI",
      summary: {
        tr: "MarketStream projesi kapsamında Kafka, PySpark, Airflow, PostgreSQL, Parquet ve DuckDB kullanarak gerçek zamanlı veri akışı ve analitik depolama mimarisi kuruldu.",
        en: "Built real-time streaming and analytical storage for MarketStream using Kafka, PySpark, Airflow, PostgreSQL, Parquet, and DuckDB.",
      },
      tags: ["Kafka", "PySpark", "Airflow", "PostgreSQL", "Parquet", "DuckDB"],
    },
  ] satisfies ExperienceItem[],

  articles: [
    {
      id: "neural-computers",
      date: "2026-04-13",
      title:
        "Neural Computers (From Von Neumann Architectures to Unified Latent States)",
      url: "https://medium.com/@cemalgurselkar/neural-computers-from-von-neumann-architectures-to-unified-latent-states-a59080b451c1",
      tags: ["operating-systems", "artificial-intelligence", "neural-networks"],
    },
    {
      id: "energy-based-models",
      date: "2025-09-11",
      title: "What are Energy-Based Models (EBMs)?",
      url: "https://medium.com/@cemalgurselkar/what-is-the-ebms-energy-based-models-dc1ee9705303",
      tags: ["computer-science", "energy-based-models", "deep-learning"],
    },
  ] satisfies ArticleItem[],

  skills: [
    {
      label: "[ML / AI]",
      items: [
        "PyTorch",
        "Scikit-Learn",
        "XGBoost",
        "LangChain",
        "LangGraph",
        "Ollama",
        "YOLOv11",
        "PEFT/LoRA",
        "RAG",
      ],
    },
    {
      label: "[Data / Ops]",
      items: [
        "Python",
        "Apache Spark",
        "Kafka",
        "Airflow",
        "SQL",
        "PostgreSQL",
        "Qdrant",
        "DuckDB",
        "Parquet",
        "Docker",
        "Linux",
        "FastAPI",
      ],
    },
  ] satisfies SkillGroup[],

  ui: {
    statusBar: {
      tr: {
        mode: "[ MODE: INTERACTIVE ]",
        shell: "[ SHELL: BASH ]",
        clickable: "[ Tıklanabilir Linkler Aktif ]",
        promptHint: "Yazın veya öğelere tıklayın...",
      },
      en: {
        mode: "[ MODE: INTERACTIVE ]",
        shell: "[ SHELL: BASH ]",
        clickable: "[ Clickable Links Active ]",
        promptHint: "Type a command or click any item...",
      },
    },
    labels: {
      email: { tr: "E-posta", en: "Email" },
      location: { tr: "Konum", en: "Location" },
      githubLink: { tr: "[GitHub ->]", en: "[GitHub ->]" },
      mediumLink: { tr: "[Medium ->]", en: "[Medium ->]" },
      pdfLink: { tr: "[PDF ->]", en: "[PDF ->]" },
      allMedium: {
        tr: "Tüm yazılar için Medium profili",
        en: "All articles on Medium profile",
      },
      clearHint: {
        tr: "Çıktıyı temizlemek için 'clear' yazın.",
        en: "Type 'clear' to dismiss active output.",
      },
      inputPlaceholder: {
        tr: "komut yazın (ör. help, ls projects/, cat skills.txt)...",
        en: "type a command (e.g. help, ls projects/, cat skills.txt)...",
      },
      langSwitch: {
        tr: "Dil Türkçe (TR) olarak ayarlandı.",
        en: "Language switched to English (EN).",
      },
      commandNotFound: {
        tr: "komut bulunamadı",
        en: "command not found",
      },
      tryHelp: {
        tr: "Kullanılabilir komutlar için 'help' yazın veya yukarıdaki öğelere tıklayın.",
        en: "Type 'help' for available commands or click any item above.",
      },
    },
    helpRows: [
      {
        cmd: "ls projects/",
        desc: {
          tr: "Projeleri tek satırlık özet ve GitHub linkleriyle listeler",
          en: "List projects with one-line summaries and GitHub links",
        },
      },
      {
        cmd: "cat experience/recent",
        desc: {
          tr: "Staj ve mühendislik deneyimlerini gösterir",
          en: "Display internship and engineering experience",
        },
      },
      {
        cmd: "ls articles/",
        desc: {
          tr: "Medium teknik makalelerini listeler",
          en: "List technical articles published on Medium",
        },
      },
      {
        cmd: "cat skills.txt",
        desc: {
          tr: "Teknik yetkinlikleri kategorize ederek gösterir",
          en: "Show categorized technical skills",
        },
      },
      {
        cmd: "cat personal.txt",
        desc: {
          tr: "İletişim, eğitim ve profil özetini yazdırır",
          en: "Print contact, education, and profile summary",
        },
      },
      {
        cmd: "cat contact.txt",
        desc: {
          tr: "İletişim kanallarını ve sosyal profilleri listeler",
          en: "Show contact channels and social profiles",
        },
      },
      {
        cmd: "open resume.pdf",
        desc: {
          tr: "CV dosyasının PDF bağlantısını gösterir",
          en: "Show the downloadable CV (PDF) link",
        },
      },
      {
        cmd: "lang tr | en",
        desc: {
          tr: "Arayüz dilini Türkçe ve İngilizce arasında değiştirir",
          en: "Switch interface language between Turkish and English",
        },
      },
      {
        cmd: "clear",
        desc: {
          tr: "Aktif terminal çıktısını temizler",
          en: "Clear the active terminal output panel",
        },
      },
    ],
  },
} as const;
