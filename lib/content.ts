// Every word and link on the site lives here. Edit this file, not the components.

export const profile = {
  name: "Muhammad Asad Ullah",
  role: "AI / ML Engineer",
  location: "Lahore, Pakistan",
  email: "", // add your email to show it in the contact section
  resume: "/resume.pdf",
  links: [
    { label: "GitHub", href: "https://github.com/PypCoder" },
    { label: "LinkedIn", href: "https://linkedin.com/in/asad-sagheer786" },
    { label: "Hugging Face", href: "https://huggingface.co/PypCoder" },
  ],
  // EmailJS public identifiers, carried over from your current site
  emailjs: { service: "service_z15np1h", template: "template_a72o7er", publicKey: "aVD1VQ-odTsKjYgYo" },
};

export const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "playground", label: "Play" },
  { id: "contact", label: "Contact" },
];

export const statement =
  "What first pulled me in was a question: what actually happens inside a neural network? So I built one in plain NumPy. Then I trained a model to read protein sequences, and built the product around it so someone could use it.";

export const principles = [
  { title: "Understand it", text: "Start from the maths. Backpropagation, optimisers and normalisation written by hand before reaching for a framework." },
  { title: "Train it", text: "Custom architectures in PyTorch, measured on held-out benchmarks and reported as they are." },
  { title: "Ship it", text: "APIs, interfaces and containers, so a model ends up as something people can use." },
];

export const projects = [
  {
    name: "Neural Network from Scratch",
    question: "What is a framework really doing?",
    text: "A modular feedforward network using only NumPy: forward and backward passes, Adam, batch normalisation and dropout, composed as independent layers.",
    metric: { value: 97.93, suffix: "%", label: "test accuracy on MNIST" },
    tags: ["Python", "NumPy"],
    href: "https://github.com/PypCoder/Neural-Network-from-Scratch",
    visual: "layers",
  },
  {
    name: "SERAPH and MutantScope",
    question: "Can a model show what one mutation changes?",
    text: "SERAPH combines ESM2 embeddings with a CNN and BiLSTM to predict protein secondary structure. MutantScope wraps it in a web app that compares the original and mutated sequence, then explains the difference.",
    metric: { value: 75.31, suffix: "%", label: "Q3 test accuracy on CB513" },
    tags: ["PyTorch", "ESM2", "FastAPI", "Next.js"],
    href: "https://github.com/PypCoder/MutantScope",
    demo: "https://huggingface.co/spaces/PypCoder/seraph-api",
    visual: "residues",
  },
  {
    name: "AI Business Analyzer",
    question: "Can agents do the first week of market research?",
    text: "A five-agent pipeline that turns a business idea into a report with market and competitor research from live web search, stored in SQLite.",
    metric: { value: 5, suffix: "", label: "agents in the pipeline" },
    tags: ["Gemini API", "Streamlit", "SQLite"],
    href: "https://github.com/PypCoder/AI-Business-Analyzer",
    demo: "https://ai-business-analyzer.streamlit.app/",
    visual: "agents",
  },
] as const;

export const timeline = [
  { when: "Sep 2026 to now", title: "Machine Learning and Generative AI Intern", where: "Big Brains, remote" },
  { when: "Aug to Sep 2026", title: "Software Quality Engineering Intern", where: "Big Brains, remote" },
  { when: "Now", title: "BS Information Technology", where: "University of Management and Technology, Lahore" },
];

export const skills = [
  { group: "Modelling", items: ["Python", "PyTorch", "TensorFlow / Keras", "Scikit-learn", "CNN and BiLSTM"] },
  { group: "LLMs and retrieval", items: ["Hugging Face", "LangChain", "FAISS", "Ollama", "Agent pipelines"] },
  { group: "Shipping", items: ["FastAPI", "Next.js", "Streamlit", "Docker", "Git"] },
  { group: "Security", items: ["Web app testing", "Kali Linux", "Network fundamentals"] },
];

export const welcome = {
  title: "Welcome, traveller.",
  line: "My work is on the other side.",
  hint: "Drag to look around. Scroll to fall in.",
};

export const levels = [
  { name: "The horizon", line: "You are inside now." },
  { name: "The pull", line: "What drew me into AI." },
  { name: "Deep field", line: "Three things I built on the way down." },
  { name: "Spaghettification", line: "My path and tools, stretched out in full." },
  { name: "Singularity", line: "Where this story meets yours." },
];

const google = "https://www.skills.google/public_profiles/d3e78bc1-7efa-49dd-bb7d-39f8ab54b709";

export const certificates = [
  { title: "Foundations of Prompt Engineering", by: "AWS Training and Certification", href: "/certificates/aws-prompt-engineering.pdf", patch: "PROMPT", date: "SEP 2026" },
  { title: "Introduction to Large Language Models", by: "Google Cloud", href: google, patch: "LANGUAGE", date: "GOOGLE" },
  { title: "Attention Mechanism", by: "Google Cloud", href: google, patch: "ATTENTION", date: "GOOGLE" },
  { title: "Transformer Models and BERT Model", by: "Google Cloud", href: google, patch: "TRANSFORMER", date: "GOOGLE" },
];
