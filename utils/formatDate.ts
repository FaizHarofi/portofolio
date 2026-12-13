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

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatDate(date: string, includeRelative = false, language: SiteLanguage = "en") {
  const raw = date?.trim() ?? "";
  if (!raw) return "";

  const ymd = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T)/.exec(raw);
  const ym = !ymd ? /^(\d{4})-(\d{1,2})$/.exec(raw) : null;

  if (ym) {
    return `${pad2(Number(ym[2]))}-${ym[1]}`;
  }

  let targetDate: Date;
  let fullDate: string;

  if (ymd) {
    const year = Number(ymd[1]);
    const month = Number(ymd[2]);
    const day = Number(ymd[3]);
    targetDate = new Date(year, month - 1, day);
    fullDate = `${pad2(day)}-${pad2(month)}-${year}`;
  } else {
    targetDate = new Date(raw);
    if (Number.isNaN(targetDate.getTime())) {
      return raw;
    }
    fullDate = `${pad2(targetDate.getDate())}-${pad2(targetDate.getMonth() + 1)}-${targetDate.getFullYear()}`;
  }

  if (!includeRelative) {
    return fullDate;
  }

  const currentDate = new Date();
  const relative = RELATIVE[language];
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

  return `${fullDate} (${formattedDate})`;
}
