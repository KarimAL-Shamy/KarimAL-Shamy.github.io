/**
 * @file portfolio-data.js
 * @description Single Source of Truth for Karim Hassan's portfolio content.
 * All structures are deeply frozen to enforce immutability across UI views.
 */

function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    Object.keys(obj).forEach((key) => deepFreeze(obj[key]));
  }
  return obj;
}

export const PORTFOLIO_DATA = deepFreeze({
  profile: {
    name: 'Karim Hassan',
    shortName: 'Karim',
    role: 'Computer Engineering Student',
    university: 'Memorial University of Newfoundland',
    degree: 'Bachelor of Engineering (B.Eng.)',
    major: 'Major in Computer Engineering (Co-op Program)',
    faculty: 'Faculty of Engineering and Applied Science',
    location: "St. John's, NL",
    availability: 'Actively Seeking Winter 2027 Co-op',
    availabilityDetail: 'Available for Winter 2027 Co-op / Internship Roles — Open to Relocation & Remote',
    greetings: ['Hey There!', 'Hello!', 'Bonjour!', 'السلام عليكم!\u200F'],
    avatar: 'img/me.png',
    logo: 'img/kh-logo.svg',
    wavingHand: 'img/waving-hand.svg',
    resumeUrl: 'Resume/Resume_Karim.pdf',
    email: 'Kshassan@mun.ca',
    linkedin: 'https://www.linkedin.com/in/karim-hassan-ab6860188/',
    github: 'https://github.com/KarimAL-Shamy',
    bioLead:
      'A Computer Engineering student with hands-on experience across cloud data warehousing, full-stack software architecture, and embedded robotics.',
    highlights: [
      { label: 'Memorial University', href: '#education', icon: 'school' },
      { label: 'IEEEXtreme Top 40', href: '#education', icon: 'award' },
      { label: '4 Co-op Terms', href: '#experience', icon: 'briefcase' }
    ]
  },

  traits: [
    {
      title: 'Fast-Learner',
      description: 'Self-motivated, fast learner, and excels working under pressure.',
      icon: 'speed'
    },
    {
      title: 'Problem-Solving',
      description: 'Strong analytical, mathematical, and algorithmic reasoning.',
      icon: 'search'
    },
    {
      title: 'Leadership',
      description: 'Team lead experience, detail-oriented, and clear communicator.',
      icon: 'bulb'
    },
    {
      title: 'Dynamic',
      description: 'Versatile across data engineering, full-stack web, and embedded systems.',
      icon: 'chart'
    }
  ],

  skillFilters: [
    { id: 'all', label: 'All' },
    { id: 'lang', label: 'Languages' },
    { id: 'data', label: 'Cloud & Data' },
    { id: 'web', label: 'Web & UI' },
    { id: 'tools', label: 'Tools & Embedded' }
  ],

  coreSkills: [
    { name: 'Python', level: 'Advanced', percent: 85, categories: ['lang', 'data', 'tools'] },
    { name: 'SQL / MySQL', level: 'Advanced', percent: 80, categories: ['lang', 'data'] },
    { name: 'C / C++', level: 'Proficient', percent: 75, categories: ['lang', 'tools'] },
    { name: 'JavaScript', level: 'Proficient', percent: 75, categories: ['lang', 'web'] },
    { name: 'HTML5 / CSS3', level: 'Proficient', percent: 75, categories: ['web'] },
    { name: 'Node.js', level: 'Proficient', percent: 70, categories: ['web', 'data'] },
    { name: 'Java', level: 'Proficient', percent: 70, categories: ['lang'] },
    { name: 'React.js', level: 'Proficient', percent: 65, categories: ['web'] },
    { name: 'AWS Cloud', level: 'Skilled', percent: 65, categories: ['data', 'tools'] }
  ],

  techStack: [
    {
      title: 'Programming Languages',
      icon: 'code',
      items: [
        { name: 'Python', category: 'lang', iconClass: 'devicon-python-plain colored' },
        { name: 'SQL', category: 'lang', iconClass: 'devicon-sqldeveloper-plain colored' },
        { name: 'C / C++', category: 'lang', iconClass: 'devicon-cplusplus-plain colored' },
        { name: 'Java', category: 'lang', iconClass: 'devicon-java-plain colored' },
        { name: 'JavaScript', category: 'lang', iconClass: 'devicon-javascript-plain colored' },
        { name: 'TypeScript', category: 'lang', iconClass: 'devicon-typescript-plain colored' },
        { name: 'HTML5 / CSS3', category: 'lang', iconClass: 'devicon-html5-plain colored' },
        { name: 'PHP', category: 'lang', iconClass: 'devicon-php-plain colored' },
        { name: 'Assembly', category: 'lang', iconClass: 'devicon-embeddedc-plain colored' },
        { name: 'MATLAB', category: 'lang', iconClass: 'devicon-matlab-plain colored' },
        { name: 'LaTeX', category: 'lang', iconClass: 'devicon-latex-plain colored' },
        { name: 'Visual Basic', category: 'lang', iconClass: 'devicon-visualstudio-plain colored' }
      ]
    },
    {
      title: 'Cloud & Databases',
      icon: 'layers',
      items: [
        { name: 'Azure SQL', category: 'data', iconClass: 'devicon-azuresqldatabase-plain colored' },
        { name: 'Azure Data Warehouse', category: 'data', iconClass: 'devicon-azure-plain colored' },
        { name: 'AWS S3', category: 'data', iconClass: 'devicon-amazonwebservices-plain colored' },
        { name: 'AWS Lambda', category: 'data', iconClass: 'devicon-amazonwebservices-plain colored' },
        { name: 'AWS API Gateway', category: 'data', iconClass: 'devicon-amazonwebservices-plain colored' },
        { name: 'MySQL', category: 'data', iconClass: 'devicon-mysql-plain colored' },
        { name: 'MongoDB', category: 'data', iconClass: 'devicon-mongodb-plain colored' },
        { name: 'Power BI', category: 'data', iconClass: 'fas fa-chart-bar' },
        { name: 'ETL Pipelines', category: 'data', iconClass: 'fas fa-stream' },
        { name: 'RESTful APIs', category: 'data', iconClass: 'devicon-fastapi-plain colored' },
        { name: 'DaaS Architecture', category: 'data', iconClass: 'fas fa-server' }
      ]
    },
    {
      title: 'Frameworks & ML',
      icon: 'brain',
      items: [
        { name: 'Node.js', category: 'web', iconClass: 'devicon-nodejs-plain colored' },
        { name: 'Express', category: 'web', iconClass: 'devicon-express-original colored' },
        { name: 'React.js', category: 'web', iconClass: 'devicon-react-original colored' },
        { name: 'Material-UI', category: 'web', iconClass: 'devicon-materialui-plain colored' },
        { name: 'Bootstrap', category: 'web', iconClass: 'devicon-bootstrap-plain colored' },
        { name: 'TensorFlow', category: 'data', iconClass: 'devicon-tensorflow-original colored' },
        { name: 'NumPy', category: 'data', iconClass: 'devicon-numpy-plain colored' },
        { name: 'SciPy', category: 'data', iconClass: 'fas fa-atom' },
        { name: 'Pandas', category: 'data', iconClass: 'devicon-pandas-plain colored' },
        { name: 'Matplotlib', category: 'data', iconClass: 'devicon-matplotlib-plain colored' },
        { name: 'Computer Vision', category: 'data', iconClass: 'devicon-opencv-plain colored' }
      ]
    },
    {
      title: 'Developer Tools & OS',
      icon: 'wrench',
      items: [
        { name: 'Git / GitHub', category: 'tools', iconClass: 'devicon-git-plain colored' },
        { name: 'Linux / Unix', category: 'tools', iconClass: 'devicon-linux-plain colored' },
        { name: 'macOS', category: 'tools', iconClass: 'devicon-apple-original colored' },
        { name: 'Windows', category: 'tools', iconClass: 'devicon-windows11-original colored' },
        { name: 'Postman', category: 'tools', iconClass: 'devicon-postman-plain colored' },
        { name: 'Jira', category: 'tools', iconClass: 'devicon-jira-plain colored' },
        { name: 'Bitbucket', category: 'tools', iconClass: 'devicon-bitbucket-original colored' },
        { name: 'VMware', category: 'tools', iconClass: 'fas fa-desktop' },
        { name: 'AutoCAD', category: 'tools', iconClass: 'fas fa-drafting-compass' }
      ]
    },
    {
      title: 'Embedded & Hardware',
      icon: 'chip',
      items: [
        { name: 'Arduino', category: 'tools', iconClass: 'devicon-arduino-plain colored' },
        { name: 'ATmega Microcontrollers', category: 'tools', iconClass: 'fas fa-microchip' },
        { name: 'SPI / I2C / CANBus', category: 'tools', iconClass: 'fas fa-project-diagram' },
        { name: 'UDP / TCP Protocols', category: 'tools', iconClass: 'fas fa-exchange-alt' },
        { name: 'IR Beacons & Sensors', category: 'tools', iconClass: 'fas fa-satellite-dish' }
      ]
    }
  ],

  education: {
    institution: 'Memorial University of Newfoundland',
    url: 'https://www.mun.ca/',
    crest: 'img/mun-logo.png',
    degree: 'Bachelor of Engineering (B.Eng.)',
    location: "St. John's, NL",
    honors: 'IEEEXtreme Top 40',
    bullets: [
      'Major in Computer Engineering (Co-op Program)',
      'Faculty of Engineering and Applied Science',
      'IEEEXtreme: Finished within the top 40 teams nationally in the IEEE 24-hour programming competition'
    ]
  },

  projectFilters: [
    { id: 'all', label: 'All' },
    { id: 'web', label: 'Web & Algorithms' },
    { id: 'python', label: 'Python & Embedded' },
    { id: 'java', label: 'Java' }
  ],

  projects: [
    {
      id: 'pathfinding',
      title: 'Pathfinding & Search Visualizer',
      shortTitle: 'Pathfinding Visualizer',
      categoryLabel: 'Artificial Intelligence',
      filterGroup: 'web',
      featured: true,
      summary:
        'Interactive grid pathfinding animator showcasing A* Search and BFS with multi-sized agents, heuristics, and terrain constraints.',
      tag: 'Artificial Intelligence & Heuristic Search',
      tags: ['JavaScript', 'A* Search', 'BFS', 'Algorithms'],
      language: 'JavaScript',
      langColor: '#f7df1e',
      thumb: 'img/thumb-pathfinding-window.png',
      slides: [
        'img/slides/pathfinding-0.jpg',
        'img/slides/pathfinding-1.jpg',
        'img/slides/pathfinding-2.jpg'
      ],
      slideFit: 'cover',
      demoUrl: 'projects/pathfinding/index.html',
      codeUrl: 'https://github.com/KarimAL-Shamy',
      visitUrl: 'projects/pathfinding/index.html',
      visitLabel: 'Launch visualizer',
      bullets: [
        'Interactive grid pathfinding animator showcasing A* Search and Breadth-First Search (BFS) algorithms.',
        'Multi-size agent footprint navigation (1x1, 2x2, 3x3) with precomputed cardinal sector connectivity and corner-cutting avoidance.',
        'Supports diverse environments (caves, mazes, open terrain), customizable legal actions (4-way / 8-way), heuristic functions (Manhattan, Euclidean, Octile), and real-time execution metrics.'
      ]
    },
    {
      id: 'sorting',
      title: 'Sorting Visualizer',
      shortTitle: 'Sorting Visualizer',
      categoryLabel: 'Web Application',
      filterGroup: 'web',
      featured: false,
      summary:
        'Interactive algorithm animator demonstrating real-time comparisons, array swaps, and computational time complexities.',
      tag: 'Web-Based Algorithm Animation Tool',
      tags: ['JavaScript', 'ES Modules', 'Algorithms'],
      language: 'JavaScript',
      langColor: '#f7df1e',
      thumb: 'img/thumb-sorting-window.png',
      slides: [
        'img/slides/sorting-0.jpg',
        'img/slides/sorting-1.jpg',
        'img/slides/sorting-2.jpg'
      ],
      slideFit: 'cover',
      demoUrl: 'projects/sorting/index.html',
      codeUrl: 'https://github.com/KarimAL-Shamy/Sorting-Visualizer',
      visitUrl: 'projects/sorting/index.html',
      visitLabel: 'Launch visualizer',
      bullets: [
        'Interactive web visualization tool for Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort, and Heap Sort.',
        'Demonstrates real-time algorithmic execution, comparisons, array writes, and time complexity telemetry.',
        'Responsive controls to pause/resume, adjust array sizes, change speed live, and shuffle datasets.'
      ]
    },
    {
      id: 'clock',
      title: 'Dynamic Mathematical Clock',
      shortTitle: 'Dynamic Clock',
      categoryLabel: 'Creative Computing',
      filterGroup: 'web',
      featured: false,
      summary:
        'Algorithmic canvas clock animating trigonometric polar-coordinate arcs and continuous time trajectories.',
      tag: 'Creative Computing & Mathematics',
      tags: ['Canvas2D', 'Trigonometry', 'JavaScript'],
      language: 'JavaScript',
      langColor: '#f7df1e',
      thumb: 'img/thumb-clock-window.png',
      slides: [
        'img/slides/clock-0.jpg',
        'img/slides/clock-1.jpg',
        'img/slides/clock-2.jpg'
      ],
      slideFit: 'contain',
      demoUrl: 'projects/clock/index.html',
      codeUrl: 'https://github.com/KarimAL-Shamy/Dynamic-Mathematical-Clock',
      visitUrl: 'projects/clock/index.html',
      visitLabel: 'Open live clock',
      bullets: [
        'Zero-dependency HiDPI Canvas2D clock built with polar-coordinate geometry.',
        'Animates continuous smooth radial arcs for hours, minutes, seconds, and milliseconds with live degree readouts.',
        'Includes 12/24-hour toggle, angle freeze inspection, and responsive retina scaling.'
      ]
    },
    {
      id: 'tictactoe',
      title: 'Tic Tac Toe GUI Game',
      shortTitle: 'Tic Tac Toe',
      categoryLabel: 'Desktop & Web Game',
      filterGroup: 'java',
      featured: false,
      summary:
        'Object-oriented game built with clean decoupled logic, local 2-player mode, and an unbeatable Minimax AI opponent.',
      tag: 'OOP Game Architecture & Minimax AI',
      tags: ['Java', 'Swing GUI', 'Minimax AI'],
      language: 'Java',
      langColor: '#e76f00',
      thumb: 'img/thumb-tictactoe-window.png',
      slides: [
        'img/slides/tictactoe-0.jpg',
        'img/slides/tictactoe-1.jpg',
        'img/slides/tictactoe-2.jpg'
      ],
      slideFit: 'cover',
      demoUrl: 'projects/tictactoe/index.html',
      codeUrl: 'https://github.com/KarimAL-Shamy/Tic-Tac-Toe-Java',
      visitUrl: 'projects/tictactoe/index.html',
      visitLabel: 'Play web demo',
      bullets: [
        'Interactive desktop game originally built in Java with Swing, paired with a clean modular web edition.',
        'Supports both local 2-player matches and an unbeatable Minimax AI opponent with real-time score tracking.',
        'Structured with clean object-oriented architecture and full keyboard accessibility.'
      ]
    },
    {
      id: 'easternedge',
      title: 'Eastern Edge Robotics ROV',
      shortTitle: 'Eastern Edge Robotics',
      categoryLabel: 'Robotics & Embedded',
      filterGroup: 'python',
      featured: false,
      summary:
        'Competition sub-marine ROV control GUI and embedded communication protocols for real-time telemetry.',
      tag: 'Sub-Marine Robot & Embedded Control',
      tags: ['Python', 'C++', 'Arduino'],
      language: 'Python',
      langColor: '#3572a5',
      thumb: 'img/thumb-easternedge-window.png',
      slides: [],
      slideFit: 'cover',
      demoUrl: null,
      codeUrl: null,
      visitUrl: 'https://www.easternedgerobotics.com/',
      visitLabel: 'Visit team site',
      bullets: [
        'Developed embedded system communication protocols on Arduino microcontrollers using Python and C++.',
        'Implemented the mission-critical control GUI for the Remotely Operated Vehicle (ROV) to enable real-time operator navigation and sensor telemetry.'
      ]
    },
    {
      id: 'hyperloop',
      title: 'Paradigm Hyperloop Pod',
      shortTitle: 'Paradigm Hyperloop',
      categoryLabel: 'High-Speed Transit',
      filterGroup: 'python',
      featured: false,
      summary:
        'Object-oriented embedded architecture and sensor communication drivers for a high-speed transit pod.',
      tag: 'High-Speed Transportation & Embedded Systems',
      tags: ['Embedded C++', 'CANBus', 'Telemetry'],
      language: 'C++',
      langColor: '#f34b7d',
      thumb: 'img/thumb-hyperloop-window.png',
      slides: [],
      slideFit: 'cover',
      demoUrl: null,
      codeUrl: null,
      visitUrl: 'https://munparadigm.com/',
      visitLabel: 'Visit team site',
      bullets: [
        "Architected an object-oriented codebase for the vehicle's embedded systems.",
        'Wrote drivers for custom PCBs using SPI, I2C, CANBus, and UDP.',
        'Developed a Python tool to automate uploading and organizing testing data on the cloud.',
        'Utilized SciPy to calculate aerodynamic properties in real time to reduce runtime.'
      ]
    }
  ],

  experience: [
    {
      id: 'crashbay',
      company: 'CrashBay',
      role: 'Data Engineer',
      badge: 'Current Co-op',
      period: 'May 2025 – Present',
      location: 'Ottawa, ON',
      logo: 'img/logo-crashbay.jpg',
      accent: '#2563eb',
      tags: ['Azure SQL', 'Cloud DW', 'Power BI', 'ETL Pipelines', 'RESTful APIs', 'Python'],
      bullets: [
        'Engineered a centralized Azure SQL data warehouse by designing API-driven ETL data mapping from multiple operating systems, powering real-time visualization in Power BI.',
        'Automated end-to-end data extraction pipelines to continuously feed structured claims and financial data to external AI vendor APIs, eliminating manual reporting bottlenecks.',
        'Designed and implemented new SQL schemas, including UAT environments, to support data integration, testing, and analytics workflows across systems.',
        'Developed data transformations to sanitize multi-regional financial records, normalizing and resolving cross-table structural anomalies.',
        'Migrated and enriched historical records from Google Sheets into Azure data warehouse, appending geospatial attributes (lat, long, Google Place ID).'
      ]
    },
    {
      id: 'irving',
      company: 'J.D. Irving',
      role: 'Programmer Analyst',
      badge: null,
      period: 'Dec 2021 – Apr 2022',
      location: 'Moncton, NB',
      logo: 'img/logo-irving.jpg',
      logoPadding: true,
      accent: '#0f766e',
      tags: ['Node.js', 'TypeScript', 'REST APIs', 'MongoDB', 'Material-UI', 'DaaS Platform'],
      bullets: [
        'Analyzed paper mills data to enhance efficiency and reduce downtime by 10%.',
        'Designed, implemented, and managed organizational data strategy, developing software and analytic solutions across the organization.',
        'Developed Data as a Service (DaaS) platform with Node.js, TypeScript, and REST APIs to provide streamlined access to company data.',
        'Created data-driven web applications and dashboards with Node.js, TypeScript, MongoDB, and Material-UI.'
      ]
    },
    {
      id: 'stemworld',
      company: 'STEMWorld',
      role: 'Software Developer & Team Lead',
      badge: null,
      period: 'May 2021 – Aug 2021',
      location: 'Ottawa, ON',
      logo: 'img/logo-stemworld.png',
      accent: '#d97706',
      tags: ['C & Assembly', 'ATmega Microcontrollers', 'TensorFlow', 'Pandas / NumPy', 'MySQL', 'Bootstrap'],
      bullets: [
        'Built end-to-end robotic kits on ATmega microcontrollers using C & Assembly.',
        'Developed web registration system and structured MySQL database connection architecture.',
        "Planned, designed, and developed machine vision model for a mobile adaptation of Google's Quick Draw game using Node.js, Bootstrap, REST API, JS, HTML, and CSS.",
        'Trained and evaluated deep learning models in Python using TensorFlow, NumPy, Matplotlib, and Pandas.'
      ]
    },
    {
      id: 'marine',
      company: 'Marine Institute',
      role: 'Data Analyst',
      badge: null,
      period: 'Sep 2020 – Dec 2020',
      location: "St. John's, NL",
      logo: 'img/logo-marine.jpg',
      accent: '#0369a1',
      tags: ['Python', 'AutoCAD', 'IR Beacons', 'Spatial Data Analytics'],
      bullets: [
        'Developed Python code to combine and analyze 3 distinct datasets tracking passenger behavior patterns during emergency ship evacuations.',
        'Extracted spatial distances between IR beacons using AutoCAD to build a comprehensive analytics database.'
      ]
    }
  ],

  certificates: [
    {
      title: 'Python 3',
      course: 'Python 3 Tutorial Course',
      issuer: 'SoloLearn',
      date: 'Jan 12, 2020',
      fullDate: 'January 12, 2020',
      image: 'img/certificates/Python.jpg',
      tags: ['Python', 'Algorithms', 'Data Structures']
    },
    {
      title: 'C++',
      course: 'C++ Tutorial Course',
      issuer: 'SoloLearn',
      date: 'Nov 1, 2019',
      fullDate: 'November 1, 2019',
      image: 'img/certificates/C++.jpg',
      tags: ['C++', 'OOP', 'Memory Mgmt']
    },
    {
      title: 'Java',
      course: 'Java Tutorial Course',
      issuer: 'SoloLearn',
      date: 'Jan 12, 2020',
      fullDate: 'January 12, 2020',
      image: 'img/certificates/Java.jpg',
      tags: ['Java', 'OOP', 'Collections']
    },
    {
      title: 'C',
      course: 'C Tutorial Course',
      issuer: 'SoloLearn',
      date: 'Jan 13, 2020',
      fullDate: 'January 13, 2020',
      image: 'img/certificates/C.jpg',
      tags: ['C', 'Systems', 'Pointers']
    },
    {
      title: 'C#',
      course: 'C# Tutorial Course',
      issuer: 'SoloLearn',
      date: 'Jan 13, 2020',
      fullDate: 'January 13, 2020',
      image: 'img/certificates/Csharp.jpg',
      tags: ['C#', '.NET', 'OOP']
    },
    {
      title: 'JavaScript',
      course: 'JavaScript Tutorial Course',
      issuer: 'SoloLearn',
      date: 'Jan 1, 2020',
      fullDate: 'January 1, 2020',
      image: 'img/certificates/JavaScript.jpg',
      tags: ['JavaScript', 'ES6', 'DOM']
    },
    {
      title: 'HTML5',
      course: 'HTML Fundamentals Course',
      issuer: 'SoloLearn',
      date: 'Jan 1, 2020',
      fullDate: 'January 1, 2020',
      image: 'img/certificates/HTML.jpg',
      tags: ['HTML5', 'Semantic Web', 'CSS']
    },
    {
      title: 'PHP',
      course: 'PHP Tutorial Course',
      issuer: 'SoloLearn',
      date: 'Dec 31, 2019',
      fullDate: 'December 31, 2019',
      image: 'img/certificates/PHP.jpg',
      tags: ['PHP', 'Backend', 'Web Services']
    }
  ]
});
