/**
 * Centralized Projects Configuration
 * ---------------------------------------------------------------------------
 * HOW TO ADD A NEW PROJECT:
 * 1. Copy the template object below and paste it inside the `projects` array.
 * 2. Give it a unique `id` (e.g. 1, 2, 3...).
 * 3. Fill in:
 *    - `title`: Project name
 *    - `description`: Short summary shown on the project card
 *    - `detailedDescription`: Longer write-up shown inside the project modal
 *    - `technologies`: Array of technology tags (e.g. ['Python', 'MySQL'])
 *    - `image`: Screenshot path after uploading to `public/assets/projects/`
 *               (Example: '/assets/projects/my-project.png'). Leave '' for
 *               a design-consistent placeholder.
 *    - `githubUrl`: Full GitHub repository URL (optional; button hides if '')
 *    - `liveUrl`: Full live demo / website URL (optional; button hides if '')
 *    - `status`: Optional label such as 'Completed' or 'In Development'
 *    - `featured`: Set `true` to highlight the project
 *    - `published`: Set `true` to show the project publicly!
 *                   Entries with `published: false` remain hidden.
 *
 * You do NOT need to edit index.html or any layout code to add projects.
 */

export const PROJECTS_META = {
  eyebrow: '05 // Selected Work',
  heading: 'Projects.',
  subtitle:
    'Selected builds combining interactive interfaces, AI-driven workflows, and full-stack architecture.',
  emptyTitle: 'Projects coming soon',
  emptyDescription:
    "I'm currently building and polishing projects to share here. In the meantime, you can explore my profile and updates on GitHub.",
  githubProfileUrl: 'https://github.com/AnushkaNagar07',
  githubProfileLabel: 'Visit GitHub Profile',
};

export const projects = [
  {
    id: 1,
    title: 'Split Reality',
    description:
      'An AI-powered storytelling platform that transforms everyday "what if" scenarios into interactive alternate realities through immersive 3D environments, branching narratives, and user-driven decisions.',
    detailedDescription:
      'One moment, infinite realities. An AI-powered interactive storytelling platform that lets users explore the "what ifs" of their lives. Through immersive 3D crossroads, branching narratives, and meaningful decisions, users can discover how a single choice could lead to entirely different realities. The platform combines AI-generated storytelling with interactive 3D environments, allowing users to explore alternative scenarios and shape evolving storylines through their decisions.',
    technologies: [
      'React',
      'TypeScript',
      'Three.js',
      'React Three Fiber',
      'Tailwind CSS',
      'Gemini API',
      'Supabase',
    ],
    image: '',
    githubUrl: 'https://github.com/AnushkaNagar07/SplitReality',
    liveUrl: 'https://split-reality-bice.vercel.app/',
    status: 'Live',
    featured: true,
    published: true,
  },
  {
    id: 2,
    title: 'NUKKAD',
    description:
      'A hyperlocal marketplace connecting customers with nearby street vendors and small businesses through real-time product discovery, voice-assisted interactions, and dedicated customer and vendor portals.',
    detailedDescription:
      'Bringing local markets closer to you. A hyperlocal marketplace designed to connect customers with nearby street vendors and small businesses. NUKKAD makes local shopping more accessible through real-time product discovery, voice-assisted interactions, and dedicated customer and vendor portals. The platform helps customers discover nearby products while enabling vendors to manage their inventory, pricing, and orders through a digital storefront.',
    technologies: [
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Express',
      'Gemini API',
      'Vite',
    ],
    image: '',
    githubUrl: 'https://github.com/Printmyname07/NUKKAD',
    liveUrl: 'https://nukkad-tau.vercel.app/',
    status: 'Live',
    featured: true,
    published: true,
  },
];
