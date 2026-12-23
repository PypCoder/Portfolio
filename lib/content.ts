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
  { id: "skills", label: "Skills" },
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
    shot: { src: "/projects/network.webp", alt: "A network trained with my library, reading a drawn 7 in this site's playground" },
  },
  {
    name: "SERAPH and MutantScope",
    question: "Can a model show what one mutation changes?",
    text: "SERAPH combines ESM2 embeddings with a CNN and BiLSTM to predict protein secondary structure. MutantScope wraps it in a web app that compares the original and mutated sequence, then explains the difference.",
    metric: { value: 75.31, suffix: "%", label: "Q3 test accuracy on CB513" },
    tags: ["PyTorch", "ESM2", "FastAPI", "Next.js"],
    href: "https://github.com/PypCoder/MutantScope",
    shot: { src: "/projects/mutantscope.webp", alt: "MutantScope running locally, ready for a mutation" },
    demo: "https://huggingface.co/spaces/PypCoder/seraph-api",
  },
  {
    name: "AI Business Analyzer",
    question: "Can agents do the first week of market research?",
    text: "A five-agent pipeline that turns a business idea into a report with market and competitor research from live web search, stored in SQLite.",
    metric: { value: 5, suffix: "", label: "agents in the pipeline" },
    tags: ["Gemini API", "Streamlit", "SQLite"],
    href: "https://github.com/PypCoder/AI-Business-Analyzer",
    shot: { src: "/projects/analyzer.webp", alt: "AI Business Analyzer with a research goal entered" },
    demo: "https://ai-business-analyzer.streamlit.app/",
  },
] as const;

// oldest first; "stop" picks the artwork beside each entry
export const timeline = [
  { stop: "Jupiter", when: "Ongoing", title: "BS Information Technology", where: "University of Management and Technology, Lahore" },
  { stop: "Saturn", when: "Aug to Sep 2026", title: "Software Quality Engineering Intern", where: "Big Brains, remote" },
  { stop: "Interstellar space", when: "Sep to Oct 2026", title: "Machine Learning and Generative AI Intern", where: "Big Brains, remote" },
];

// each skill is a star in RBH-1's wake; check that every note is true for you
export const skills = [
  { group: "Modelling", items: [
    { name: "Python", note: "The language behind all three of my projects." },
    { name: "PyTorch", note: "SERAPH, my CNN and BiLSTM protein model, is built in it." },
    { name: "TensorFlow / Keras", note: "Deep learning framework for building and training networks." },
    { name: "Scikit-learn", note: "Classical machine learning, baselines and evaluation." },
    { name: "CNN and BiLSTM", note: "Local motifs plus long-range context, as used in SERAPH." },
  ] },
  { group: "LLMs and retrieval", items: [
    { name: "Hugging Face", note: "ESM2 embeddings, and where SERAPH is hosted." },
    { name: "LangChain", note: "Chaining model calls, tools and retrieval." },
    { name: "FAISS", note: "Fast vector search for retrieval." },
    { name: "Ollama", note: "Running language models locally." },
    { name: "Agent pipelines", note: "Five cooperating agents power AI Business Analyzer." },
  ] },
  { group: "Shipping", items: [
    { name: "FastAPI", note: "The backend of MutantScope." },
    { name: "Next.js", note: "MutantScope's interface, and this site." },
    { name: "Streamlit", note: "The interface of AI Business Analyzer." },
    { name: "Docker", note: "Packaging apps so they run the same anywhere." },
    { name: "Git", note: "Version control for everything I build." },
  ] },
  { group: "Security", items: [
    { name: "Web app testing", note: "Injection, XSS, CSRF and upload flaws, tested in a lab." },
    { name: "Kali Linux", note: "Penetration testing labs." },
    { name: "Network fundamentals", note: "VLANs, routing, access lists, DHCP and DNS." },
  ] },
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
  { title: "Foundations of Prompt Engineering", by: "AWS Training and Certification", href: "/certificates/aws-prompt-engineering.pdf", patch: "PROMPT", image: "/certificates/aws.webp", date: "SEP 2026" },
  { title: "Introduction to Large Language Models", by: "Google Cloud", href: google, patch: "LANGUAGE", image: "/certificates/intro-llm.webp", date: "GOOGLE" },
  { title: "Attention Mechanism", by: "Google Cloud", href: google, patch: "ATTENTION", image: "/certificates/attention.webp", date: "GOOGLE" },
  { title: "Transformer Models and BERT Model", by: "Google Cloud", href: google, patch: "TRANSFORMER", image: "/certificates/transformers-bert.webp", date: "GOOGLE" },
];
