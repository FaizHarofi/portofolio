"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, saveSettings } from "@/admin/api";
import type { AdminSettingsForm } from "@/admin/site-content";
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
  Separator,
  Switch,
  Textarea,
} from "@/admin/ui";
import { normalizeMaxUploadMB } from "@/lib/media";
import type { Person } from "@/types";
import type { SiteLanguage } from "@/types/db.types";
import type { RecentWindowDays } from "@/utils/recentWindow";
import classNames from "classnames";
import {
  AlertCircle,
  Check,
  Globe,
  HardDrive,
  Home,
  Image as ImageIcon,
  Save,
  Trash2,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MediaPicker } from "./MediaPicker";
import { SpotifyConnectCard } from "./SpotifyConnectCard";

interface SettingsEditorProps {
  initial: AdminSettingsForm;
}

type SettingsTab = "general" | "home" | "profile" | "uploads";

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function joinList(value: string[] | undefined): string {
  return (value ?? []).join(", ");
}

export function SettingsEditor({ initial }: SettingsEditorProps) {
  const { t } = useI18n();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  useEffect(() => {
    if (typeof window === "undefined") return;
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab === "home" || tab === "general" || tab === "profile" || tab === "uploads") {
      setActiveTab(tab);
    }
  }, []);
  const [language, setLanguage] = useState<SiteLanguage>(initial.site_language);
  const [person, setPerson] = useState<Person>(initial.person);
  const [home, setHome] = useState(initial.home);
  const [languages, setLanguages] = useState(() => joinList(initial.person.languages));
  const [flipSentencesText, setFlipSentencesText] = useState(() =>
    (initial.home.flipSentences ?? []).join("\n"),
  );
  const [uploadLimit, setUploadLimit] = useState(String(initial.media.maxUploadMB));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const touch =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setSaved(false);
    };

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
      await saveSettings({
        site_language: language,
        home: {
          description: home.description,
          headline: home.headline,
          subline: home.subline,
          flipSentences: flipSentencesText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          github: {
            display: home.github.display,
            username: home.github.username.trim(),
          },
          featured: home.featured,
          recentWindowDays: home.recentWindowDays,
        },
        person: {
          ...person,
          location: person.location as Person["location"],
          languages: splitList(languages),
        },
        media: { maxUploadMB: normalizeMaxUploadMB(uploadLimit) },
      });
      setSaved(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof AdminApiError ? messageFor(caught.code) : t("error.request"));
    } finally {
      setSaving(false);
    }
  };

  const navItems: Array<{ id: SettingsTab; label: string; icon: typeof User }> = [
    { id: "profile", label: t("settings.person"), icon: User },
    { id: "home", label: t("settings.home"), icon: Home },
    { id: "general", label: t("settings.language"), icon: Globe },
    { id: "uploads", label: t("settings.uploads"), icon: HardDrive },
  ];

  return (
    <div className="sa-stack">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">{t("settings.title")}</h1>
          <p className="sa-page-subtitle">{t("settings.languageHint")}</p>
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

      <Separator />

      {error && (
        <Alert variant="destructive" icon={<AlertCircle />}>
          <span>{error}</span>
        </Alert>
      )}

      <div className="sa-settings-layout">
        <nav className="sa-settings-nav" aria-label={t("settings.title")}>
          {navItems.map((item) => {
            const IconComp = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={classNames(
                  "sa-nav-item",
                  activeTab === item.id && "sa-nav-item--active",
                )}
                onClick={() => setActiveTab(item.id)}
              >
                <IconComp />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sa-stack">
          {activeTab === "profile" && (
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.person")}</CardTitle>
                <CardDescription>{t("settings.homeHint")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="sa-stack">
                  <div className="sa-grid-2">
                    <Field id="person-first" label={t("settings.firstName")}>
                      <Input
                        id="person-first"
                        value={person.firstName}
                        onChange={(event) =>
                          touch(setPerson)({ ...person, firstName: event.target.value })
                        }
                      />
                    </Field>
                    <Field id="person-last" label={t("settings.lastName")}>
                      <Input
                        id="person-last"
                        value={person.lastName}
                        onChange={(event) =>
                          touch(setPerson)({ ...person, lastName: event.target.value })
                        }
                      />
                    </Field>
                  </div>

                  <div className="sa-grid-2">
                    <Field id="person-name" label={t("settings.name")}>
                      <Input
                        id="person-name"
                        value={person.name}
                        onChange={(event) =>
                          touch(setPerson)({ ...person, name: event.target.value })
                        }
                      />
                    </Field>
                    <Field id="person-role" label={t("settings.role")}>
                      <Input
                        id="person-role"
                        value={person.role}
                        onChange={(event) =>
                          touch(setPerson)({ ...person, role: event.target.value })
                        }
                      />
                    </Field>
                  </div>

                  <Field label={t("settings.avatar")}>
                    <div className="sa-row-wrap" style={{ gap: 14 }}>
                      {person.avatar && (
                        <img
                          src={person.avatar}
                          alt={person.name}
                          style={{
                            width: 72,
                            height: 72,
                            borderRadius: "var(--sa-radius-md)",
                            objectFit: "cover",
                            border: "1px solid var(--sa-border)",
                          }}
                        />
                      )}
                      <div className="sa-row-wrap">
                        <Button variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
                          <ImageIcon />
                          {t("common.chooseImage")}
                        </Button>
                        {person.avatar && (
                          <Button
                            variant="ghost"
                            size="sm"
                            style={{ color: "var(--sa-destructive)" }}
                            onClick={() => touch(setPerson)({ ...person, avatar: "" })}
                          >
                            <Trash2 />
                            {t("common.delete")}
                          </Button>
                        )}
                      </div>
                    </div>
                  </Field>

                  <div className="sa-grid-2">
                    <Field id="person-email" label={t("settings.email")}>
                      <Input
                        id="person-email"
                        type="email"
                        value={person.email}
                        onChange={(event) =>
                          touch(setPerson)({ ...person, email: event.target.value })
                        }
                      />
                    </Field>
                    <Field id="person-city" label={t("settings.city")}>
                      <Input
                        id="person-city"
                        value={person.city ?? ""}
                        onChange={(event) =>
                          touch(setPerson)({ ...person, city: event.target.value })
                        }
                      />
                    </Field>
                  </div>

                  <div className="sa-grid-2">
                    <Field id="person-location" label={t("settings.location")}>
                      <Input
                        id="person-location"
                        value={person.location}
                        onChange={(event) =>
                          touch(setPerson)({
                            ...person,
                            location: event.target.value as Person["location"],
                          })
                        }
                      />
                    </Field>
                    <Field id="person-locale" label={t("settings.locale")}>
                      <Input
                        id="person-locale"
                        value={person.locale ?? ""}
                        onChange={(event) =>
                          touch(setPerson)({ ...person, locale: event.target.value })
                        }
                      />
                    </Field>
                  </div>

                  <Field
                    id="person-languages"
                    label={t("settings.languages")}
                    hint={t("settings.languagesHint")}
                  >
                    <Input
                      id="person-languages"
                      value={languages}
                      onChange={(event) => touch(setLanguages)(event.target.value)}
                    />
                  </Field>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "home" && (
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.home")}</CardTitle>
                <CardDescription>{t("settings.homeHeroHint")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="sa-stack">
                  <Field
                    id="home-description"
                    label={t("common.description")}
                    hint={t("settings.homeHint")}
                  >
                    <Input
                      id="home-description"
                      value={home.description}
                      onChange={(event) =>
                        touch(setHome)({ ...home, description: event.target.value })
                      }
                    />
                  </Field>

                  <Field id="home-headline" label={t("settings.headline")}>
                    <Input
                      id="home-headline"
                      value={home.headline}
                      onChange={(event) =>
                        touch(setHome)({ ...home, headline: event.target.value })
                      }
                    />
                  </Field>

                  <Field id="home-subline" label={t("settings.subline")}>
                    <Textarea
                      id="home-subline"
                      rows={3}
                      value={home.subline}
                      onChange={(event) =>
                        touch(setHome)({ ...home, subline: event.target.value })
                      }
                    />
                  </Field>

                  <Field
                    id="home-flip-sentences"
                    label={t("settings.flipSentences")}
                    hint={t("settings.flipSentencesHint")}
                  >
                    <Textarea
                      id="home-flip-sentences"
                      rows={4}
                      value={flipSentencesText}
                      onChange={(event) => touch(setFlipSentencesText)(event.target.value)}
                    />
                  </Field>

                  <div
                    className="sa-row-between"
                    style={{
                      padding: 12,
                      border: "1px solid var(--sa-border)",
                      borderRadius: "var(--sa-radius-md)",
                    }}
                  >
                    <div className="sa-field" style={{ flex: 1 }}>
                      <label htmlFor="home-badge-title" className="sa-label">
                        {t("settings.badgeText")}
                      </label>
                      <Input
                        id="home-badge-title"
                        value={home.featured.title}
                        onChange={(event) =>
                          touch(setHome)({
                            ...home,
                            featured: { ...home.featured, title: event.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="sa-row" style={{ gap: 8, paddingTop: 20 }}>
                      <span className="sa-text-xs sa-muted">
                        {home.featured.display ? t("common.enabled") : t("common.disabled")}
                      </span>
                      <Switch
                        checked={home.featured.display}
                        label={t("settings.badgeText")}
                        onCheckedChange={(checked) =>
                          touch(setHome)({
                            ...home,
                            featured: { ...home.featured, display: checked },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div
                    className="sa-stack-sm"
                    style={{
                      padding: 12,
                      border: "1px solid var(--sa-border)",
                      borderRadius: "var(--sa-radius-md)",
                    }}
                  >
                    <div className="sa-row-between">
                      <span className="sa-label" style={{ margin: 0 }}>
                        {t("settings.githubGraph")}
                      </span>
                      <div className="sa-row" style={{ gap: 8 }}>
                        <span className="sa-text-xs sa-muted">
                          {home.github.display ? t("common.enabled") : t("common.disabled")}
                        </span>
                        <Switch
                          checked={home.github.display}
                          label={t("settings.githubGraph")}
                          onCheckedChange={(checked) =>
                            touch(setHome)({
                              ...home,
                              github: { ...home.github, display: checked },
                            })
                          }
                        />
                      </div>
                    </div>
                    {home.github.display && (
                      <Field
                        id="home-github-username"
                        label={t("settings.githubUsername")}
                        hint={t("settings.githubUsernameHint")}
                      >
                        <Input
                          id="home-github-username"
                          placeholder="username atau https://github.com/username"
                          value={home.github.username}
                          onChange={(event) =>
                            touch(setHome)({
                              ...home,
                              github: { ...home.github, username: event.target.value },
                            })
                          }
                        />
                      </Field>
                    )}
                  </div>

                  <SpotifyConnectCard />

                  <Field
                    label={t("settings.recentWindow")}
                    hint={t("settings.recentWindowHint")}
                  >
                    <div className="sa-tabs-list" style={{ flexWrap: "wrap" }}>
                      {(
                        [
                          { value: 7, label: t("settings.window7") },
                          { value: 30, label: t("settings.window30") },
                          { value: 90, label: t("settings.window90") },
                          { value: 180, label: t("settings.window180") },
                          { value: 365, label: t("settings.window365") },
                          { value: 0, label: t("settings.windowAll") },
                        ] as Array<{ value: RecentWindowDays; label: string }>
                      ).map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          className={classNames(
                            "sa-tabs-trigger",
                            home.recentWindowDays === option.value && "sa-tabs-trigger--active",
                          )}
                          onClick={() =>
                            touch(setHome)({ ...home, recentWindowDays: option.value })
                          }
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "general" && (
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.language")}</CardTitle>
                <CardDescription>{t("settings.languageHint")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="sa-tabs-list">
                  <button
                    type="button"
                    className={classNames(
                      "sa-tabs-trigger",
                      language === "id" && "sa-tabs-trigger--active",
                    )}
                    onClick={() => touch(setLanguage)("id")}
                  >
                    Bahasa Indonesia
                  </button>
                  <button
                    type="button"
                    className={classNames(
                      "sa-tabs-trigger",
                      language === "en" && "sa-tabs-trigger--active",
                    )}
                    onClick={() => touch(setLanguage)("en")}
                  >
                    English
                  </button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "uploads" && (
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.uploads")}</CardTitle>
                <CardDescription>{t("settings.uploadLimitHint")}</CardDescription>
              </CardHeader>
              <CardContent>
                <Field
                  id="upload-limit"
                  label={t("settings.uploadLimit")}
                  hint={t("settings.uploadLimitHint")}
                >
                  <Input
                    id="upload-limit"
                    type="number"
                    min={1}
                    max={100}
                    style={{ maxWidth: 160 }}
                    value={uploadLimit}
                    onChange={(event) => touch(setUploadLimit)(event.target.value)}
                  />
                </Field>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => touch(setPerson)({ ...person, avatar: url })}
      />
    </div>
  );
}
