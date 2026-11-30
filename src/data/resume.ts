export interface Project {
  name: string;
  role?: string;
  link?: string;
  points: string[];
}

export interface Job {
  company: string;
  title: string;
  period: string;
  place: string;
  note?: string;
  projects: Project[];
}

export const EXPERIENCE: Job[] = [
  {
    company: 'Viettel Semi',
    title: 'Senior Software Engineer',
    period: 'Aug 2026 – Present',
    place: 'Hanoi, Vietnam · On-site',
    projects: [],
  },
  {
    company: 'LG Electronics',
    title: 'Senior Research Engineer',
    period: 'Dec 2023 – Aug 2026',
    place: 'Vietnam · On-site — Seoul (Apr–Aug 2024) & Changwon, Korea',
    projects: [
      {
        name: 'LG Dryer & LG Washing Machine',
        points: [
          'Developed and maintained embedded software in mass-production consumer products.',
          'Led codebase refactoring using a new programming language — faster feature development and OTA update speed, reduced defect rate, lower testing & deployment costs.',
          'Full development lifecycle: requirement analysis → implementation → self-testing → debugging → QA/QC issue resolution.',
          'Collaborated closely with Korean and Vietnamese teams in a global R&D environment.',
          'Two on-site assignments in Seoul and Changwon (Korea) to support product delivery and cross-team integration.',
          "Proposed and provided the coding style guide for LG's script programming language.",
        ],
      },
    ],
  },
  {
    company: 'Lumi Home (Nhà Thông Minh Lumi)',
    title: 'Embedded Developer',
    period: 'Apr 2021 – Dec 2023',
    place: 'Vietnam · On-site',
    projects: [
      {
        name: 'Home Controller Premium',
        role: 'Project Manager & Lead Developer · team of 11',
        link: 'https://lumi.vn/san-pham/bo-dieu-khien-trung-tam-premium.htm',
        points: [
          "Core developer for Lumi's flagship smart home hub serving ~2000 endpoints / 450+ devices.",
          'Integrated Samsung Artik module (ARM) and SIMCOM 4G connectivity.',
          'Migrated the system to a microservice architecture.',
          'Developed the OTA firmware update system for feature delivery and customization.',
          'Fixed critical bugs and optimized performance for long-term stability.',
        ],
      },
      {
        name: 'AI Camera Hub',
        role: 'Developer',
        points: [
          'Built core features for an AI-powered security hub integrating cameras (Hikvision, Dahua) with IoT devices.',
          'Ported and customized a Linux-based OS on NanoPi R6S and Jetson Nano.',
          'Helped bring AI human & pet detection accuracy to ~97%, significantly reducing false alarms.',
          'Integrated detection results with smart home automation (lights, sirens, notifications).',
          'Image processing, streaming and AI software implementation; analysed and addressed eMMC device failures.',
        ],
      },
      {
        name: 'Home Controller',
        role: 'Developer',
        points: [
          'Developed and maintained embedded firmware for the smart home controller.',
          'Implemented automation rules, device scheduling, device binding and device group management.',
          'Researched a replacement solution after the mainboard reached end of life.',
          'Zigbee, Z-Wave and Bluetooth integration with cross-team collaboration.',
          'Contributed to debugging and resolving a kernel panic incident.',
        ],
      },
    ],
  },
];

export const EDUCATION = {
  school: 'Academy of Cryptography Techniques',
  degree: "Bachelor's degree, Information Technology",
  period: '2017 – 2023',
  grade: 'GPA 3.26',
  activities: [
    'Recipient of 7 university scholarships for academic excellence',
    'Vice Secretary of the Youth Union',
    'Class Representative',
  ],
};

export const CERTIFICATIONS = [
  { name: 'TOEIC 850 — Listening & Reading', issuer: 'IIG Vietnam', period: 'Sep 2026 – Sep 2028' },
];

export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['C', 'C++', 'Embedded C/C++', 'Python', 'Shell scripting'] },
  { group: 'Embedded & OS', items: ['Embedded Linux', 'Yocto Project', 'Buildroot', 'OpenWRT', 'Cross compilers', 'CMake', 'GPIO', 'Kernel debugging'] },
  { group: 'Connectivity', items: ['Zigbee', 'Z-Wave', 'Bluetooth', 'WiFi', 'LTE / 4G', 'MQTT', 'TCP/IP', 'REST', 'HTTPS', 'SSH'] },
  { group: 'Multimedia & AI', items: ['GStreamer', 'FFmpeg', 'RTSP', 'OpenCV'] },
  { group: 'Architecture & Data', items: ['Microservices', 'OTA systems', 'Design patterns', 'UML', 'JSON', 'SQLite', 'SQL / NoSQL'] },
  { group: 'Quality & Tools', items: ['Clean code', 'Secure coding', 'Unit testing', 'GDB', 'Git / GitLab', 'Docker', 'Jira', 'VS Code', 'CLion'] },
  { group: 'Ways of working', items: ['Scrum', 'Agile & Waterfall', 'Project management', 'English (TOEIC 850)'] },
];
