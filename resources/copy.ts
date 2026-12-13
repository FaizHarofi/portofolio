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

  navHome: string;
  navAbout: string;
  navWork: string;
  navBlog: string;
  navGallery: string;
  navTheme: string;
  navSocial: string;

  homeHeadline: string;
  homeSubline: string;

  introSection: string;
  workSection: string;
  studiesSection: string;
  achievementsSection: string;
  skillsSection: string;

  featuredWork: string;
  latestFromBlog: string;
  earlierPosts: string;
  recentPosts: string;
  recentProjects: string;
  recentAchievements: string;
  relatedProjects: string;
  viewAllProjects: string;
  viewAllAchievements: string;
  viewProjects: string;
  copyEmail: string;
  emailCopied: string;
  sendEmail: string;
  contactTitle: string;
  contactDescription: string;
  minRead: string;
  copyLink: string;
  linkCopied: string;
  filterAll: string;
  noMatchingItems: string;
  backHome: string;
  notFoundTitle: string;
  notFoundDescription: string;
  scheduleCall: string;
  readCaseStudy: string;
  viewProject: string;
  openLiveLink: string;
  viewCredential: string;
  present: string;

  galleryFilterAll: string;
  galleryFilterImages: string;
  galleryFilterVideos: string;
  galleryEmptyImages: string;
  galleryEmptyVideos: string;
  galleryEmptyMedia: string;
  galleryVideoBadge: string;
  galleryClosePreview: string;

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

    navHome: "Beranda",
    navAbout: "Tentang",
    navWork: "Proyek",
    navBlog: "Blog",
    navGallery: "Galeri",
    navTheme: "Tema",
    navSocial: "Sosial",

    homeHeadline: "Menjembatani desain dan kode",
    homeSubline:
      "Saya membangun antarmuka yang terasa cepat, jernih, dan menyenangkan dipakai.",

    introSection: "Pengantar",
    workSection: "Pengalaman Kerja",
    studiesSection: "Pendidikan",
    achievementsSection: "Pencapaian & Sertifikasi",
    skillsSection: "Keahlian Teknis",

    featuredWork: "Unggulan",
    latestFromBlog: "Terbaru dari blog",
    earlierPosts: "Tulisan sebelumnya",
    recentPosts: "Tulisan lainnya",
    recentProjects: "Proyek terbaru",
    recentAchievements: "Pencapaian terbaru",
    relatedProjects: "Proyek lainnya",
    viewAllProjects: "Lihat semua proyek",
    viewAllAchievements: "Lihat semua",
    viewProjects: "Lihat proyek",
    copyEmail: "Salin email",
    emailCopied: "Email tersalin",
    sendEmail: "Kirim email",
    contactTitle: "Tertarik berkolaborasi?",
    contactDescription:
      "Punya ide proyek, tawaran kerja sama, atau sekadar ingin menyapa? Jangan ragu untuk menghubungi saya.",
    minRead: "menit baca",
    copyLink: "Salin tautan",
    linkCopied: "Tautan tersalin",
    filterAll: "Semua",
    noMatchingItems: "Tidak ada item yang cocok dengan filter ini.",
    backHome: "Kembali ke beranda",
    notFoundTitle: "Halaman tidak ditemukan",
    notFoundDescription: "Halaman yang kamu cari tidak tersedia atau sudah dipindahkan.",
    scheduleCall: "Jadwalkan percakapan",
    readCaseStudy: "Baca studi kasus",
    viewProject: "Lihat proyek",
    openLiveLink: "Buka tautan langsung",
    viewCredential: "Lihat kredensial",
    present: "Saat ini",

    galleryFilterAll: "Semua",
    galleryFilterImages: "Gambar",
    galleryFilterVideos: "Video",
    galleryEmptyImages: "Belum ada gambar.",
    galleryEmptyVideos: "Belum ada video.",
    galleryEmptyMedia: "Belum ada media.",
    galleryVideoBadge: "Video",
    galleryClosePreview: "Tutup pratinjau",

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

    navHome: "Home",
    navAbout: "About",
    navWork: "Projects",
    navBlog: "Blog",
    navGallery: "Gallery",
    navTheme: "Theme",
    navSocial: "Social",

    homeHeadline: "Building bridges between design and code",
    homeSubline:
      "I build interfaces that feel fast, clear, and enjoyable to use.",

    introSection: "Introduction",
    workSection: "Work Experience",
    studiesSection: "Studies",
    achievementsSection: "Achievements & Certifications",
    skillsSection: "Technical skills",

    featuredWork: "Featured work",
    latestFromBlog: "Latest from the blog",
    earlierPosts: "Earlier posts",
    recentPosts: "Recent posts",
    recentProjects: "Recent projects",
    recentAchievements: "Recent achievements",
    relatedProjects: "Related projects",
    viewAllProjects: "View all projects",
    viewAllAchievements: "View all",
    viewProjects: "View projects",
    copyEmail: "Copy email",
    emailCopied: "Email copied",
    sendEmail: "Send email",
    contactTitle: "Let's work together",
    contactDescription:
      "Have a project in mind, an opportunity, or just want to say hi? Feel free to reach out.",
    minRead: "min read",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    filterAll: "All",
    noMatchingItems: "No items match this filter.",
    backHome: "Back to home",
    notFoundTitle: "Page Not Found",
    notFoundDescription: "The page you are looking for does not exist or has been moved.",
    scheduleCall: "Schedule a call",
    readCaseStudy: "Read case study",
    viewProject: "View project",
    openLiveLink: "Open live link",
    viewCredential: "View credential",
    present: "Present",

    galleryFilterAll: "All",
    galleryFilterImages: "Images",
    galleryFilterVideos: "Videos",
    galleryEmptyImages: "No images yet.",
    galleryEmptyVideos: "No videos yet.",
    galleryEmptyMedia: "No media yet.",
    galleryVideoBadge: "Video",
    galleryClosePreview: "Close preview",

    emptyBlog: "No posts yet",
    emptyBlogHint: "First post is coming soon.",
    emptyProjects: "No projects yet",
    emptyProjectsHint: "First project is coming soon.",
    emptyGallery: "No images yet",
    emptyGalleryHint: "The gallery is still empty.",
    emptyExperience: "No experience yet.",
    emptyStudy: "No education yet.",
    emptySkill: "No skills yet.",
  },
};
