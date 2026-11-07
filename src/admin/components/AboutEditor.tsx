"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, saveSettings } from "@/admin/api";
import { techStackIcons } from "@/resources/icons";
import type { About } from "@/types";
import {
  Button,
  Column,
  Heading,
  Icon,
  IconButton,
  Input,
  Media,
  Row,
  Text,
  Textarea,
  ToggleButton,
} from "@once-ui-system/core";
import { useRouter } from "next/navigation";
import { type MouseEvent, type ReactNode, useState } from "react";
import { Collapse } from "./Collapse";
import { MediaPicker } from "./MediaPicker";
import { PanelSection } from "./PanelSection";
import { SocialRows, toSocial, toSocialFormRows } from "./SocialRows";
import type { SocialFormRow } from "./SocialRows";

type Experience = About["work"]["experiences"][number];
type Institution = About["studies"]["institutions"][number];
type Skill = About["technical"]["skills"][number];
type SkillTag = NonNullable<Skill["tags"]>[number];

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

function experienceMeta(item: Experience): string {
  return [item.role, item.timeframe].filter(Boolean).join(" · ");
}

function composeTimeframe(item: Experience | Institution): string {
  const formatted = (v?: string): string => monthLabel(v);
  if (!item.startMonth && !item.endMonth && item.current === undefined && !("timeframe" in item && item.timeframe)) return "";
  if (item.startMonth || item.endMonth || item.current) {
    const start = formatted(item.startMonth);
    const end = formatted(item.endMonth);
    return [start, item.current ? "Present" : end].filter(Boolean).join(" – ");
  }
  return "timeframe" in item ? item.timeframe ?? "" : "";
}

function monthLabel(value?: string): string {
  if (!value) return "";
  const [year, month] = value.split("-").map(Number);
  return year && month
    ? new Date(year, month - 1).toLocaleDateString(undefined, { month: "short", year: "numeric" })
    : value;
}

