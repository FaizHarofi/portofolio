import { type Experience, experiences } from './experience';

export type User = {
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  location: string;
  timezone: string;
  domain: string;
  website?: string;
  description: string;
  jobTitle: string;
  twitterHandle: string;
  username: string;
  tagline: string;
  social: {
    twitter: string;
    github: string;
    linkedin: string;
  };
  image: {
    profile: string;
  };
  flipSentences: string[];
  experiences?: Experience[];
};

const USER: User = {
  firstName: 'Fairuz Dzikri',
  lastName: 'Harofi',
  name: 'Fairuz Dzikri Harofi',
  email: 'example@gmail.com',
  domain: 'localhost:3000',
  jobTitle: 'Design Engineer',
  username: 'FaizHarofi',
  tagline: 'MyPortofolio — Fairuz Dzikri Harofi',
  twitterHandle: '@FaizHarofi',
  location: 'Jakarta, Indonesia',
  timezone: 'Asia/Jakarta',
  description:
    'Portfolio website showcasing my work as a Design Engineer — projects, writing, and experiments.',
  social: {
    twitter: 'https://x.com/FaizHarofi',
    github: 'https://github.com/FaizHarofi',
    linkedin: 'https://www.linkedin.com',
  },
  flipSentences: [
    'Creating with code. Small details matter.',
    'Design Engineer',
    'Frontend & Full-Stack Builder',
    'Researching and building',
  ],
  image: {
    profile: 'https://github.com/FaizHarofi.png',
  },
  experiences: experiences,
};

USER.website = process.env.NEXT_PUBLIC_BASE_URL || `https://${USER.domain}`;

export { USER };
