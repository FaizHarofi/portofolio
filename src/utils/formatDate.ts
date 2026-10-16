import type { SiteLanguage } from "@/types/db.types";

const RELATIVE: Record<SiteLanguage, Record<string, string>> = {
  id: {
    year: "tahun lalu",
    month: "bulan lalu",
    day: "hari lalu",
    hour: "jam lalu",
    minute: "menit lalu",
    now: "baru saja",
  },
  en: {
    year: "y ago",
    month: "mo ago",
    day: "d ago",
    hour: "h ago",
    minute: "m ago",
    now: "just now",
  },
};

export function formatDate(date: string, includeRelative = false, language: SiteLanguage = "en") {
  const currentDate = new Date();
  const relative = RELATIVE[language];
  const locale = language === "id" ? "id-ID" : "en-US";

  if (!date.includes("T")) {
    date = `${date}T00:00:00`;
  }

  const targetDate = new Date(date);
  const timeDifference = currentDate.getTime() - targetDate.getTime();
  const daysAgo = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
  const hoursAgo = Math.floor(timeDifference / (1000 * 60 * 60));
  const minutesAgo = Math.floor(timeDifference / (1000 * 60));

  let formattedDate = "";

  if (daysAgo >= 365) {
    formattedDate = `${Math.floor(daysAgo / 365)} ${relative.year}`;
  } else if (daysAgo >= 30) {
    formattedDate = `${Math.floor(daysAgo / 30)} ${relative.month}`;
  } else if (daysAgo > 0) {
    formattedDate = `${daysAgo} ${relative.day}`;
  } else if (hoursAgo > 0) {
    formattedDate = `${hoursAgo} ${relative.hour}`;
  } else if (minutesAgo > 0) {
    formattedDate = `${minutesAgo} ${relative.minute}`;
  } else {
    formattedDate = relative.now;
  }

  const fullDate = targetDate.toLocaleString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  if (!includeRelative) {
    return fullDate;
  }

  return `${fullDate} (${formattedDate})`;
}
