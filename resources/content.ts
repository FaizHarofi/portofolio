import type { About, Blog, Gallery, Home, Newsletter, Person, Social, Work } from '@/types';

const person: Person = {
  firstName: 'Fairuz Dzikri',
  lastName: 'Harofi',
  name: 'Fairuz Dzikri Harofi',
  role: 'Design Engineer',
  avatar: 'https://github.com/FaizHarofi.png',
  email: 'example@gmail.com',
  location: 'Asia/Jakarta',
  languages: ['English', 'Bahasa'],
  locale: 'en',
};

const newsletter: Newsletter = {
  display: false,
  title: `Subscribe to ${person.firstName}'s Newsletter`,
  description: 'Notes about creativity and engineering',
};

const social: Social = [
  {
    name: 'GitHub',
    icon: 'github',
    link: 'https://github.com/FaizHarofi',
    essential: true,
  },
  {
    name: 'LinkedIn',
    icon: 'linkedin',
    link: 'https://www.linkedin.com',
    essential: true,
  },
  {
    name: 'Email',
    icon: 'email',
    link: `mailto:${person.email}`,
    essential: true,
  },
];

const home: Home = {
  path: '/',
  image: '',
  label: 'Home',
  title: `${person.name} — MyPortofolio`,
  description: `Portfolio website showcasing my work as a ${person.role}`,
  headline: 'Creating with code. Small details matter.',
  featured: {
    display: false,
    title: '',
  },
  subline: `I'm ${person.firstName}, a ${person.role.toLowerCase()} based in Jakarta, crafting clean digital interfaces and web applications.`,
  flipSentences: [
    'Creating with code. Small details matter.',
    'Design Engineer',
    'Frontend & Full-Stack Builder',
    'Researching and building',
  ],
  github: {
    display: true,
    username: '',
  },
  recentWindowDays: 7,
};

const about: About = {
  path: '/about',
  label: 'About',
  title: `About – ${person.name}`,
  description: `Meet ${person.name}, ${person.role} from Jakarta`,
  socials: [
    {
      name: 'GitHub',
      icon: 'github',
      link: 'https://github.com/FaizHarofi',
    },
    {
      name: 'LinkedIn',
      icon: 'linkedin',
      link: 'https://www.linkedin.com',
    },
  ],
  tableOfContent: {
    display: true,
    subItems: false,
  },
  avatar: {
    display: true,
  },
  calendar: {
    display: false,
    link: '',
  },
  intro: {
    display: true,
    description: `${person.firstName} is a Jakarta-based ${person.role.toLowerCase()} with a passion for transforming complex challenges into simple, elegant digital experiences. His work spans web interfaces, full-stack engineering, and thoughtful motion design.`,
  },
  work: {
    display: true,
    experiences: [],
  },
  studies: {
    display: true,
    institutions: [],
  },
  technical: {
    display: true,
    skills: [],
  },
  achievements: {
    display: true,
    items: [],
  },
};

const blog: Blog = {
  path: '/blog',
  label: 'Blog',
  title: 'Writing about design and tech...',
  description: `Read what ${person.name} has been up to recently`,
};

const work: Work = {
  path: '/project',
  label: 'Projects',
  title: `Projects – ${person.name}`,
  description: `Design and dev projects by ${person.name}`,
};

const gallery: Gallery = {
  path: '/gallery',
  label: 'Gallery',
  title: `Gallery – ${person.name}`,
  description: `A photo and video collection by ${person.name}`,
  images: [],
};

export { person, social, newsletter, home, about, blog, work, gallery };
