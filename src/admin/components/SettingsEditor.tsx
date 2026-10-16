"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, saveSettings } from "@/admin/api";
import type { AdminSettingsForm } from "@/admin/site-content";
import { normalizeMaxUploadMB } from "@/lib/media";
import type { Person } from "@/types";
import type { SiteLanguage } from "@/types/db.types";
import {
  Button,
  Column,
  Heading,
  Input,
  Media,
  Row,
  Text,
  Textarea,
  ToggleButton,
} from "@once-ui-system/core";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MediaPicker } from "./MediaPicker";
import { PanelSection } from "./PanelSection";

interface SettingsEditorProps {
  initial: AdminSettingsForm;
}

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

  const [language, setLanguage] = useState<SiteLanguage>(initial.site_language);
  const [person, setPerson] = useState<Person>(initial.person);
  const [home, setHome] = useState(initial.home);
  const [languages, setLanguages] = useState(() => joinList(initial.person.languages));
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
          featured: home.featured,
        },
        person: {
          ...person,
          location: person.location as Person["location"],
          ...(splitList(languages).length ? { languages: splitList(languages) } : {}),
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

  return (
    <Column fillWidth gap="24" maxWidth="xl">
      <Row fillWidth horizontal="between" vertical="center" wrap gap="12">
        <Heading variant="display-strong-s">{t("settings.title")}</Heading>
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

      <PanelSection title={t("settings.language")}>
        <Column fillWidth gap="4">
          <Row gap="8">
            <ToggleButton
              size="s"
              label="Indonesia"
              selected={language === "id"}
              onClick={() => touch(setLanguage)("id")}
            />
            <ToggleButton
              size="s"
              label="English"
              selected={language === "en"}
              onClick={() => touch(setLanguage)("en")}
            />
          </Row>
          <Text variant="body-default-xs" onBackground="neutral-weak">
            {t("settings.languageHint")}
          </Text>
        </Column>
      </PanelSection>

      <PanelSection title={t("settings.home")}>
        <Column fillWidth gap="4">
          <Input
            id="home-description"
            label={t("common.description")}
            value={home.description}
            onChange={(event) => touch(setHome)({ ...home, description: event.target.value })}
          />
        </Column>
        <Text variant="body-default-xs" onBackground="neutral-weak">
          {t("settings.homeHint")}
        </Text>

        <Column fillWidth gap="4">
          <Input
            id="home-headline"
            label={t("settings.headline")}
            value={home.headline}
            onChange={(event) => touch(setHome)({ ...home, headline: event.target.value })}
          />
        </Column>
        <Column fillWidth gap="4">
          <Textarea
            id="home-subline"
            label={t("settings.subline")}
            lines={2}
            value={home.subline}
            onChange={(event) => touch(setHome)({ ...home, subline: event.target.value })}
          />
        </Column>

        <Row fillWidth gap="8" vertical="end" wrap>
          <Column fillWidth gap="4">
            <Input
              id="home-badge-title"
              label={t("settings.badgeText")}
              value={home.featured.title}
              onChange={(event) =>
                touch(setHome)({
                  ...home,
                  featured: { ...home.featured, title: event.target.value },
                })
              }
            />
          </Column>
          <ToggleButton
            size="s"
            prefixIcon={home.featured.display ? "eye" : "eyeOff"}
            label={home.featured.display ? t("common.enabled") : t("common.disabled")}
            selected={home.featured.display}
            onClick={() =>
              touch(setHome)({
                ...home,
                featured: { ...home.featured, display: !home.featured.display },
              })
            }
          />
        </Row>

        <Text variant="body-default-xs" onBackground="neutral-weak">
          {t("settings.homeHeroHint")}
        </Text>
      </PanelSection>

      <PanelSection title={t("settings.person")}>
        <Row fillWidth gap="16" s={{ direction: "column" }}>
          <Column fillWidth gap="4">
            <Input
              id="person-first"
              label={t("settings.firstName")}
              value={person.firstName}
              onChange={(event) => touch(setPerson)({ ...person, firstName: event.target.value })}
            />
          </Column>
          <Column fillWidth gap="4">
            <Input
              id="person-last"
              label={t("settings.lastName")}
              value={person.lastName}
              onChange={(event) => touch(setPerson)({ ...person, lastName: event.target.value })}
            />
          </Column>
        </Row>

        <Row fillWidth gap="16" s={{ direction: "column" }}>
          <Column fillWidth gap="4">
            <Input
              id="person-name"
              label={t("settings.name")}
              value={person.name}
              onChange={(event) => touch(setPerson)({ ...person, name: event.target.value })}
            />
          </Column>
          <Column fillWidth gap="4">
            <Input
              id="person-role"
              label={t("settings.role")}
              value={person.role}
              onChange={(event) => touch(setPerson)({ ...person, role: event.target.value })}
            />
          </Column>
        </Row>

        <Column fillWidth gap="8">
          <Text variant="label-default-s">{t("settings.avatar")}</Text>
          {person.avatar ? (
            <Column fillWidth gap="8">
              <Column style={{ width: "160px" }}>
                <Media
                  src={person.avatar}
                  alt={person.name}
                  aspectRatio="1 / 1"
                  radius="m"
                  border="neutral-alpha-weak"
                  unoptimized
                  sizes="160px"
                />
              </Column>
              <Row gap="8">
                <Button
                  size="s"
                  variant="secondary"
                  type="button"
                  onClick={() => setPickerOpen(true)}
                >
                  {t("common.chooseImage")}
                </Button>
                <Button
                  size="s"
                  variant="tertiary"
                  type="button"
                  onClick={() => touch(setPerson)({ ...person, avatar: "" })}
                >
                  {t("common.delete")}
                </Button>
              </Row>
            </Column>
          ) : (
            <Button
              variant="secondary"
              prefixIcon="image"
              type="button"
              onClick={() => setPickerOpen(true)}
            >
              {t("common.chooseImage")}
            </Button>
          )}
        </Column>

        <Row fillWidth gap="16" s={{ direction: "column" }}>
          <Column fillWidth gap="4">
            <Input
              id="person-email"
              label={t("settings.email")}
              type="email"
              value={person.email}
              onChange={(event) => touch(setPerson)({ ...person, email: event.target.value })}
            />
          </Column>
          <Column fillWidth gap="4">
            <Input
              id="person-city"
              label={t("settings.city")}
              value={person.city ?? ""}
              onChange={(event) => touch(setPerson)({ ...person, city: event.target.value })}
            />
          </Column>
        </Row>

        <Row fillWidth gap="16" s={{ direction: "column" }}>
          <Column fillWidth gap="4">
            <Input
              id="person-location"
              label={t("settings.location")}
              description={t("settings.location")}
              value={person.location}
              onChange={(event) =>
                touch(setPerson)({ ...person, location: event.target.value as Person["location"] })
              }
            />
          </Column>
          <Column fillWidth gap="4">
            <Input
              id="person-locale"
              label={t("settings.locale")}
              value={person.locale ?? ""}
              onChange={(event) => touch(setPerson)({ ...person, locale: event.target.value })}
            />
          </Column>
        </Row>

        <Column fillWidth gap="4">
          <Input
            id="person-languages"
            label={t("settings.languages")}
            description={t("settings.languagesHint")}
            value={languages}
            onChange={(event) => touch(setLanguages)(event.target.value)}
          />
        </Column>
      </PanelSection>

      <PanelSection title={t("settings.uploads")}>
        <Column fillWidth gap="4">
          <Input
            id="upload-limit"
            label={t("settings.uploadLimit")}
            description={t("settings.uploadLimitHint")}
            value={uploadLimit}
            onChange={(event) => touch(setUploadLimit)(event.target.value)}
          />
        </Column>
      </PanelSection>

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => touch(setPerson)({ ...person, avatar: url })}
      />
    </Column>
  );
}
