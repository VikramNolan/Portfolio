export type DoorColor = "navy" | "rust" | "forest" | "graphite";

export type PipelineStep = { label: string; detail: string };
export type Metric = {
  value: number;
  decimals?: number;
  separator?: string;
  prefix?: string;
  suffix?: string;
  label: string;
};
export type ProjectImage = { src: string; alt: string; caption: string; width: number; height: number; wide?: boolean };

export type Project = {
  slug: string;
  door: DoorColor;
  plate: string;
  title: string;
  subtitle: string;
  tagline: string;
  year: string;
  role: string;
  repo: string;
  bullets: string[];
  pipeline: PipelineStep[];
  metrics: Metric[];
  stack: string[];
  images: ProjectImage[];
  visual: "rag" | "stroke" | "neuroscan" | "machpulse";
  note?: string;
};

export const profile = {
  name: "Vikram S",
  firstName: "Vikram",
  role: "Data Science & Machine Learning Professional",
  eyebrow: "Data Science & ML Professional — GenAI, NLP, Deep Learning",
  location: "Tamil Nadu, India",
  status: "Open to full-time Data Science / ML roles",
  email: "svikram0530@gmail.com",
  phone: "+91 81488 01805",
  phoneHref: "tel:+918148801805",
  github: "https://github.com/VikramNolan",
  linkedin: "https://www.linkedin.com/in/vikramnolan",
  githubLabel: "github.com/VikramNolan",
  linkedinLabel: "linkedin.com/in/vikramnolan",
  githubPath: "/VikramNolan",
  linkedinPath: "/in/vikramnolan",
  flapWords: ["RAG PIPELINES", "LLM APPLICATIONS", "DEEP LEARNING", "MODEL DEPLOYMENT"],
  heroLine:
    "I build end-to-end machine learning and generative AI applications — from data pipelines and trained models to interfaces people can actually use.",
  cardNote: "My card",
  about: [
    "I'm Vikram S, a Data Science and Machine Learning professional with hands-on experience building end-to-end ML and Generative AI applications — from LLM-powered RAG systems to deep learning models for computer vision. I work mainly in Python with TensorFlow, PyTorch and LangChain, and I enjoy the whole arc of a project: messy data, trained model, real interface.",
    "I've built a retrieval-augmented document assistant that answers questions with cited sources, a CNN that detects and classifies brain tumours from MRI scans, an ANN that predicts industrial machine failures from sensor data, and a Flask app for stroke-risk prediction. Along the way I've worked with vector databases like Pinecone and FAISS, semantic search, prompt engineering and model deployment.",
    "I recently completed my B.Sc. in Information Technology at Madurai Kamaraj University and an ML internship at Phoenix Softech, Madurai. I'm now looking for a full-time Data Science / ML role where I can apply my foundations in NLP, deep learning and AI system design to real products.",
  ],
};

