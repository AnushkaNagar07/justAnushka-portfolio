/**
 * Centralized Portfolio Configuration for Anushka Nagar
 * ---------------------------------------------------------------------------
 * HOW TO UPDATE THIS FILE:
 * - Edit text values between quotes to update headings, bio, and links.
 * - Optional academic/personal fields left empty ("") are automatically hidden
 *   from the public website until you add real values.
 * - Do not remove property names; keep the structure intact.
 */

export const PORTFOLIO_DATA = {
  meta: {
    pageTitle: 'Anushka Nagar | Portfolio',
    metaDescription:
      'Portfolio of Anushka Nagar, a Computer Science and Engineering undergraduate specializing in Artificial Intelligence and Machine Learning, showcasing her skills, projects, coding journey, and interests.',
  },

  identity: {
    brandName: 'justAnushka',
    brandDot: '.',
    fullName: 'Anushka Nagar',
    roleLabel: 'B.Tech CSE · AI & ML',
    signatureCaptionTop: 'Anushka Nagar',
    signatureCaptionBottom: 'CSE Undergraduate · AI & ML',
    eyebrow: 'Personal Portfolio',
    introGreeting: "Hi, I'm Anushka Nagar.",
    introAcademic:
      'A sophomore pursuing B.Tech in Computer Science and Engineering, specializing in Artificial Intelligence and Machine Learning.',
    introSupporting:
      'I enjoy solving problems, exploring how technology works, and turning what I learn into things I can build.',
  },

  about: {
    eyebrow: '02 // Introduction',
    heading: 'About Me.',
    leadQuote:
      'Breaking down problems, experimenting with code, and learning how things work from the ground up.',
    paragraphs: [
      "I'm Anushka Nagar, a second-year Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning.",
      "I enjoy breaking down problems, experimenting with code, and understanding the logic behind how things work. I'm currently strengthening my programming fundamentals, exploring web development, and learning more about AI and machine learning.",
      "Outside of coding, you'll probably find me playing badminton, solving a Sudoku puzzle, or occasionally getting lost in a good book.",
    ],
    academic: {
      status: 'Second-year undergraduate (Sophomore)',
      degree: 'Bachelor of Technology (B.Tech)',
      branch: 'Computer Science and Engineering',
      specialization: 'Artificial Intelligence and Machine Learning',
      // ---------------------------------------------------------------------
      // OPTIONAL FIELDS — Leave as "" until you are ready to display them.
      // Empty fields are NEVER shown on the public portfolio.
      // ---------------------------------------------------------------------
      collegeName: '',     // Example: 'Your University Name'
      graduationYear: '',  // Example: '2029'
      cgpa: '',            // Example: '9.0 / 10'
      resumeUrl: '',       // Example: '/assets/Anushka_Nagar_Resume.pdf'
    },
    // Optional future sections — remain hidden while arrays are empty.
    certifications: [],
    achievements: [],
  },

  /**
   * TECHNICAL SKILLS
   * Add or remove items inside each category's `items` array.
   * Each `icon` key maps to a lightweight inline SVG in `src/modules/icons.js`.
   * Available built-in icons: 'cpp', 'python', 'c', 'mysql', 'html', 'css', 'code'
   */
  skills: {
    eyebrow: '03 // Toolkit',
    heading: 'Technical Skills.',
    subtitle:
      'Core languages, database fundamentals, and web technologies I work with as I continue building and learning.',
    categories: [
      {
        id: 'languages',
        index: '01',
        title: 'Programming Languages',
        items: [
          { name: 'C++', icon: 'cpp', note: 'Problem solving & core logic' },
          { name: 'Python', icon: 'python', note: 'Scripting & AI/ML foundations' },
          { name: 'C', icon: 'c', note: 'Programming fundamentals' },
        ],
      },
      {
        id: 'database',
        index: '02',
        title: 'Database',
        items: [
          { name: 'MySQL', icon: 'mysql', note: 'Relational queries & schema design' },
        ],
      },
      {
        id: 'web',
        index: '03',
        title: 'Web Technologies',
        items: [
          { name: 'HTML', icon: 'html', note: 'Semantic document structure' },
          { name: 'CSS', icon: 'css', note: 'Responsive styling & layout' },
        ],
      },
    ],
  },

  /**
   * HOBBIES & INTERESTS
   * Strictly authentic interests outside coding.
   */
  hobbies: {
    eyebrow: '06 // Beyond Code',
    heading: 'Hobbies & Interests.',
    subtitle:
      'A few things that keep me balanced, curious, and energized away from the terminal.',
    items: [
      {
        id: 'badminton',
        index: '01',
        title: 'Badminton',
        icon: 'badminton',
        description:
          'A little competition, a lot of movement, and a great way to take a break from screens.',
        accent: 'sky',
      },
      {
        id: 'sudoku',
        index: '02',
        title: 'Sudoku',
        icon: 'sudoku',
        description:
          "Apparently, solving problems during coding sessions isn't enough. I like solving them in little 9×9 grids too.",
        accent: 'blue',
      },
      {
        id: 'reading',
        index: '03',
        title: 'Occasional Reading',
        icon: 'reading',
        description:
          'An occasional reader who enjoys getting lost in a good book whenever the right one comes along.',
        accent: 'pink',
      },
    ],
  },

  /**
   * CONTACT & SOCIAL LINKS
   * Exact URLs — double-check hyphens and zeros before changing.
   * - LinkedIn contains TWO consecutive hyphens: anushka--nagar
   * - CodeChef contains the digit zero: wh0_mee
   */
  contact: {
    eyebrow: '07 // Get In Touch',
    heading: "Let's Connect",
    supporting:
      "Have an idea, an opportunity, or simply want to say hello? I'd love to hear from you.",
    email: 'nagar.anushka07@gmail.com',
    mailtoUrl: 'mailto:nagar.anushka07@gmail.com',
    linkedinUrl: 'https://www.linkedin.com/in/anushka--nagar/',
    linkedinLabel: 'linkedin.com/in/anushka--nagar',
    githubUrl: 'https://github.com/AnushkaNagar07',
    githubLabel: 'github.com/AnushkaNagar07',
  },

  socialLinks: {
    github: 'https://github.com/AnushkaNagar07',
    linkedin: 'https://www.linkedin.com/in/anushka--nagar/',
    leetcode: 'https://leetcode.com/u/AnushkaNagar07/',
    codechef: 'https://www.codechef.com/users/wh0_mee',
    codolio: 'https://codolio.com/profile/anushkaNagar',
    email: 'nagar.anushka07@gmail.com',
  },
};
