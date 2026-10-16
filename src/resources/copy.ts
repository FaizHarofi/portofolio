import type { SiteLanguage } from "@/types/db.types";

export interface SiteCopy {
  portfolio: string;
  homeDescription: string;
  blogTitle: string;
  blogDescription: string;
  workTitle: string;
  workDescription: string;
  aboutTitle: string;
  aboutDescription: string;
  galleryTitle: string;
  galleryDescription: string;

  navAbout: string;
  navWork: string;
  navBlog: string;
  navGallery: string;

  homeHeadline: string;
  homeSubline: string;

  introSection: string;
  workSection: string;
  studiesSection: string;
  skillsSection: string;

  featuredWork: string;
  latestFromBlog: string;
  earlierPosts: string;
  recentPosts: string;
  relatedProjects: string;
  scheduleCall: string;
  readCaseStudy: string;
  viewProject: string;

  emptyBlog: string;
  emptyBlogHint: string;
  emptyProjects: string;
  emptyProjectsHint: string;
  emptyGallery: string;
  emptyGalleryHint: string;
  emptyExperience: string;
  emptyStudy: string;
  emptySkill: string;
}

export const copy: Record<SiteLanguage, SiteCopy> = {
  id: {
    portfolio: "Portofolio",
    homeDescription: "Kumpulan karya desain dan pengembangan saya.",
    blogTitle: "Tulisan tentang desain dan teknologi",
    blogDescription: "Catatan terbaru saya seputar desain, kode, dan produk.",
    workTitle: "Proyek",
    workDescription: "Karya desain dan pengembangan saya.",
    aboutTitle: "Tentang",
    aboutDescription: "Profil, pengalaman, dan keahlian saya.",
    galleryTitle: "Galeri foto",
    galleryDescription: "Kumpulan foto pilihan saya.",

    navAbout: "Tentang",
    navWork: "Proyek",
    navBlog: "Blog",
    navGallery: "Galeri",

    homeHeadline: "Menjembatani desain dan kode",
    homeSubline:
      "Saya membangun antarmuka yang terasa cepat, jernih, dan menyenangkan dipakai.",

    introSection: "Pengantar",
    workSection: "Pengalaman Kerja",
    studiesSection: "Pendidikan",
    skillsSection: "Keahlian Teknis",

    featuredWork: "Unggulan",
    latestFromBlog: "Terbaru dari blog",
    earlierPosts: "Tulisan sebelumnya",
    recentPosts: "Tulisan lainnya",
    relatedProjects: "Proyek lainnya",
    scheduleCall: "Jadwalkan percakapan",
    readCaseStudy: "Baca studi kasus",
    viewProject: "Lihat proyek",

    emptyBlog: "Belum ada tulisan",
    emptyBlogHint: "Tulisan pertama akan muncul di sini.",
    emptyProjects: "Belum ada proyek",
    emptyProjectsHint: "Proyek pertama akan muncul di sini.",
    emptyGallery: "Belum ada gambar",
    emptyGalleryHint: "Galeri masih kosong.",
    emptyExperience: "Belum ada pengalaman kerja.",
    emptyStudy: "Belum ada riwayat pendidikan.",
    emptySkill: "Belum ada keahlian.",
  },
  en: {
    portfolio: "Portfolio",
    homeDescription: "A collection of my design and development work.",
    blogTitle: "Writing about design and tech",
    blogDescription: "Recent notes on design, code, and products.",
    workTitle: "Projects",
    workDescription: "Design and development work.",
    aboutTitle: "About",
    aboutDescription: "Profile, experience, and skills.",
    galleryTitle: "Photo gallery",
    galleryDescription: "A curated collection of photos.",

    navAbout: "About",
    navWork: "Projects",
    navBlog: "Blog",
    navGallery: "Gallery",

    homeHeadline: "Building bridges between design and code",
    homeSubline:
      "I build interfaces that feel fast, clear, and enjoyable to use.",

    introSection: "Introduction",
    workSection: "Work Experience",
    studiesSection: "Studies",
    skillsSection: "Technical skills",

    featuredWork: "Featured work",
    latestFromBlog: "Latest from the blog",
    earlierPosts: "Earlier posts",
    recentPosts: "Recent posts",
    relatedProjects: "Related projects",
    scheduleCall: "Schedule a call",
    readCaseStudy: "Read case study",
    viewProject: "View project",

    emptyBlog: "No posts yet",
    emptyBlogHint: "First post will coming soon.",
    emptyProjects: "No projects yet",
    emptyProjectsHint: "First project will coming soon.",
    emptyGallery: "No images yet",
    emptyGalleryHint: "The gallery is still empty.",
    emptyExperience: "No experience yet.",
    emptyStudy: "No education yet.",
    emptySkill: "No skills yet.",
  },
};