export const navLinks = [
  { href: "/#work", label: "Work" },
  { href: "/#journey", label: "Journey" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export const projects: Project[] = [
  {
    slug: "rag-assistant",
    door: "navy",
    plate: "RAG Assistant",
    title: "RAG Document Assistant",
    subtitle: "Retrieval-augmented question answering over your own documents",
    tagline: "Chat with your documents. Get cited answers in real time.",
    year: "2026",
    role: "Design & development",
    repo: "https://github.com/VikramNolan/End-to-End-RAG-Document-Assistant",
    bullets: [
      "Upload PDF, TXT, Markdown, CSV or source-code files and ask questions in plain language — answers stream token by token with source citations.",
      "FastAPI backend calls Groq LPU inference with an automatic model-fallback chain; FastEmbed ONNX embeddings (BAAI/bge-small-en-v1.5) run locally, with no GPU or PyTorch required.",
      "Pinecone Serverless vector store with a persistent local cosine-similarity fallback, plus Docker Compose, a test suite and an MIT licence.",
      "Glassmorphic vanilla-JS interface with drag-and-drop upload, markdown rendering and a document-chunks explorer.",
    ],
    pipeline: [
      { label: "Ingest", detail: "PDF, TXT, Markdown, CSV and source-code files are parsed into clean text." },
      { label: "Chunk & embed", detail: "500-character chunks with 100 overlap become 384-dim ONNX vectors." },
      { label: "Retrieve", detail: "The question is embedded and matched against the top 4 chunks by cosine similarity." },
      { label: "Synthesise", detail: "Retrieved context and the question go to a Groq-hosted LLM with fallback models." },
      { label: "Cited answer", detail: "The response streams over Server-Sent Events with the sources behind it." },
    ],
    metrics: [
      { value: 4, label: "top-K chunks retrieved per question" },
      { value: 384, label: "dimensions per FastEmbed vector" },
      { value: 500, label: "characters per chunk, 100 overlap" },
      { value: 5, label: "file types accepted for ingestion" },
    ],
    stack: [
      "Python",
      "FastAPI",
      "Groq",
      "FastEmbed (ONNX)",
      "Pinecone",
      "Server-Sent Events",
      "Vanilla JS",
      "HTML / CSS",
      "Docker",
      "uv",
    ],
    images: [
      {
        src: "/projects/rag-assistant/chat.png",
        alt: "RAG Assistant chat interface answering questions about Infosys from an uploaded annual report, with the source cited.", width: 1918, height: 1003,
        caption: "Chat interface — streaming, cited answers grounded in an uploaded annual report.",
        wide: true,
      },
      {
        src: "/projects/rag-assistant/chunks.png",
        alt: "Document chunks explorer in the RAG Assistant interface.", width: 1918, height: 1009,
        caption: "Document chunks explorer — see exactly what was indexed.",
      },
      {
        src: "/projects/rag-assistant/architecture.jpg",
        alt: "Architecture diagram of the RAG ingestion and query pipelines.", width: 1376, height: 768,
        caption: "Architecture — ingestion pipeline on top, query pipeline below.",
      },
    ],
    visual: "rag",
  },
  {
    slug: "stroke-prediction",
    door: "rust",
    plate: "StrokeRisk",
    title: "StrokeRisk",
    subtitle: "Brain stroke prediction using machine learning",
    tagline: "A Flask web app that estimates stroke risk from everyday health data.",
    year: "2026",
    role: "Model training & web app",
    repo: "https://github.com/VikramNolan/Brain-Stroke-Prediction-Using-Machine-Learning",
    bullets: [
      "Decision Tree classifier trained on the Kaggle Stroke Prediction dataset after class balancing with SMOTE, outlier removal and a Random Forest comparison.",
      "Session-based sign-up, login and logout backed by SQLite, with a prediction form covering age, gender, hypertension, heart disease, marital status, work type, residence type, average glucose level, BMI and smoking status.",
      "End-to-end flow from the Jupyter notebook to a working multi-page Flask app: home, prediction, result and about pages.",
      "Model exported with joblib and served straight from the Flask app — no external ML service needed.",
    ],
    pipeline: [
      { label: "Health inputs", detail: "Eleven demographic and clinical fields from the prediction form." },
      { label: "Prepare", detail: "Categorical variables are encoded and numeric features cleaned of outliers." },
      { label: "Decision Tree", detail: "A pre-trained classifier loaded from a joblib model file scores the case." },
      { label: "Risk result", detail: "The prediction is shown on a result page with an educational disclaimer." },
    ],
    metrics: [
      { value: 11, label: "input features per prediction" },
      { value: 6, label: "Flask templates: home, sign up, log in, predict, result, about" },
      { value: 2, label: "tree-based classifiers compared during training" },
    ],
    stack: ["Python", "Flask", "scikit-learn", "pandas", "NumPy", "imbalanced-learn (SMOTE)", "joblib", "SQLite", "Jinja"],
    images: [],
    visual: "stroke",
    note: "Educational project only. It is not a medical device and does not replace advice, diagnosis or treatment from a qualified healthcare provider.",
  },
  {
    slug: "neuroscan-ai",
    door: "forest",
    plate: "NeuroScan AI",
    title: "NeuroScan AI",
    subtitle: "Brain tumour detection & classification from MRI images",
    tagline: "Deep-learning MRI screening across four tumour classes.",
    year: "2026",
    role: "Model training & full-stack build",
    repo: "https://github.com/VikramNolan/Deep-Learning-Based-Brain-Tumor-Detection-and-Classification-from-MRI-Images",
    bullets: [
      "Sequential CNN built with TensorFlow/Keras and trained on 7,200 axial MRI scans — 89.13% accuracy on 1,600 unseen test scans.",
      "Classifies 224×224 MRI images into Glioma, Meningioma, Pituitary or No Tumour using three convolution blocks (32, 64 and 128 filters), dropout and a four-way softmax.",
      "Lightweight Flask REST API behind a framework-free HTML/CSS/JS dashboard, with preset sample scans for one-click testing and an interactive guide to the CNN architecture.",
      "Trained for 15 epochs with Adam and sparse categorical cross-entropy, then saved as a single Keras model for inference.",
    ],
    pipeline: [
      { label: "MRI scan", detail: "An axial brain MRI image is uploaded or picked from the bundled samples." },
      { label: "Preprocess", detail: "The image is resized to 224×224 RGB and rescaled to 0–1." },
      { label: "CNN", detail: "Three convolution and max-pooling blocks feed a dense layer with dropout 0.5." },
      { label: "Softmax", detail: "The output layer scores Glioma, Meningioma, Pituitary and No Tumour." },
      { label: "Report", detail: "The dashboard shows predicted class, confidence and the full probability distribution." },
    ],
    metrics: [
      { value: 89.13, decimals: 2, suffix: "%", label: "test accuracy on unseen MRI scans" },
      { value: 7200, separator: ",", label: "training MRI scans" },
      { value: 1600, separator: ",", label: "held-out test scans" },
      { value: 4, label: "diagnostic classes: Glioma, Meningioma, Pituitary, No Tumour" },
    ],
    stack: ["Python", "TensorFlow 2.20", "Keras", "CNN", "Flask", "HTML5", "CSS3", "Vanilla JS"],
    images: [
      {
        src: "/projects/neuroscan-ai/dashboard.png",
        alt: "NeuroScan AI prediction dashboard showing an MRI scan on the left and a Pituitary prediction with 100% model confidence and class probability bars on the right.", width: 1915, height: 1005,
        caption: "Prediction dashboard — an MRI scan on the left, class probabilities on the right.",
        wide: true,
      },
    ],
    visual: "neuroscan",
    note: "Educational and research use only. Outputs are not medical diagnoses and do not replace interpretation by certified clinicians.",
  },
  {
    slug: "machpulse-ai",
    door: "graphite",
    plate: "MachPulse AI",
    title: "MachPulse AI",
    subtitle: "ANN-based predictive maintenance using industrial sensor data",
    tagline: "Know the problem before the machine stops.",
    year: "2026",
    role: "Model training & web app",
    repo: "https://github.com/VikramNolan/ANN-Based-Predictive-Maintenance-Using-Industrial-Sensor-Data",
    bullets: [
      "Feed-forward ANN (32 → 16 → 8 → 1) trained on 10,000 rows of industrial sensor data (AI4I 2020): air and process temperature, rotational speed, torque, tool wear and machine variant.",
      "97.25% accuracy and 0.971 ROC-AUC on the held-out 20% test split after removing leak-prone failure-flag columns and scaling the features.",
      "Flask dashboard converts sensor readings into a 0–100 health score, failure-risk percentage, risk band (Healthy / Warning / High Risk) and a concrete maintenance recommendation.",
      "Model, scaler and label encoder are pickled separately and loaded by the Flask API at startup, with a heuristic fallback if the model file is missing.",
    ],
    pipeline: [
      { label: "Sensor readings", detail: "Temperatures, rotational speed, torque, tool wear and machine variant (L, M or H)." },
      { label: "Scale", detail: "The machine type is label-encoded and all six features are standardised." },
      { label: "ANN inference", detail: "A 32-16-8-1 network with sigmoid output predicts the probability of failure." },
      { label: "Health score", detail: "Risk becomes a percentage, a 100-minus-risk health score and a colour-coded band." },
      { label: "Action", detail: "The dashboard suggests monitoring, a scheduled check or immediate attention." },
    ],
    metrics: [
      { value: 97.25, decimals: 2, suffix: "%", label: "accuracy on the held-out test set" },
      { value: 0.971, decimals: 3, label: "ROC-AUC on the test set" },
      { value: 10000, separator: ",", label: "rows of sensor data for training" },
      { value: 3, label: "risk bands: Healthy, Warning, High Risk" },
    ],
    stack: ["Python", "TensorFlow / Keras", "Flask", "scikit-learn", "pandas", "NumPy", "HTML / CSS", "Vanilla JS"],
    images: [],
    visual: "machpulse",
    note: "The failure percentage is an AI-generated risk estimate, not a guarantee that the machine will fail.",
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export type Planet = {
  period: string;
  short: string;
  title: string;
  place: string;
  lines: string[];
  color: string;
};

export const planets: Planet[] = [
  {
    period: "2019 — 2020",
    short: "School",
    title: "Higher Secondary, Computer Science",
    place: "St. Aloysius Higher Secondary School",
    lines: ["Scored 68.88% in the Computer Science stream.", "The first place computing stopped being a subject and started being a craft."],
    color: "#d7a06a",
  },
  {
    period: "2023 — 2026",
    short: "B.Sc. IT",
    title: "B.Sc. Information Technology",
    place: "Madurai Kamaraj University, Theni",
    lines: ["Graduated with a CGPA of 7.2.", "Built foundations in programming, databases, statistics and machine learning."],
    color: "#7f9fd6",
  },
  {
    period: "Sep 2024",
    short: "IT Chrysalis",
    title: "2nd place — IT Chrysalis",
    place: "Jayaraj Annapackiam College for Women",
    lines: ["First podium finish at an inter-college technical event."],
    color: "#d98f6a",
  },
  {
    period: "Mar 2025",
    short: "Brainiac Clash",
    title: "2nd place — Brainiac Clash-2K24",
    place: "Mary Matha Arts & Science College · Software Development track",
    lines: ["Built a working software solution under time pressure against teams from across the region."],
    color: "#e3b45c",
  },
  {
    period: "May — Jun 2025",
    short: "Phoenix Softech",
    title: "Machine Learning Intern",
    place: "Phoenix Softech, Madurai",
    lines: [
      "Built and debugged Python scripts for data collection, preprocessing and pipeline development using Pandas, NumPy and scikit-learn.",
      "Wrote reusable functions for data processing and ML workflows, and supported model testing, evaluation and performance analysis.",
    ],
    color: "#86c79a",
  },
  {
    period: "2026",
    short: "Applied ML & DL",
    title: "Applied ML & Deep Learning Projects",
    place: "Independent work",
    lines: [
      "NeuroScan AI — a CNN that classifies MRI scans into four classes at 89.13% test accuracy.",
      "MachPulse AI — an ANN scoring machine health from industrial sensor data at 97.25% accuracy.",
      "StrokeRisk — a Flask web app that predicts stroke risk from health data.",
    ],
    color: "#b39ddb",
  },
  {
    period: "Now",
    short: "What's next",
    title: "GenAI Project + Open to Roles",
    place: "RAG Assistant · Full-time Data Science / ML",
    lines: [
      "Built a RAG assistant that answers questions over your documents with streamed, cited responses.",
      "Looking for a full-time Data Science / ML role where I can learn from an experienced team and ship real products.",
    ],
    color: "#f0a35e",
  },
];

export type SkillIcon =
  | "code"
  | "sparkles"
  | "chart"
  | "gear"
  | "database"
  | "cloud"
  | "grid"
  | "globe";

export const skillGroups: {
  title: string;
  description: string;
  icon: SkillIcon;
  items: string[];
}[] = [
  {
    title: "Languages & Frameworks",
    description: "Core libraries for models, NLP and APIs.",
    icon: "code",
    items: ["Python", "Scikit-learn", "TensorFlow", "Keras", "PyTorch", "NLTK", "Hugging Face Transformers", "OpenCV", "FastAPI", "Flask"],
  },
  {
    title: "Generative AI & LLMs",
    description: "Build with LLMs, RAG pipelines and prompt design.",
    icon: "sparkles",
    items: ["LangChain", "RAG", "LlamaIndex", "LangGraph", "LangServe", "AutoGen", "Prompt Engineering", "GPT", "Gemini", "LLaMA", "Falcon", "DeepSeek"],
  },
  {
    title: "Data Science & AI",
    description: "Train, evaluate and deploy predictive models.",
    icon: "chart",
    items: ["Machine Learning", "Deep Learning", "NLP", "Time Series Analysis", "Predictive Modeling", "Statistical Analysis", "Model Deployment", "AutoML"],
  },
  {
    title: "Data & Tools",
    description: "Everyday libraries and tools for data workflows.",
    icon: "gear",
    items: ["Pandas", "NumPy", "Matplotlib", "Seaborn", "spaCy", "OpenAI API", "REST APIs", "GraphQL", "Neo4j", "Docker", "GitHub Actions", "CI/CD Pipelines"],
  },
  {
    title: "Databases",
    description: "Store, search and query structured and vector data.",
    icon: "database",
    items: ["SQL", "Pinecone", "FAISS", "ChromaDB"],
  },
  {
    title: "Cloud",
    description: "Deploy and run workloads on AWS.",
    icon: "cloud",
    items: ["AWS EC2", "AWS S3", "IAM", "ELB", "CloudWatch"],
  },
  {
    title: "Applications",
    description: "Practical AI systems for real-world workflows.",
    icon: "grid",
    items: ["AI-Driven Process Automation", "Predictive Modeling", "Statistical Analysis", "Data Visualization"],
  },
  {
    title: "Spoken Languages",
    description: "Languages I use to communicate and collaborate.",
    icon: "globe",
    items: ["English (Intermediate)", "Tamil (Native)"],
  },
];

export const achievements = [
  { year: "2024", text: "2nd place, IT Chrysalis — Jayaraj Annapackiam College for Women" },
  { year: "2025", text: "2nd place, Brainiac Clash-2K24 (Software Development) — Mary Matha Arts & Science College" },
];
