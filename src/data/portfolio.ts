export interface NavItem {
  id: string;
  label: string;
}

export interface SkillCategory {
  number: string;
  category: string;
  skills: string[];
}

export interface ExperienceItem {
  number: string;
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface EngineeringProject {
  number: string;
  title: string;
  description: string;
  technologies: string[];
  recognition?: string;
  image: string;
  imageAlt: string;
  domainTag: string;
}

export interface ClientWebsite {
  number: string;
  name: string;
  url: string;
  displayUrl: string;
  category: string;
  featured?: boolean;
  previewImage: string;
  monogram: string;
  tone: string;
  layoutNote: string;
}

export interface Achievement {
  rank: string;
  event: string;
  institution: string;
  project: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  score: string;
  period: string;
  location?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'projects', label: 'Projects' },
  { id: 'client-work', label: 'Client Work' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

export const DISCIPLINES = [
  {
    code: '01',
    title: 'FULL STACK DEVELOPMENT',
    detail: 'End-to-end web architecture from responsive interfaces to scalable APIs and databases.',
  },
  {
    code: '02',
    title: 'ARTIFICIAL INTELLIGENCE',
    detail: 'Machine learning pipelines, computer vision detection models, LLMs, and applied intelligence.',
  },
  {
    code: '03',
    title: 'EMBEDDED SYSTEMS & IOT',
    detail: 'Hardware-software integration with microcontrollers, real-time sensors, and assistive devices.',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    number: '01',
    category: 'PROGRAMMING',
    skills: ['Python', 'C'],
  },
  {
    number: '02',
    category: 'FRONTEND',
    skills: ['React.js', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS'],
  },
  {
    number: '03',
    category: 'BACKEND',
    skills: ['FastAPI', 'Flask'],
  },
  {
    number: '04',
    category: 'DATABASES',
    skills: ['MongoDB', 'Firebase', 'MySQL'],
  },
  {
    number: '05',
    category: 'AI & COMPUTER VISION',
    skills: [
      'Machine Learning',
      'YOLO',
      'Object Detection',
      'Pose Estimation',
      'Generative AI',
      'LLMs',
      'NLP',
      'Prompt Engineering',
    ],
  },
  {
    number: '06',
    category: 'EMBEDDED SYSTEMS & IOT',
    skills: ['Arduino', 'ESP32', 'Sensor Interfacing'],
  },
  {
    number: '07',
    category: 'DEVELOPER TOOLS',
    skills: ['Git', 'GitHub', 'VS Code', 'Postman'],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    number: 'EXPERIENCE 01',
    role: 'FREELANCE FULL STACK DEVELOPMENT',
    company: 'USTAD HOTEL',
    period: 'December 2024 – January 2025',
    highlights: [
      'Delivered responsive client websites from requirement gathering through deployment.',
      'Developed frontend applications using React.js, Next.js and Tailwind CSS.',
      'Built backend APIs using Python FastAPI.',
      'Integrated MongoDB and Firebase for data storage and authentication.',
      'Independently managed client requirements, technical decisions and delivery.',
    ],
  },
  {
    number: 'EXPERIENCE 02',
    role: 'FULL STACK DEVELOPER INTERN (JAVA)',
    company: 'DVEIN INNOVATIONS',
    period: 'August 2024 – September 2024',
    highlights: [
      'Developed full-stack features using Java.',
      'Worked across frontend, backend and database integration.',
      'Debugged and optimized application performance.',
      'Collaborated with a cross-functional team.',
      'Presented completed project deliverables to stakeholders.',
    ],
  },
];

export const ENGINEERING_PROJECTS: EngineeringProject[] = [
  {
    number: 'PROJECT 01',
    title: 'AI-POWERED SMART BLIND STICK',
    description:
      'An assistive technology solution integrating ESP32, ultrasonic sensors and AI-based object recognition to detect obstacles in real time with voice guidance for safer navigation.',
    technologies: ['ESP32', 'IoT', 'Ultrasonic Sensors', 'Computer Vision'],
    recognition: '3RD PRIZE — INNOVATORS DAY, HARDWARE CATEGORY',
    image: '/projects/smart-blind-stick.jpg',
    imageAlt: 'AI-Powered Smart Blind Stick built with ESP32 and ultrasonic sensors',
    domainTag: 'ASSISTIVE HARDWARE & IOT',
  },
  {
    number: 'PROJECT 02',
    title: 'NAVEYE — ASSISTIVE ANDROID NAVIGATION',
    description:
      'An Android mobile application built for visually impaired users, delivering real-time obstacle awareness, voice-guided turn directions, and spatial mobility support.',
    technologies: ['Android', 'Computer Vision', 'Voice Navigation', 'Mobile AI'],
    image: '/projects/naveye-android.webp',
    imageAlt: 'NavEye Android navigation application for the visually impaired',
    domainTag: 'MOBILE ASSISTIVE TECH',
  },
  {
    number: 'PROJECT 03',
    title: 'CINEGUARD — THEATRE ANTI-PIRACY VISION',
    description:
      'A computer vision theatre security system using YOLO object detection, pose estimation and temporal behaviour analysis to detect unauthorized smartphone recording across CCTV and uploaded footage, integrated with Gemini video understanding and Telegram manager alerts.',
    technologies: ['YOLO', 'Pose Estimation', 'Gemini', 'Telegram API'],
    image: '/projects/theatre-security.webp',
    imageAlt: 'CineGuard computer vision theatre anti-piracy security system',
    domainTag: 'COMPUTER VISION & MULTIMODAL AI',
  },
  {
    number: 'PROJECT 04',
    title: 'AEGIS — AI PHISHING DETECTION',
    description:
      'An intelligent cybersecurity platform analyzing URLs, emails, and websites for real-time phishing threat signals through an interactive evidence-based security dashboard.',
    technologies: ['Python', 'FastAPI', 'Machine Learning', 'Cybersecurity'],
    recognition: "1ST PRIZE — INNOCLASH '26 INTERNATIONAL HACKATHON",
    image: '/projects/phishing-detection.jpg',
    imageAlt: 'AI-Powered Phishing Detection System',
    domainTag: 'CYBERSECURITY & ML',
  },
  {
    number: 'PROJECT 05',
    title: 'SCHEMESENSE AI — GOV SCHEME MATCHER',
    description:
      'An AI-driven civic eligibility engine that matches citizens with personalized government welfare and scholarship schemes based on structured profile analysis.',
    technologies: ['Python', 'LLMs', 'Eligibility Engine', 'React'],
    image: '/projects/gov-scheme-ai.webp',
    imageAlt: 'SchemeSense AI government scheme eligibility matching platform',
    domainTag: 'APPLIED AI & CIVIC TECH',
  },
  {
    number: 'PROJECT 06',
    title: 'CRYPTOMEDIA — IMAGE & VIDEO STEGANOGRAPHY',
    description:
      'A secure media concealment suite implementing cryptographic steganography pipelines to embed and extract encrypted payloads seamlessly inside images and video streams.',
    technologies: ['Python', 'Steganography', 'OpenCV', 'Cryptography'],
    image: '/projects/steganography-suite.jpg',
    imageAlt: 'CryptoMedia image and video steganography suite',
    domainTag: 'INFORMATION SECURITY',
  },
  {
    number: 'PROJECT 07',
    title: 'CAMPUSRAG — STUDENT LLM ASSISTANT',
    description:
      'A Retrieval-Augmented Generation (RAG) chatbot tailored for students, indexing syllabi, notes, and academic resources for accurate context-grounded Q&A.',
    technologies: ['RAG', 'LLMs', 'Vector Search', 'FastAPI'],
    image: '/projects/rag-student-chatbot.jpg',
    imageAlt: 'CampusRAG student retrieval-augmented generation LLM chatbot',
    domainTag: 'GENERATIVE AI & EDTECH',
  },
  {
    number: 'PROJECT 08',
    title: 'PREPFORGE — AI INTERVIEW SIMULATOR',
    description:
      'An interactive AI mock interview platform conducting adaptive technical and behavioral rounds with real-time response evaluation and actionable performance feedback.',
    technologies: ['Generative AI', 'NLP', 'Speech & Evaluation', 'Next.js'],
    image: '/projects/ai-mock-interview.jpg',
    imageAlt: 'PrepForge AI mock interview simulator platform',
    domainTag: 'CAREER AI PLATFORM',
  },
];

export const CLIENT_WEBSITES: ClientWebsite[] = [
  {
    number: 'FEATURED 01',
    name: 'MUSTARDWORKS',
    url: 'https://mustardworks.in/',
    displayUrl: 'mustardworks.in',
    category: 'Business & Technology Platform',
    featured: true,
    previewImage: '/previews/mustardworks.webp',
    monogram: 'MW',
    tone: '#2C251F',
    layoutNote: 'Flagship Platform Architecture',
  },
  {
    number: 'FEATURED 02',
    name: 'TRANSWAGON',
    url: 'https://transwagon-27demo.vercel.app/',
    displayUrl: 'transwagon-27demo.vercel.app',
    category: 'Corporate & Transport Solutions',
    featured: true,
    previewImage: '/previews/transwagon.webp',
    monogram: 'TW',
    tone: '#382E26',
    layoutNote: 'Enterprise Logistics Presence',
  },
  {
    number: 'PROJECT 03',
    name: 'MANJU PORTFOLIO',
    url: 'https://manjuportfollio.vercel.app/',
    displayUrl: 'manjuportfollio.vercel.app',
    category: 'Personal Portfolio',
    previewImage: '/previews/manju.webp',
    monogram: 'MP',
    tone: '#4A3B2F',
    layoutNote: 'Editorial Identity Showcase',
  },
  {
    number: 'PROJECT 04',
    name: 'SAVITHA PORTFOLIO',
    url: 'https://savitha-portfollio.vercel.app/',
    displayUrl: 'savitha-portfollio.vercel.app',
    category: 'Personal Portfolio',
    previewImage: '/previews/savitha.webp',
    monogram: 'SP',
    tone: '#3D352E',
    layoutNote: 'Minimalist Profile Experience',
  },
  {
    number: 'PROJECT 05',
    name: 'ADITYA OUTDOORS',
    url: 'https://adityaoutdoors.vercel.app/',
    displayUrl: 'adityaoutdoors.vercel.app',
    category: 'Business & Brand Website',
    previewImage: '/previews/aditya-outdoors.webp',
    monogram: 'AO',
    tone: '#2B312B',
    layoutNote: 'Commercial Brand Storytelling',
  },
  {
    number: 'PROJECT 06',
    name: 'GAUTHAMAN PORTFOLIO',
    url: 'https://gauthaman-portfollio.vercel.app/',
    displayUrl: 'gauthaman-portfollio.vercel.app',
    category: 'Personal Portfolio',
    previewImage: '/previews/gauthaman.webp',
    monogram: 'GP',
    tone: '#332C26',
    layoutNote: 'Structured Personal Brand',
  },
  {
    number: 'PROJECT 07',
    name: 'BROTHERHOOD MATRIC HIGHER SECONDARY SCHOOL',
    url: 'https://brotherhood-demo-olive.vercel.app/',
    displayUrl: 'brotherhood-demo-olive.vercel.app',
    category: 'Educational Institution Website',
    previewImage: '/previews/brotherhood.webp',
    monogram: 'BM',
    tone: '#2D342D',
    layoutNote: 'Academic Digital Portal',
  },
  {
    number: 'PROJECT 08',
    name: 'ISAI',
    url: 'https://isaiiiii.vercel.app/',
    displayUrl: 'isaiiiii.vercel.app',
    category: 'Café & Hospitality Website',
    previewImage: '/previews/isai.webp',
    monogram: 'IS',
    tone: '#422F23',
    layoutNote: 'Atmospheric Hospitality Web',
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    rank: 'FIRST PRIZE',
    event: "InnoClash '26 International Hackathon",
    institution: 'Rajalakshmi Institute of Technology',
    project: 'AI-Powered Phishing Detection System.',
  },
  {
    rank: 'THIRD PRIZE',
    event: 'Innovators Day — Hardware Category',
    institution: 'Anand Institute of Higher Technology',
    project: 'AI-Powered Smart Blind Stick.',
  },
];

export const HACKATHONS_AND_WORKSHOPS: string[] = [
  "InnoFusion '26 — SRM Institute of Science and Technology, Kattankulathur.",
  'Innovate-X Hackathon — SSN College of Engineering.',
  "Cyber Guardians '26 — Vel Tech Multi Tech.",
  'Tech SQL Workshop — Imarticus Learning.',
  "Innovators Day '25 — Anand Institute of Higher Technology.",
];

export const EDUCATION: EducationItem[] = [
  {
    institution: 'ANAND INSTITUTE OF HIGHER TECHNOLOGY',
    degree: 'Bachelor of Engineering — Computer Science and Engineering.',
    score: 'CGPA: 8.0/10.',
    period: 'Expected Graduation: 2027.',
    location: 'Chennai, India.',
  },
  {
    institution: 'BROTHERHOOD MATRIC HIGHER SECONDARY SCHOOL',
    degree: 'Higher Secondary Education.',
    score: 'Percentage: 79%.',
    period: '2021 – 2023.',
  },
];

export const CERTIFICATIONS: string[] = [
  'Full Stack Development Internship — Divine Technologies.',
  'Embedded Systems & IoT Internship — Dominova.',
];

export const CONTACT_INFO = {
  name: 'SANJAY R',
  location: 'Chennai, India',
  phone: '+91 7200809026',
  phoneHref: 'tel:+917200809026',
  email: 'sanjayramesh3524@gmail.com',
  emailHref: 'mailto:sanjayramesh3524@gmail.com',
  github: 'https://github.com/Sanjay2k06',
  linkedin: 'https://linkedin.com/in/sanjay-ramesh',
};
