import {
  BookOpenIcon,
  FolderKanbanIcon,
  HomeIcon,
  ImagesIcon,
  UserIcon,
} from 'lucide-react';

export const DockNavItems = [
  { href: '/', icon: HomeIcon, key: 'home' as const, label: 'Home' },
  { href: '/about', icon: UserIcon, key: 'about' as const, label: 'About' },
  {
    href: '/project',
    icon: FolderKanbanIcon,
    key: 'projects' as const,
    label: 'Projects',
  },
  { href: '/blog', icon: BookOpenIcon, key: 'blog' as const, label: 'Blog' },
  {
    href: '/gallery',
    icon: ImagesIcon,
    key: 'gallery' as const,
    label: 'Gallery',
  },
];
