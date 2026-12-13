export { person, social, newsletter, home, about, blog, work, gallery } from './content';
export { copy, type SiteCopy } from './copy';
export { iconLibrary, socialIcons, techStackIcons, uiIcons, editorIcons, type IconLibrary, type IconName } from './icons';

export const baseURL: string = (
  process.env.NEXT_PUBLIC_BASE_URL?.trim() ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
).replace(/\/+$/, '');