export function AboutEditor({ initial }: AboutEditorProps) {
  const { t } = useI18n();
  const router = useRouter();

  const [about, setAbout] = useState<About>(initial);
  const [socialLinks, setSocialLinks] = useState<SocialFormRow[]>(() =>
    toSocialFormRows(initial.socials, true),
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [imageSkillIndex, setImageSkillIndex] = useState<number | null>(null);
  const [openSkills, setOpenSkills] = useState<boolean[]>(() =>
    initial.technical.skills.map(() => false),
  );

  const toggleSkill = (index: number) =>
    setOpenSkills((current) => current.map((value, i) => (i === index ? !value : value)));

  const removeSkill = (index: number) => {
    update((c) => ({
      ...c,
      technical: { ...c.technical, skills: c.technical.skills.filter((_, i) => i !== index) },
    }));
    setOpenSkills((current) => current.filter((_, i) => i !== index));
  };

  const [openExperiences, setOpenExperiences] = useState<boolean[]>(() =>
    initial.work.experiences.map(() => false),
  );

  const toggleExperience = (index: number) =>
    setOpenExperiences((current) => current.map((value, i) => (i === index ? !value : value)));

  const removeExperience = (index: number) => {
    update((c) => ({
      ...c,
      work: { ...c.work, experiences: c.work.experiences.filter((_, i) => i !== index) },
    }));
    setOpenExperiences((current) => current.filter((_, i) => i !== index));
  };

  const [openStudies, setOpenStudies] = useState<boolean[]>(() =>
    initial.studies.institutions.map(() => false),
  );

  const toggleStudy = (index: number) =>
    setOpenStudies((current) => current.map((value, i) => (i === index ? !value : value)));

  const removeStudy = (index: number) => {
    update((c) => ({
      ...c,
      studies: { ...c.studies, institutions: c.studies.institutions.filter((_, i) => i !== index) },
    }));
    setOpenStudies((current) => current.filter((_, i) => i !== index));
  };

  const update = (mutate: (current: About) => About) => {
    setAbout(mutate);
    setSaved(false);
  };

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

  const openSkillImagePicker = (skillIndex: number) => {
    setImageSkillIndex(skillIndex);
    setPickerOpen(true);
  };

  const addSkillImage = (url: string) => {
    if (imageSkillIndex === null) return;
    const target = imageSkillIndex;
    update((current) => {
      const skill = current.technical.skills[target];
      if (!skill) return current;
      return {
        ...current,
        technical: {
          ...current.technical,
          skills: current.technical.skills.map((item, i) =>
            i === target
              ? {
                  ...item,
                  images: [
                    ...(item.images ?? []),
                    { src: url, alt: item.title, width: 16, height: 9 },
                  ],
                }
              : item,
          ),
        },
      };
    });
    setImageSkillIndex(null);
  };

  const removeSkillImage = (skillIndex: number, imageIndex: number) =>
    update((current) => ({
      ...current,
      technical: {
        ...current.technical,
        skills: current.technical.skills.map((item, i) =>
          i === skillIndex
            ? { ...item, images: (item.images ?? []).filter((_, j) => j !== imageIndex) }
            : item,
        ),
      },
    }));

  const patchTag = (skillIndex: number, tagIndex: number, patch: Partial<SkillTag>) =>
    update((current) => ({
      ...current,
      technical: {
        ...current.technical,
        skills: current.technical.skills.map((item, i) =>
          i === skillIndex
            ? {
                ...item,
                tags: (item.tags ?? []).map((tag, j) =>
                  j === tagIndex ? { ...tag, ...patch } : tag,
                ),
              }
            : item,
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

  const updateSocialLinks = (next: SocialFormRow[]) => {
    setSocialLinks(next);
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    try {
      await saveSettings({
        about: {
          ...about,
          socials: toSocial(socialLinks),
          work: {
            ...about.work,
            experiences: about.work.experiences.map((item) => ({
              ...item,
              achievements: item.achievements.filter((entry) => toText(entry).trim().length > 0),
            })),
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

  const visibilityToggle = (display: boolean, onToggle: () => void) => (
    <ToggleButton
      size="s"
      prefixIcon={display ? "eye" : "eyeOff"}
      label={display ? t("common.enabled") : t("common.disabled")}
      selected={display}
      aria-pressed={display}
      onClick={onToggle}
    />
  );

  return (
    <Column fillWidth gap="24" maxWidth="xl">
      <datalist id="icon-suggestions-about">
        {Object.keys(techStackIcons).map((slug) => (
          <option key={slug} value={slug} />
        ))}
      </datalist>
      <Row fillWidth horizontal="between" vertical="center" wrap gap="12">
        <Heading variant="display-strong-s">{t("about.title")}</Heading>
        <Row gap="8" wrap vertical="center">
          {saved && (
            <Text variant="body-default-s" onBackground="success-strong">
              {t("common.saved")}
            </Text>
          )}
          <Button type="button" loading={saving} onClick={handleSave}>
            {t("common.save")}
          </Button>
        </Row>
      </Row>

      {error && (
        <Text variant="body-default-s" onBackground="danger-strong">
          {error}
        </Text>
      )}

      <PanelSection
        title={t("about.toc")}
        action={visibilityToggle(about.tableOfContent.display, () =>
          update((c) => ({ ...c, tableOfContent: flip(c.tableOfContent) })),
        )}
      >
        <Row fillWidth gap="8" wrap>
          <ToggleButton
            size="s"
            label={t("about.tocSubItems")}
            selected={about.tableOfContent.subItems}
            onClick={() =>
              update((c) => ({
                ...c,
                tableOfContent: { ...c.tableOfContent, subItems: !c.tableOfContent.subItems },
              }))
            }
          />
        </Row>
      </PanelSection>

      <PanelSection
        title={t("about.avatar")}
        action={visibilityToggle(about.avatar.display, () =>
          update((c) => ({ ...c, avatar: flip(c.avatar) })),
        )}
      />

      <PanelSection
        title={t("about.calendar")}
        action={visibilityToggle(about.calendar.display, () =>
          update((c) => ({ ...c, calendar: flip(c.calendar) })),
        )}
      >
        <Column fillWidth gap="4">
          <Input
            id="about-calendar-link"
            label={t("about.calendarLink")}
            value={about.calendar.link}
            onChange={(event) =>
              update((c) => ({ ...c, calendar: { ...c.calendar, link: event.target.value } }))
            }
          />
        </Column>
      </PanelSection>

      <PanelSection
        title={t("about.intro")}
        action={visibilityToggle(about.intro.display, () =>
          update((c) => ({ ...c, intro: flip(c.intro) })),
        )}
      >
        <Textarea
          id="about-intro-description"
          label={t("about.introDescription")}
          lines={4}
          value={typeof about.intro.description === "string" ? about.intro.description : ""}
          onChange={(event) =>
            update((c) => ({ ...c, intro: { ...c.intro, description: event.target.value } }))
          }
        />
      </PanelSection>

      <PanelSection title={t("about.seo")}>
        <Textarea
          id="about-seo-description"
          label={t("about.seoDescription")}
          lines={2}
          value={about.description}
          onChange={(event) => update((c) => ({ ...c, description: event.target.value }))}
        />
      </PanelSection>

      <PanelSection
        title={t("about.experiences")}
        action={visibilityToggle(about.work.display, () =>
          update((c) => ({ ...c, work: flip(c.work) })),
        )}
      >
        <Row fillWidth gap="8" wrap>
          <Button
            size="s"
            variant="tertiary"
            type="button"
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
            {t("about.addExperience")}
          </Button>
        </Row>

        {about.work.experiences.length === 0 ? (
          <Text variant="body-default-xs" onBackground="neutral-weak">
            {t("about.emptyExperience")}
          </Text>
        ) : (
          <Column fillWidth gap="16">
            {about.work.experiences.map((item, index) => (
              <Column
                key={index}
                fillWidth
                gap="0"
                padding="12"
                border="neutral-alpha-weak"
                radius="m"
              >
                <Row fillWidth gap="8" vertical="center" wrap>
                  <Row
                    fillWidth
                    gap="8"
                    vertical="center"
                    cursor="interactive"
                    role="button"
                    tabIndex={0}
                    aria-expanded={openExperiences[index] ?? false}
                    onClick={() => toggleExperience(index)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggleExperience(index);
                      }
                    }}
                  >
                    <Column fillWidth style={{ minWidth: 0 }}>
                      <Text
                        variant="body-strong-s"
                        truncate
                        onBackground={item.company ? undefined : "neutral-medium"}
                      >
                        {item.company || t("about.company")}
                      </Text>
                      {experienceMeta(item) && (
                        <Text variant="body-default-xs" truncate onBackground="neutral-weak">
                          {experienceMeta(item)}
                        </Text>
                      )}
                    </Column>
                    <Icon
                      name="chevronDown"
                      size="xs"
                      onBackground="neutral-weak"
                      style={{
                        transform:
                          (openExperiences[index] ?? false) ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "var(--transition-micro-medium)",
                      }}
                    />
                  </Row>
                  <IconButton
                    size="s"
                    variant="ghost"
                    icon="trash"
                    aria-label={t("common.delete")}
                    tooltip={t("common.delete")}
                    onClick={(event: MouseEvent<HTMLButtonElement>) => {
                      event.stopPropagation();
                      removeExperience(index);
                    }}
                  />
                </Row>

                <Collapse open={openExperiences[index] ?? false}>
                  <Column fillWidth gap="8" paddingTop="12">
                    <Row fillWidth gap="8" wrap>
                      <Column fillWidth gap="4" minWidth="160">
                        <Input
                          id={`exp-company-${index}`}
                          label={t("about.company")}
                          value={item.company}
                          onChange={(event) =>
                            patchExperience(index, { company: event.target.value })
                          }
                        />
                      </Column>
                      <Column fillWidth gap="4" minWidth="160">
                        <Input
                          id={`exp-start-${index}`}
                          placeholder={t("about.startMonth")}
                          aria-label={t("about.startMonth")}
                          type="month"
                          value={item.startMonth ?? ""}
                          onChange={(event) =>
                            patchExperience(index, {
                              startMonth: event.target.value,
                              timeframe: composeTimeframe({
                                ...item,
                                startMonth: event.target.value,
                              }),
                            })
                          }
                        />
                      </Column>
                      <Column fillWidth gap="4" minWidth="160">
                        {item.current ? (
                          <Input
                            id={`exp-end-${index}`}
                            placeholder={t("about.endMonth")}
                            aria-label={t("about.endMonth")}
                            type="month"
                            disabled
                            value=""
                            onChange={() => {}}
                          />
                        ) : (
                          <Input
                            id={`exp-end-${index}`}
                            placeholder={t("about.endMonth")}
                            aria-label={t("about.endMonth")}
                            type="month"
                            value={item.endMonth ?? ""}
                            onChange={(event) =>
                              patchExperience(index, {
                                endMonth: event.target.value,
                                timeframe: composeTimeframe({
                                  ...item,
                                  endMonth: event.target.value,
                                }),
                              })
                            }
                          />
                        )}
                      </Column>
                      <Column fillWidth gap="4" minWidth="160">
                        <Text variant="label-default-s">{t("about.current")}</Text>
                        <ToggleButton
                          size="s"
                          label={t("about.current")}
                          selected={item.current ?? false}
                          onClick={() =>
                            patchExperience(index, {
                              current: !item.current,
                              timeframe: composeTimeframe({
                                ...item,
                                current: !item.current,
                              }),
                            })
                          }
                        />
                      </Column>
                      <Column fillWidth gap="4" minWidth="160">
                        <Input
                          id={`exp-role-${index}`}
                          label={t("about.role")}
                          value={item.role}
                          onChange={(event) => patchExperience(index, { role: event.target.value })}
                        />
                      </Column>
                    </Row>
                    <Textarea
                      id={`exp-achievements-${index}`}
                      label={t("about.achievements")}
                      description={t("about.achievementsHint")}
                      lines={3}
                      value={lines(item.achievements)}
                      onChange={(event) =>
                        patchExperience(index, { achievements: event.target.value.split("\n") })
                      }
                    />
                  </Column>
                </Collapse>
              </Column>
            ))}
          </Column>
        )}
      </PanelSection>

      <PanelSection
        title={t("about.studies")}
        action={visibilityToggle(about.studies.display, () =>
          update((c) => ({ ...c, studies: flip(c.studies) })),
        )}
      >
        <Row fillWidth gap="8" wrap>
          <Button
            size="s"
            variant="tertiary"
            type="button"
            onClick={() => {
              update((c) => ({
                ...c,
                studies: {
                  ...c.studies,
                  institutions: [...c.studies.institutions, { name: "", description: "", startMonth: "", endMonth: "", current: false }],
                },
              }));
              setOpenStudies((current) => [...current, true]);
            }}
          >
            {t("about.addStudy")}
          </Button>
        </Row>

        {about.studies.institutions.length === 0 ? (
          <Text variant="body-default-xs" onBackground="neutral-weak">
            {t("about.emptyStudy")}
          </Text>
        ) : (
          <Column fillWidth gap="16">
            {about.studies.institutions.map((item, index) => (
              <Column
                key={index}
                fillWidth
                gap="0"
                padding="12"
                border="neutral-alpha-weak"
                radius="m"
              >
                <Row fillWidth gap="8" vertical="center" wrap>
                  <Row
                    fillWidth
                    gap="8"
                    vertical="center"
                    cursor="interactive"
                    role="button"
                    tabIndex={0}
                    aria-expanded={openStudies[index] ?? false}
                    onClick={() => toggleStudy(index)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggleStudy(index);
                      }
                    }}
                  >
                    <Column fillWidth style={{ minWidth: 0 }}>
                      <Text
                        variant="body-strong-s"
                        truncate
                        onBackground={item.name ? undefined : "neutral-medium"}
                      >
                        {item.name || t("about.institution")}
                      </Text>
                    </Column>
                    <Icon
                      name="chevronDown"
                      size="xs"
                      onBackground="neutral-weak"
                      style={{
                        transform:
                          (openStudies[index] ?? false) ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "var(--transition-micro-medium)",
                      }}
                    />
                  </Row>
                  <IconButton
                    size="s"
                    variant="ghost"
                    icon="trash"
                    aria-label={t("common.delete")}
                    tooltip={t("common.delete")}
                    onClick={(event: MouseEvent<HTMLButtonElement>) => {
                      event.stopPropagation();
                      removeStudy(index);
                    }}
                  />
                </Row>

                <Collapse open={openStudies[index] ?? false}>
                  <Column fillWidth gap="8" paddingTop="12">
                    <Column fillWidth gap="4">
                      <Input
                        id={`study-name-${index}`}
                        label={t("about.institution")}
                        value={item.name}
                        onChange={(event) => patchInstitution(index, { name: event.target.value })}
                      />
                    </Column>
                    <Row fillWidth gap="8" wrap>
                      <Column fillWidth gap="4" minWidth={120}>
                        <Input
                          id={`study-start-${index}`}
                          placeholder={t("about.startMonth")}
                          aria-label={t("about.startMonth")}
                          type="month"
                          value={item.startMonth ?? ""}
                          onChange={(event) =>
                            patchInstitution(index, {
                              startMonth: event.target.value,
                              timeframe: composeTimeframe({ ...item, startMonth: event.target.value }),
                            })
                          }
                        />
                      </Column>
                      <Column fillWidth gap="4" minWidth={120}>
                        {item.current ? (
                          <Input
                            id={`study-end-${index}`}
                            placeholder={t("about.endMonth")}
                            aria-label={t("about.endMonth")}
                            type="month"
                            disabled
                            value=""
                            onChange={() => {}}
                          />
                        ) : (
                          <Input
                            id={`study-end-${index}`}
                            placeholder={t("about.endMonth")}
                            aria-label={t("about.endMonth")}
                            type="month"
                            value={item.endMonth ?? ""}
                            onChange={(event) =>
                              patchInstitution(index, {
                                endMonth: event.target.value,
                                timeframe: composeTimeframe({ ...item, endMonth: event.target.value }),
                              })
                            }
                          />
                        )}
                      </Column>
                      <Column fillWidth gap="4" minWidth={120}>
                        <Text variant="label-default-s">{t("about.current")}</Text>
                        <ToggleButton
                          size="s"
                          label={t("about.current")}
                          selected={item.current ?? false}
                          onClick={() =>
                            patchInstitution(index, {
                              current: !item.current,
                              timeframe: composeTimeframe({ ...item, current: !item.current }),
                            })
                          }
                        />
                      </Column>
                    </Row>
                    <Textarea
                      id={`study-desc-${index}`}
                      label={t("about.description")}
                      lines={3}
                      value={typeof item.description === "string" ? item.description : ""}
                      onChange={(event) =>
                        patchInstitution(index, { description: event.target.value })
                      }
                    />
                  </Column>
                </Collapse>
              </Column>
            ))}
          </Column>
        )}
      </PanelSection>

      <PanelSection
        title={t("about.skills")}
        action={visibilityToggle(about.technical.display, () =>
          update((c) => ({ ...c, technical: flip(c.technical) })),
        )}
      >
        <Row fillWidth gap="8" wrap>
          <Button
            size="s"
            variant="tertiary"
            type="button"
            onClick={() => {
              update((c) => ({
                ...c,
                technical: {
                  ...c.technical,
                  skills: [...c.technical.skills, { title: "", description: "", tags: [] }],
                },
              }));
              setOpenSkills((current) => [...current, true]);
            }}
          >
            {t("about.addSkill")}
          </Button>
        </Row>

        {about.technical.skills.length === 0 ? (
          <Text variant="body-default-xs" onBackground="neutral-weak">
            {t("about.emptySkill")}
          </Text>
        ) : (
          <Column fillWidth gap="16">
            {about.technical.skills.map((skill, index) => (
              <Column
                key={index}
                fillWidth
                gap="0"
                padding="12"
                border="neutral-alpha-weak"
                radius="m"
              >
                <Row fillWidth gap="8" vertical="center" wrap>
                  <Row
                    fillWidth
                    gap="8"
                    vertical="center"
                    cursor="interactive"
                    role="button"
                    tabIndex={0}
                    aria-expanded={openSkills[index] ?? false}
                    onClick={() => toggleSkill(index)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggleSkill(index);
                      }
                    }}
                  >
                    <Column fillWidth style={{ minWidth: 0 }}>
                      <Text
                        variant="body-strong-s"
                        truncate
                        onBackground={skill.title ? undefined : "neutral-medium"}
                      >
                        {skill.title || t("about.skillTitle")}
                      </Text>
                    </Column>
                    <Icon
                      name="chevronDown"
                      size="xs"
                      onBackground="neutral-weak"
                      style={{
                        transform: (openSkills[index] ?? false) ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "var(--transition-micro-medium)",
                      }}
                    />
                  </Row>
                  <IconButton
                    size="s"
                    variant="ghost"
                    icon="trash"
                    aria-label={t("common.delete")}
                    tooltip={t("common.delete")}
                    onClick={(event: MouseEvent<HTMLButtonElement>) => {
                      event.stopPropagation();
                      removeSkill(index);
                    }}
                  />
                </Row>

                <Collapse open={openSkills[index] ?? false}>
                  <Column fillWidth gap="8" paddingTop="12">
                    <Column fillWidth gap="4">
                      <Input
                        id={`skill-title-${index}`}
                        label={t("about.skillTitle")}
                        value={skill.title}
                        onChange={(event) => patchSkill(index, { title: event.target.value })}
                      />
                    </Column>
                    <Textarea
                      id={`skill-desc-${index}`}
                      label={t("about.description")}
                      lines={2}
                      value={typeof skill.description === "string" ? skill.description : ""}
                      onChange={(event) => patchSkill(index, { description: event.target.value })}
                    />

                    <Row horizontal="between" vertical="center" fillWidth>
                      <Text variant="label-default-s">{t("about.tags")}</Text>
                      <Button
                        size="s"
                        variant="tertiary"
                        type="button"
                        onClick={() =>
                          patchSkill(index, {
                            tags: [...(skill.tags ?? []), { name: "", icon: "" }],
                          })
                        }
                      >
                        {t("about.addTag")}
                      </Button>
                    </Row>
                    <Text variant="body-default-xs" onBackground="neutral-weak">
                      {t("about.tagsHint")}
                    </Text>
                    {(skill.tags ?? []).length === 0 ? (
                      <Text variant="body-default-xs" onBackground="neutral-weak">
                        {t("common.empty")}
                      </Text>
                    ) : (
                      <Column fillWidth gap="8">
                        {(skill.tags ?? []).map((tag, tagIndex) => (
                          <Row key={tagIndex} fillWidth gap="8" vertical="end" wrap>
                            <Column fillWidth gap="4" minWidth="160">
                              <Input
                                id={`tag-name-${index}-${tagIndex}`}
                                label={t("about.tags")}
                                value={tag.name}
                                onChange={(event) =>
                                  patchTag(index, tagIndex, { name: event.target.value })
                                }
                              />
                            </Column>
                            <Column fillWidth gap="4" minWidth="160">
                              <Input
                                id={`tag-icon-${index}-${tagIndex}`}
                                label={t("common.icon")}
                                list="icon-suggestions-about"
                                value={tag.icon ?? ""}
                                onChange={(event) =>
                                  patchTag(index, tagIndex, { icon: event.target.value })
                                }
                              />
                            </Column>
                            <Button
                              size="s"
                              variant="tertiary"
                              type="button"
                              onClick={() =>
                                patchSkill(index, {
                                  tags: (skill.tags ?? []).filter((_, j) => j !== tagIndex),
                                })
                              }
                            >
                              {t("common.delete")}
                            </Button>
                          </Row>
                        ))}
                      </Column>
                    )}

                    <Row horizontal="between" vertical="center" fillWidth>
                      <Text variant="label-default-s">{t("about.images")}</Text>
                      <Button
                        size="s"
                        variant="tertiary"
                        type="button"
                        prefixIcon="plus"
                        onClick={() => openSkillImagePicker(index)}
                      >
                        {t("about.addImage")}
                      </Button>
                    </Row>
                    <Text variant="body-default-xs" onBackground="neutral-weak">
                      {t("about.imagesHint")}
                    </Text>
                    {(skill.images ?? []).length === 0 ? (
                      <Text variant="body-default-xs" onBackground="neutral-weak">
                        {t("common.noImage")}
                      </Text>
                    ) : (
                      <Column fillWidth gap="8">
                        {(skill.images ?? []).map((image, imageIndex) => (
                          <Row
                            key={`${image.src}-${imageIndex}`}
                            fillWidth
                            gap="12"
                            vertical="center"
                            s={{ direction: "column", vertical: "start" }}
                          >
                            <Column style={{ width: "96px", flexShrink: 0 }}>
                              <Media
                                src={image.src}
                                alt={image.alt || skill.title}
                                aspectRatio="16 / 9"
                                radius="s"
                                border="neutral-alpha-weak"
                                unoptimized
                                sizes="96px"
                              />
                            </Column>
                            <Text variant="body-default-xs" onBackground="neutral-weak" truncate>
                              {image.alt || image.src}
                            </Text>
                            <Button
                              size="s"
                              variant="tertiary"
                              type="button"
                              onClick={() => removeSkillImage(index, imageIndex)}
                            >
                              {t("common.delete")}
                            </Button>
                          </Row>
                        ))}
                      </Column>
                    )}
                  </Column>
                </Collapse>
              </Column>
            ))}
          </Column>
        )}
      </PanelSection>

      <PanelSection title={t("about.social")}>
        <Text variant="body-default-xs" onBackground="neutral-weak">
          {t("about.socialHint")}
        </Text>
        <SocialRows rows={socialLinks} onChange={updateSocialLinks} context="about" />
      </PanelSection>

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => {
          setPickerOpen(false);
          setImageSkillIndex(null);
        }}
        onSelect={addSkillImage}
      />
    </Column>
  );
}
