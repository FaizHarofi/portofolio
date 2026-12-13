"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, saveSettings } from "@/admin/api";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Switch,
  Textarea,
} from "@/admin/ui";
import { TechIcon } from "@/components/TechIcon";
import type { About } from "@/types";
import type { AdminLanguage } from "@/types/db.types";
import { getTechIconLabel, stackIconName, techIconKey } from "@/utils/techIcons";
import { AlertCircle, Check, ChevronDown, Image as ImageIcon, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { type MouseEvent, type ReactNode, useState } from "react";
import { MediaPicker } from "./MediaPicker";
import { SocialRows, toSocial, toSocialFormRows } from "./SocialRows";
import type { SocialFormRow } from "./SocialRows";
import { TechIconSelect } from "./TechIconSelect";

type Experience = About["work"]["experiences"][number];
type Institution = About["studies"]["institutions"][number];
type AchievementItem = NonNullable<About["achievements"]>["items"][number];
type AchievementSubItem = NonNullable<AchievementItem["items"]>[number];
type Skill = About["technical"]["skills"][number];

interface AboutEditorProps {
  initial: About;
}

function flip<T extends { display: boolean }>(section: T): T {
  return { ...section, display: !section.display };
}

function toText(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  return "";
}

function lines(value: readonly ReactNode[] | undefined): string {
  return (value ?? []).map(toText).join("\n");
}

function monthLabel(value: string | undefined, language: AdminLanguage): string {
  if (!value) return "";
  const parts = value.split("-").map(Number);
  const locale = language === "id" ? "id-ID" : "en-US";
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  const [year, month] = parts;
  return year && month
    ? new Date(year, month - 1).toLocaleDateString(locale, { month: "short", year: "numeric" })
    : value;
}

function composeTimeframe(
  item: Experience | Institution,
  language: AdminLanguage,
  presentLabel: string,
): string {
  if (
    !item.startMonth &&
    !item.endMonth &&
    item.current === undefined &&
    !("timeframe" in item && item.timeframe)
  ) {
    return "";
  }
  if (item.startMonth || item.endMonth || item.current) {
    const start = monthLabel(item.startMonth, language);
    const end = monthLabel(item.endMonth, language);
    return [start, item.current ? presentLabel : end].filter(Boolean).join(" – ");
  }
  return "timeframe" in item ? (item.timeframe ?? "") : "";
}

function experienceMeta(item: Experience, language: AdminLanguage, presentLabel: string): string {
  return [item.role, composeTimeframe(item, language, presentLabel)].filter(Boolean).join(" · ");
}

export function AboutEditor({ initial }: AboutEditorProps) {
  const { t, language } = useI18n();
  const presentLabel = t("about.present");
  const router = useRouter();

  const [about, setAbout] = useState<About>(initial);
  const [socialLinks, setSocialLinks] = useState<SocialFormRow[]>(() =>
    toSocialFormRows(initial.socials, true),
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openSkills, setOpenSkills] = useState<boolean[]>(() =>
    initial.technical.skills.map(() => false),
  );
  const [openExperiences, setOpenExperiences] = useState<boolean[]>(() =>
    initial.work.experiences.map(() => false),
  );
  const [openStudies, setOpenStudies] = useState<boolean[]>(() =>
    initial.studies.institutions.map(() => false),
  );
  const [openAchievements, setOpenAchievements] = useState<boolean[]>(() =>
    (initial.achievements?.items ?? []).map(() => false),
  );
  const [achievementPickerTarget, setAchievementPickerTarget] = useState<{
    parentIndex: number;
    subIndex: number | null;
  } | null>(null);

  const achievementsSection = about.achievements ?? { display: false, items: [] };

  const update = (mutate: (current: About) => About) => {
    setAbout(mutate);
    setSaved(false);
  };

  const toggleSkill = (index: number) =>
    setOpenSkills((current) => current.map((value, i) => (i === index ? !value : value)));

  const removeSkill = (index: number) => {
    update((c) => ({
      ...c,
      technical: { ...c.technical, skills: c.technical.skills.filter((_, i) => i !== index) },
    }));
    setOpenSkills((current) => current.filter((_, i) => i !== index));
  };

  const toggleExperience = (index: number) =>
    setOpenExperiences((current) => current.map((value, i) => (i === index ? !value : value)));

  const removeExperience = (index: number) => {
    update((c) => ({
      ...c,
      work: { ...c.work, experiences: c.work.experiences.filter((_, i) => i !== index) },
    }));
    setOpenExperiences((current) => current.filter((_, i) => i !== index));
  };

  const toggleStudy = (index: number) =>
    setOpenStudies((current) => current.map((value, i) => (i === index ? !value : value)));

  const removeStudy = (index: number) => {
    update((c) => ({
      ...c,
      studies: { ...c.studies, institutions: c.studies.institutions.filter((_, i) => i !== index) },
    }));
    setOpenStudies((current) => current.filter((_, i) => i !== index));
  };

  const toggleAchievement = (index: number) =>
    setOpenAchievements((current) => current.map((value, i) => (i === index ? !value : value)));

  const removeAchievement = (index: number) => {
    update((c) => {
      const currentSection = c.achievements ?? { display: false, items: [] };
      return {
        ...c,
        achievements: {
          ...currentSection,
          items: currentSection.items.filter((_, i) => i !== index),
        },
      };
    });
    setOpenAchievements((current) => current.filter((_, i) => i !== index));
  };

  const patchAchievement = (index: number, patch: Partial<AchievementItem>) =>
    update((c) => {
      const currentSection = c.achievements ?? { display: false, items: [] };
      return {
        ...c,
        achievements: {
          ...currentSection,
          items: currentSection.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
        },
      };
    });

  const addAchievementSubItem = (parentIndex: number) =>
    update((c) => {
      const currentSection = c.achievements ?? { display: false, items: [] };
      return {
        ...c,
        achievements: {
          ...currentSection,
          items: currentSection.items.map((item, i) =>
            i === parentIndex
              ? {
                  ...item,
                  items: [
                    ...(item.items ?? []),
                    { title: "", date: "", description: "", link: "", image: "" },
                  ],
                }
              : item,
          ),
        },
      };
    });

  const patchAchievementSubItem = (
    parentIndex: number,
    subIndex: number,
    patch: Partial<AchievementSubItem>,
  ) =>
    update((c) => {
      const currentSection = c.achievements ?? { display: false, items: [] };
      return {
        ...c,
        achievements: {
          ...currentSection,
          items: currentSection.items.map((item, i) =>
            i === parentIndex
              ? {
                  ...item,
                  items: (item.items ?? []).map((sub, si) =>
                    si === subIndex ? { ...sub, ...patch } : sub,
                  ),
                }
              : item,
          ),
        },
      };
    });

  const removeAchievementSubItem = (parentIndex: number, subIndex: number) =>
    update((c) => {
      const currentSection = c.achievements ?? { display: false, items: [] };
      return {
        ...c,
        achievements: {
          ...currentSection,
          items: currentSection.items.map((item, i) =>
            i === parentIndex
              ? {
                  ...item,
                  items: (item.items ?? []).filter((_, si) => si !== subIndex),
                }
              : item,
          ),
        },
      };
    });

  const patchExperience = (index: number, patch: Partial<Experience>) =>
    update((current) => ({
      ...current,
      work: {
        ...current.work,
        experiences: current.work.experiences.map((item, i) =>
          i === index ? { ...item, ...patch } : item,
        ),
      },
    }));

  const patchInstitution = (index: number, patch: Partial<Institution>) =>
    update((current) => ({
      ...current,
      studies: {
        ...current.studies,
        institutions: current.studies.institutions.map((item, i) =>
          i === index ? { ...item, ...patch } : item,
        ),
      },
    }));

  const patchSkill = (index: number, patch: Partial<Skill>) =>
    update((current) => ({
      ...current,
      technical: {
        ...current.technical,
        skills: current.technical.skills.map((item, i) =>
          i === index ? { ...item, ...patch } : item,
        ),
      },
    }));

  const messageFor = (code: string) => {
    switch (code) {
      case "unauthorized":
        return t("error.unauthorized");
      default:
        return t("error.request");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    try {
      const cleanedExperiences = about.work.experiences
        .map(({ images: _legacyImages, ...item }) => ({
          ...item,
          achievements: item.achievements.filter((entry) => toText(entry).trim().length > 0),
        }))
        .filter((item) =>
          Boolean(item.company.trim() || item.role.trim() || item.achievements.length > 0),
        );

      const cleanedStudies = about.studies.institutions.filter((item) =>
        Boolean(item.name.trim() || toText(item.description).trim()),
      );

      const cleanedAchievements = (about.achievements?.items ?? [])
        .map((item) => ({
          ...item,
          items: (item.items ?? []).filter((sub) => Boolean(sub.title.trim())),
        }))
        .filter((item) =>
          Boolean(
            item.title.trim() ||
              item.issuer?.trim() ||
              item.description?.trim() ||
              item.items.length > 0,
          ),
        );

      const cleanedSkills = about.technical.skills
        .map(({ images: _legacyImages, ...skill }) => skill)
        .filter((skill) =>
          Boolean(
            skill.title.trim() ||
              toText(skill.description).trim() ||
              (skill.tags ?? []).some((tag) => tag.name.trim() || tag.icon?.trim()),
          ),
        );

      await saveSettings({
        about: {
          ...about,
          socials: toSocial(socialLinks),
          work: {
            ...about.work,
            experiences: cleanedExperiences,
          },
          studies: {
            ...about.studies,
            institutions: cleanedStudies,
          },
          achievements: {
            ...achievementsSection,
            items: cleanedAchievements,
          },
          technical: {
            ...about.technical,
            skills: cleanedSkills,
          },
        },
      });
      setSaved(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof AdminApiError ? messageFor(caught.code) : t("error.request"));
    } finally {
      setSaving(false);
    }
  };

  const sectionSwitch = (display: boolean, label: string, onToggle: () => void) => (
    <div className="sa-row" style={{ gap: 8 }}>
      <span className="sa-text-xs sa-muted">
        {display ? t("common.enabled") : t("common.disabled")}
      </span>
      <Switch checked={display} label={label} onCheckedChange={onToggle} />
    </div>
  );

  return (
    <div className="sa-stack">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">{t("about.title")}</h1>
        </div>
        <div className="sa-row">
          {saved && (
            <Badge variant="success">
              <Check size={12} />
              {t("common.saved")}
            </Badge>
          )}
          <Button loading={saving} onClick={handleSave}>
            {!saving && <Save />}
            {t("common.save")}
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" icon={<AlertCircle />}>
          <span>{error}</span>
        </Alert>
      )}

      <div className="sa-grid-2">
        <Card>
          <CardHeader row>
            <CardTitle>{t("about.toc")}</CardTitle>
            {sectionSwitch(about.tableOfContent.display, t("about.toc"), () =>
              update((c) => ({ ...c, tableOfContent: flip(c.tableOfContent) })),
            )}
          </CardHeader>
          <CardContent>
            <div className="sa-row-between">
              <span className="sa-text-sm">{t("about.tocSubItems")}</span>
              <Switch
                checked={about.tableOfContent.subItems}
                label={t("about.tocSubItems")}
                onCheckedChange={(checked) =>
                  update((c) => ({
                    ...c,
                    tableOfContent: { ...c.tableOfContent, subItems: checked },
                  }))
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader row>
            <CardTitle>{t("about.avatar")}</CardTitle>
            {sectionSwitch(about.avatar.display, t("about.avatar"), () =>
              update((c) => ({ ...c, avatar: flip(c.avatar) })),
            )}
          </CardHeader>
          <CardContent>
            <Field id="about-calendar-link" label={t("about.calendar")}>
              <div className="sa-row" style={{ gap: 10 }}>
                <Input
                  id="about-calendar-link"
                  compact
                  placeholder="https://cal.com/..."
                  value={about.calendar.link}
                  onChange={(event) =>
                    update((c) => ({ ...c, calendar: { ...c.calendar, link: event.target.value } }))
                  }
                />
                <Switch
                  checked={about.calendar.display}
                  label={t("about.calendar")}
                  onCheckedChange={() => update((c) => ({ ...c, calendar: flip(c.calendar) }))}
                />
              </div>
            </Field>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader row>
          <CardTitle>{t("about.intro")}</CardTitle>
          {sectionSwitch(about.intro.display, t("about.intro"), () =>
            update((c) => ({ ...c, intro: flip(c.intro) })),
          )}
        </CardHeader>
        <CardContent>
          <div className="sa-stack">
            <Field id="about-intro-description" label={t("about.introDescription")}>
              <Textarea
                id="about-intro-description"
                rows={4}
                value={typeof about.intro.description === "string" ? about.intro.description : ""}
                onChange={(event) =>
                  update((c) => ({ ...c, intro: { ...c.intro, description: event.target.value } }))
                }
              />
            </Field>
            <Field id="about-seo-description" label={t("about.seoDescription")}>
              <Textarea
                id="about-seo-description"
                rows={2}
                value={about.description}
                onChange={(event) => update((c) => ({ ...c, description: event.target.value }))}
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader row>
          <CardTitle>{t("about.experiences")}</CardTitle>
          <div className="sa-row" style={{ gap: 12 }}>
            {sectionSwitch(about.work.display, t("about.experiences"), () =>
              update((c) => ({ ...c, work: flip(c.work) })),
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                update((c) => ({
                  ...c,
                  work: {
                    ...c.work,
                    experiences: [
                      ...c.work.experiences,
                      { company: "", timeframe: "", role: "", achievements: [] },
                    ],
                  },
                }));
                setOpenExperiences((current) => [...current, true]);
              }}
            >
              <Plus />
              {t("about.addExperience")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {about.work.experiences.length === 0 ? (
            <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
              {t("about.emptyExperience")}
            </p>
          ) : (
            <div className="sa-stack-sm">
              {about.work.experiences.map((item, index) => (
                <div key={index} className="sa-accordion-item">
                  <div className="sa-accordion-head">
                    <button
                      type="button"
                      className="sa-accordion-trigger"
                      aria-expanded={openExperiences[index] ?? false}
                      onClick={() => toggleExperience(index)}
                    >
                      <div className="sa-stack-xs" style={{ minWidth: 0, flex: 1 }}>
                        <span className="sa-text-sm sa-truncate" style={{ fontWeight: 500 }}>
                          {item.company || t("about.company")}
                        </span>
                        {experienceMeta(item, language, presentLabel) && (
                          <span className="sa-text-xs sa-muted sa-truncate">
                            {experienceMeta(item, language, presentLabel)}
                          </span>
                        )}
                      </div>
                      <ChevronDown
                        size={15}
                        className="sa-muted"
                        style={{
                          transform:
                            (openExperiences[index] ?? false) ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 150ms ease",
                        }}
                      />
                    </button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      style={{ color: "var(--sa-destructive)" }}
                      aria-label={t("common.delete")}
                      onClick={(event: MouseEvent<HTMLButtonElement>) => {
                        event.stopPropagation();
                        removeExperience(index);
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </div>

                  {(openExperiences[index] ?? false) && (
                    <div className="sa-accordion-body">
                      <div className="sa-grid-2">
                        <Field id={`exp-company-${index}`} label={t("about.company")}>
                          <Input
                            id={`exp-company-${index}`}
                            compact
                            value={item.company}
                            onChange={(event) =>
                              patchExperience(index, { company: event.target.value })
                            }
                          />
                        </Field>
                        <Field id={`exp-role-${index}`} label={t("about.role")}>
                          <Input
                            id={`exp-role-${index}`}
                            compact
                            value={item.role}
                            onChange={(event) =>
                              patchExperience(index, { role: event.target.value })
                            }
                          />
                        </Field>
                      </div>

                      <div className="sa-grid-3">
                        <Field id={`exp-start-${index}`} label={t("about.startMonth")}>
                          <Input
                            id={`exp-start-${index}`}
                            compact
                            type="month"
                            value={item.startMonth ?? ""}
                            onChange={(event) =>
                              patchExperience(index, {
                                startMonth: event.target.value,
                                timeframe: composeTimeframe(
                                  { ...item, startMonth: event.target.value },
                                  language,
                                  presentLabel,
                                ),
                              })
                            }
                          />
                        </Field>
                        <Field id={`exp-end-${index}`} label={t("about.endMonth")}>
                          <Input
                            id={`exp-end-${index}`}
                            compact
                            type="month"
                            disabled={item.current ?? false}
                            value={item.current ? "" : (item.endMonth ?? "")}
                            onChange={(event) =>
                              patchExperience(index, {
                                endMonth: event.target.value,
                                timeframe: composeTimeframe(
                                  { ...item, endMonth: event.target.value },
                                  language,
                                  presentLabel,
                                ),
                              })
                            }
                          />
                        </Field>
                        <Field label={t("about.current")}>
                          <div className="sa-row" style={{ height: 32 }}>
                            <Switch
                              checked={item.current ?? false}
                              label={t("about.current")}
                              onCheckedChange={(checked) =>
                                patchExperience(index, {
                                  current: checked,
                                  timeframe: composeTimeframe(
                                    { ...item, current: checked },
                                    language,
                                    presentLabel,
                                  ),
                                })
                              }
                            />
                            <span className="sa-text-xs sa-muted">{presentLabel}</span>
                          </div>
                        </Field>
                      </div>

                      <Field
                        id={`exp-achievements-${index}`}
                        label={t("about.achievements")}
                        hint={t("about.achievementsHint")}
                      >
                        <Textarea
                          id={`exp-achievements-${index}`}
                          rows={3}
                          value={lines(item.achievements)}
                          onChange={(event) =>
                            patchExperience(index, { achievements: event.target.value.split("\n") })
                          }
                        />
                      </Field>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader row>
          <CardTitle>{t("about.studies")}</CardTitle>
          <div className="sa-row" style={{ gap: 12 }}>
            {sectionSwitch(about.studies.display, t("about.studies"), () =>
              update((c) => ({ ...c, studies: flip(c.studies) })),
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                update((c) => ({
                  ...c,
                  studies: {
                    ...c.studies,
                    institutions: [
                      ...c.studies.institutions,
                      { name: "", description: "", startMonth: "", endMonth: "", current: false },
                    ],
                  },
                }));
                setOpenStudies((current) => [...current, true]);
              }}
            >
              <Plus />
              {t("about.addStudy")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {about.studies.institutions.length === 0 ? (
            <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
              {t("about.emptyStudy")}
            </p>
          ) : (
            <div className="sa-stack-sm">
              {about.studies.institutions.map((item, index) => (
                <div key={index} className="sa-accordion-item">
                  <div className="sa-accordion-head">
                    <button
                      type="button"
                      className="sa-accordion-trigger"
                      aria-expanded={openStudies[index] ?? false}
                      onClick={() => toggleStudy(index)}
                    >
                      <div className="sa-stack-xs" style={{ minWidth: 0, flex: 1 }}>
                        <span className="sa-text-sm sa-truncate" style={{ fontWeight: 500 }}>
                          {item.name || t("about.institution")}
                        </span>
                        {composeTimeframe(item, language, presentLabel) && (
                          <span className="sa-text-xs sa-muted sa-truncate">
                            {composeTimeframe(item, language, presentLabel)}
                          </span>
                        )}
                      </div>
                      <ChevronDown
                        size={15}
                        className="sa-muted"
                        style={{
                          transform:
                            (openStudies[index] ?? false) ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 150ms ease",
                        }}
                      />
                    </button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      style={{ color: "var(--sa-destructive)" }}
                      aria-label={t("common.delete")}
                      onClick={(event: MouseEvent<HTMLButtonElement>) => {
                        event.stopPropagation();
                        removeStudy(index);
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </div>

                  {(openStudies[index] ?? false) && (
                    <div className="sa-accordion-body">
                      <Field id={`study-name-${index}`} label={t("about.institution")}>
                        <Input
                          id={`study-name-${index}`}
                          compact
                          value={item.name}
                          onChange={(event) => patchInstitution(index, { name: event.target.value })}
                        />
                      </Field>

                      <div className="sa-grid-3">
                        <Field id={`study-start-${index}`} label={t("about.startMonth")}>
                          <Input
                            id={`study-start-${index}`}
                            compact
                            type="month"
                            value={item.startMonth ?? ""}
                            onChange={(event) =>
                              patchInstitution(index, {
                                startMonth: event.target.value,
                                timeframe: composeTimeframe(
                                  { ...item, startMonth: event.target.value },
                                  language,
                                  presentLabel,
                                ),
                              })
                            }
                          />
                        </Field>
                        <Field id={`study-end-${index}`} label={t("about.endMonth")}>
                          <Input
                            id={`study-end-${index}`}
                            compact
                            type="month"
                            disabled={item.current ?? false}
                            value={item.current ? "" : (item.endMonth ?? "")}
                            onChange={(event) =>
                              patchInstitution(index, {
                                endMonth: event.target.value,
                                timeframe: composeTimeframe(
                                  { ...item, endMonth: event.target.value },
                                  language,
                                  presentLabel,
                                ),
                              })
                            }
                          />
                        </Field>
                        <Field label={t("about.current")}>
                          <div className="sa-row" style={{ height: 32 }}>
                            <Switch
                              checked={item.current ?? false}
                              label={t("about.current")}
                              onCheckedChange={(checked) =>
                                patchInstitution(index, {
                                  current: checked,
                                  timeframe: composeTimeframe(
                                    { ...item, current: checked },
                                    language,
                                    presentLabel,
                                  ),
                                })
                              }
                            />
                            <span className="sa-text-xs sa-muted">{presentLabel}</span>
                          </div>
                        </Field>
                      </div>

                      <Field id={`study-desc-${index}`} label={t("about.description")}>
                        <Textarea
                          id={`study-desc-${index}`}
                          rows={3}
                          value={typeof item.description === "string" ? item.description : ""}
                          onChange={(event) =>
                            patchInstitution(index, { description: event.target.value })
                          }
                        />
                      </Field>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader row>
          <CardTitle>{t("about.achievementsSection")}</CardTitle>
          <div className="sa-row" style={{ gap: 12 }}>
            {sectionSwitch(achievementsSection.display, t("about.achievementsSection"), () =>
              update((c) => {
                const currentSection = c.achievements ?? { display: false, items: [] };
                return { ...c, achievements: flip(currentSection) };
              }),
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                update((c) => {
                  const currentSection = c.achievements ?? { display: false, items: [] };
                  return {
                    ...c,
                    achievements: {
                      ...currentSection,
                      items: [
                        ...currentSection.items,
                        { title: "", issuer: "", date: "", description: "", link: "", image: "" },
                      ],
                    },
                  };
                });
                setOpenAchievements((current) => [...current, true]);
              }}
            >
              <Plus />
              {t("about.addAchievementItem")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {achievementsSection.items.length === 0 ? (
            <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
              {t("about.emptyAchievementItem")}
            </p>
          ) : (
            <div className="sa-stack-sm">
              {achievementsSection.items.map((item, index) => {
                const subItems = item.items ?? [];
                const meta = [
                  item.issuer,
                  monthLabel(item.date, language),
                  subItems.length > 0 ? `${subItems.length} batch` : "",
                ]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <div key={index} className="sa-accordion-item">
                    <div className="sa-accordion-head">
                      <button
                        type="button"
                        className="sa-accordion-trigger"
                        aria-expanded={openAchievements[index] ?? false}
                        onClick={() => toggleAchievement(index)}
                      >
                        <div className="sa-stack-xs" style={{ minWidth: 0, flex: 1 }}>
                          <span className="sa-text-sm sa-truncate" style={{ fontWeight: 500 }}>
                            {item.title || t("about.achievementTitle")}
                          </span>
                          {meta && <span className="sa-text-xs sa-muted sa-truncate">{meta}</span>}
                        </div>
                        <ChevronDown
                          size={15}
                          className="sa-muted"
                          style={{
                            transform:
                              (openAchievements[index] ?? false)
                                ? "rotate(180deg)"
                                : "rotate(0deg)",
                            transition: "transform 150ms ease",
                          }}
                        />
                      </button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        style={{ color: "var(--sa-destructive)" }}
                        aria-label={t("common.delete")}
                        onClick={(event: MouseEvent<HTMLButtonElement>) => {
                          event.stopPropagation();
                          removeAchievement(index);
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>

                    {(openAchievements[index] ?? false) && (
                      <div className="sa-accordion-body">
                        <div className="sa-grid-2">
                          <Field id={`ach-title-${index}`} label={t("about.achievementTitle")}>
                            <Input
                              id={`ach-title-${index}`}
                              compact
                              value={item.title}
                              onChange={(event) =>
                                patchAchievement(index, { title: event.target.value })
                              }
                            />
                          </Field>
                          <Field id={`ach-issuer-${index}`} label={t("about.achievementIssuer")}>
                            <Input
                              id={`ach-issuer-${index}`}
                              compact
                              value={item.issuer ?? ""}
                              onChange={(event) =>
                                patchAchievement(index, { issuer: event.target.value })
                              }
                            />
                          </Field>
                        </div>

                        <div className="sa-grid-2">
                          <Field id={`ach-date-${index}`} label={t("about.achievementDate")}>
                            <Input
                              id={`ach-date-${index}`}
                              compact
                              type="date"
                              value={item.date ?? ""}
                              onChange={(event) =>
                                patchAchievement(index, { date: event.target.value })
                              }
                            />
                          </Field>
                          <Field id={`ach-link-${index}`} label={t("about.achievementLink")}>
                            <Input
                              id={`ach-link-${index}`}
                              compact
                              placeholder="https://..."
                              value={item.link ?? ""}
                              onChange={(event) =>
                                patchAchievement(index, { link: event.target.value })
                              }
                            />
                          </Field>
                        </div>

                        <Field id={`ach-desc-${index}`} label={t("about.description")}>
                          <Textarea
                            id={`ach-desc-${index}`}
                            rows={2}
                            value={item.description ?? ""}
                            onChange={(event) =>
                              patchAchievement(index, { description: event.target.value })
                            }
                          />
                        </Field>

                        <Field label={t("about.achievementImage")}>
                          <div className="sa-row-wrap" style={{ gap: 12 }}>
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.title || t("about.achievementImage")}
                                style={{
                                  width: 112,
                                  aspectRatio: "16 / 9",
                                  objectFit: "cover",
                                  borderRadius: "var(--sa-radius-sm)",
                                  border: "1px solid var(--sa-border)",
                                }}
                              />
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setAchievementPickerTarget({ parentIndex: index, subIndex: null })
                              }
                            >
                              <ImageIcon />
                              {t("common.chooseImage")}
                            </Button>
                            {item.image && (
                              <Button
                                size="sm"
                                variant="ghost"
                                style={{ color: "var(--sa-destructive)" }}
                                onClick={() => patchAchievement(index, { image: "" })}
                              >
                                <Trash2 />
                                {t("common.delete")}
                              </Button>
                            )}
                          </div>
                        </Field>

                        <div
                          className="sa-stack-sm"
                          style={{
                            borderTop: "1px solid var(--sa-border)",
                            paddingTop: 12,
                            marginTop: 4,
                          }}
                        >
                          <div className="sa-row-between">
                            <span className="sa-label">{t("about.achievementSubItems")}</span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => addAchievementSubItem(index)}
                            >
                              <Plus />
                              {t("about.addAchievementSubItem")}
                            </Button>
                          </div>

                          {subItems.length === 0 ? (
                            <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
                              {t("about.emptyAchievementSubItem")}
                            </p>
                          ) : (
                            <div className="sa-stack-sm">
                              {subItems.map((sub, subIndex) => (
                                <div
                                  key={subIndex}
                                  className="sa-stack-sm"
                                  style={{
                                    padding: 12,
                                    borderRadius: "var(--sa-radius-md)",
                                    border: "1px solid var(--sa-border)",
                                    background: "var(--sa-card)",
                                  }}
                                >
                                  <div className="sa-row-between">
                                    <span className="sa-text-xs sa-muted" style={{ fontWeight: 600 }}>
                                      #{subIndex + 1}
                                    </span>
                                    <Button
                                      size="icon-sm"
                                      variant="ghost"
                                      style={{ color: "var(--sa-destructive)" }}
                                      aria-label={t("common.delete")}
                                      onClick={() => removeAchievementSubItem(index, subIndex)}
                                    >
                                      <Trash2 />
                                    </Button>
                                  </div>

                                  <div className="sa-grid-2">
                                    <Field
                                      id={`ach-sub-title-${index}-${subIndex}`}
                                      label={t("about.achievementSubTitle")}
                                    >
                                      <Input
                                        id={`ach-sub-title-${index}-${subIndex}`}
                                        compact
                                        value={sub.title}
                                        onChange={(event) =>
                                          patchAchievementSubItem(index, subIndex, {
                                            title: event.target.value,
                                          })
                                        }
                                      />
                                    </Field>
                                    <Field
                                      id={`ach-sub-date-${index}-${subIndex}`}
                                      label={t("about.achievementDate")}
                                    >
                                      <Input
                                        id={`ach-sub-date-${index}-${subIndex}`}
                                        compact
                                        type="date"
                                        value={sub.date ?? ""}
                                        onChange={(event) =>
                                          patchAchievementSubItem(index, subIndex, {
                                            date: event.target.value,
                                          })
                                        }
                                      />
                                    </Field>
                                  </div>

                                  <Field
                                    id={`ach-sub-link-${index}-${subIndex}`}
                                    label={t("about.achievementLink")}
                                  >
                                    <Input
                                      id={`ach-sub-link-${index}-${subIndex}`}
                                      compact
                                      placeholder="https://..."
                                      value={sub.link ?? ""}
                                      onChange={(event) =>
                                        patchAchievementSubItem(index, subIndex, {
                                          link: event.target.value,
                                        })
                                      }
                                    />
                                  </Field>

                                  <Field
                                    id={`ach-sub-desc-${index}-${subIndex}`}
                                    label={t("about.description")}
                                  >
                                    <Textarea
                                      id={`ach-sub-desc-${index}-${subIndex}`}
                                      rows={2}
                                      value={sub.description ?? ""}
                                      onChange={(event) =>
                                        patchAchievementSubItem(index, subIndex, {
                                          description: event.target.value,
                                        })
                                      }
                                    />
                                  </Field>

                                  <Field label={t("about.achievementImage")}>
                                    <div className="sa-row-wrap" style={{ gap: 10 }}>
                                      {sub.image && (
                                        <img
                                          src={sub.image}
                                          alt={sub.title || t("about.achievementImage")}
                                          style={{
                                            width: 96,
                                            aspectRatio: "16 / 9",
                                            objectFit: "cover",
                                            borderRadius: "var(--sa-radius-sm)",
                                            border: "1px solid var(--sa-border)",
                                          }}
                                        />
                                      )}
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                          setAchievementPickerTarget({
                                            parentIndex: index,
                                            subIndex,
                                          })
                                        }
                                      >
                                        <ImageIcon />
                                        {t("common.chooseImage")}
                                      </Button>
                                      {sub.image && (
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          style={{ color: "var(--sa-destructive)" }}
                                          onClick={() =>
                                            patchAchievementSubItem(index, subIndex, { image: "" })
                                          }
                                        >
                                          <Trash2 />
                                          {t("common.delete")}
                                        </Button>
                                      )}
                                    </div>
                                  </Field>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader row>
          <CardTitle>{t("about.skills")}</CardTitle>
          <div className="sa-row" style={{ gap: 12 }}>
            {sectionSwitch(about.technical.display, t("about.skills"), () =>
              update((c) => ({ ...c, technical: flip(c.technical) })),
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                update((c) => ({
                  ...c,
                  technical: {
                    ...c.technical,
                    skills: [...c.technical.skills, { title: "" }],
                  },
                }));
                setOpenSkills((current) => [...current, true]);
              }}
            >
              <Plus />
              {t("about.addSkill")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {about.technical.skills.length === 0 ? (
            <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
              {t("about.emptySkill")}
            </p>
          ) : (
            <div className="sa-stack-sm">
              {about.technical.skills.map((skill, index) => {
                const iconTarget = skill.title || skill.tags?.[0]?.icon || skill.tags?.[0]?.name || "";
                const hasPreview = Boolean(stackIconName(iconTarget) || techIconKey(iconTarget));

                return (
                  <div key={index} className="sa-accordion-item">
                    <div className="sa-accordion-head">
                      <button
                        type="button"
                        className="sa-accordion-trigger"
                        aria-expanded={openSkills[index] ?? false}
                        onClick={() => toggleSkill(index)}
                      >
                        <span className="sa-avatar sa-avatar--sm">
                          {hasPreview ? <TechIcon name={iconTarget} size={18} /> : "#"}
                        </span>
                        <span
                          className="sa-text-sm sa-truncate"
                          style={{ fontWeight: 500, flex: 1 }}
                        >
                          {skill.title ? getTechIconLabel(skill.title) : t("about.skillTitle")}
                        </span>
                        <ChevronDown
                          size={15}
                          className="sa-muted"
                          style={{
                            transform:
                              (openSkills[index] ?? false) ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 150ms ease",
                          }}
                        />
                      </button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        style={{ color: "var(--sa-destructive)" }}
                        aria-label={t("common.delete")}
                        onClick={(event: MouseEvent<HTMLButtonElement>) => {
                          event.stopPropagation();
                          removeSkill(index);
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>

                    {(openSkills[index] ?? false) && (
                      <div className="sa-accordion-body">
                        <Field id={`skill-icon-${index}`} label={t("common.icon")}>
                          <TechIconSelect
                            id={`skill-icon-${index}`}
                            value={skill.title}
                            onChange={(next) =>
                              patchSkill(index, { title: next, tags: undefined })
                            }
                          />
                        </Field>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("about.social")}</CardTitle>
          <CardDescription>{t("about.socialHint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="sa-stack">
            <SocialRows
              rows={socialLinks}
              onChange={(next) => {
                setSocialLinks(next);
                setSaved(false);
              }}
              context="about"
            />
          </div>
        </CardContent>
      </Card>
      <MediaPicker
        isOpen={achievementPickerTarget !== null}
        onClose={() => setAchievementPickerTarget(null)}
        onSelect={(url) => {
          if (!achievementPickerTarget) return;
          if (achievementPickerTarget.subIndex !== null) {
            patchAchievementSubItem(
              achievementPickerTarget.parentIndex,
              achievementPickerTarget.subIndex,
              { image: url },
            );
          } else {
            patchAchievement(achievementPickerTarget.parentIndex, { image: url });
          }
        }}
      />
    </div>
  );
}
