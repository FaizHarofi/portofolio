"use client";

import { useI18n } from "@/admin/I18nProvider";
import { iconLibrary, socialIcons } from "@/resources/icons";
import type { IconName } from "@/resources/icons";
import type { Social } from "@/types";
import {
  Button,
  Column,
  Icon,
  IconButton,
  Input,
  Row,
  Text,
  ToggleButton,
} from "@once-ui-system/core";
import { useId } from "react";
import type { MouseEvent } from "react";
import { Collapse } from "./Collapse";

export interface SocialFormRow {
  name: string;
  icon: string;
  link: string;
  /** Footer only: shown in the footer when true. */
  essential: boolean;
  open: boolean;
}

export function toSocialFormRows(social: Social, defaultVisible = false): SocialFormRow[] {
  return social.map((item) => ({
    name: item.name,
    icon: item.icon,
    link: item.link,
    // An unset flag keeps the list's own default: hidden in the footer, shown on About.
    essential: typeof item.essential === "boolean" ? item.essential : defaultVisible,
    open: false,
  }));
}

export function toSocial(rows: SocialFormRow[]): Social {
  return rows.map((row) => ({
    name: row.name,
    icon: row.icon as Social[number]["icon"],
    link: row.link,
    // Always written, so "hidden on About" (false) survives a reload.
    essential: row.essential,
  }));
}

const createRow = (defaultVisible: boolean): SocialFormRow => ({
  name: "",
  icon: "",
  link: "",
  essential: defaultVisible,
  open: true,
});

interface SocialRowsProps {
  rows: SocialFormRow[];
  onChange: (rows: SocialFormRow[]) => void;
  /**
   * Which list this editor is for. The footer (/admin/social) and the About
   * page (/admin/about) each own their links and toggle visibility with the
   * eye, but a link starts hidden in the footer and shown on About.
   */
  context?: "footer" | "about";
}

export function SocialRows({ rows, onChange, context = "footer" }: SocialRowsProps) {
  const { t } = useI18n();
  const suggestionsId = `icon-suggestions-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const isAbout = context === "about";
  const defaultVisible = isAbout;

  const patch = (index: number, next: Partial<SocialFormRow>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...next } : row)));

  const toggleRow = (index: number) => patch(index, { open: !rows[index]?.open });

  const addRow = () => onChange([...rows, createRow(defaultVisible)]);

  const removeRow = (index: number) => onChange(rows.filter((_, i) => i !== index));

  return (
    <>
      <datalist id={suggestionsId}>
        {Object.keys(socialIcons).map((slug) => (
          <option key={slug} value={slug} />
        ))}
      </datalist>

      <Row horizontal="end" vertical="center" fillWidth>
        <Button size="s" variant="tertiary" type="button" prefixIcon="plus" onClick={addRow}>
          {t("social.add")}
        </Button>
      </Row>

      {rows.length === 0 ? (
        <Text variant="body-default-xs" onBackground="neutral-weak">
          {t("common.empty")}
        </Text>
      ) : (
        <Column fillWidth gap="8">
          {rows.map((row, index) => {
            const hasIcon = Boolean(row.icon) && row.icon in iconLibrary;
            const visibilityLabel = t(
              isAbout
                ? row.essential
                  ? "about.socialShow"
                  : "about.socialHide"
                : row.essential
                  ? "social.essentialShow"
                  : "social.essentialHide",
            );

            return (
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
                    aria-expanded={row.open}
                    onClick={() => toggleRow(index)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggleRow(index);
                      }
                    }}
                  >
                    <Icon
                      name={hasIcon ? (row.icon as IconName) : "openLink"}
                      size="s"
                      onBackground={hasIcon ? "neutral-medium" : "warning-strong"}
                    />
                    <Column fillWidth style={{ minWidth: 0 }}>
                      <Text
                        variant="body-strong-s"
                        truncate
                        onBackground={row.name ? undefined : "neutral-medium"}
                      >
                        {row.name || t("social.name")}
                      </Text>
                      <Text
                        variant="body-default-xs"
                        truncate
                        onBackground={row.link ? "neutral-weak" : "neutral-medium"}
                      >
                        {row.link || t("social.link")}
                      </Text>
                    </Column>
                    <Icon
                      name="chevronDown"
                      size="xs"
                      onBackground="neutral-weak"
                      style={{
                        transform: row.open ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "var(--transition-micro-medium)",
                      }}
                    />
                  </Row>

                  <ToggleButton
                    size="s"
                    prefixIcon={row.essential ? "eye" : "eyeOff"}
                    selected={row.essential}
                    aria-label={visibilityLabel}
                    title={visibilityLabel}
                    onClick={() => patch(index, { essential: !row.essential })}
                  />

                  <IconButton
                    size="s"
                    variant="ghost"
                    icon="trash"
                    aria-label={t("common.delete")}
                    tooltip={t("common.delete")}
                    onClick={(event: MouseEvent<HTMLButtonElement>) => {
                      event.stopPropagation();
                      removeRow(index);
                    }}
                  />
                </Row>

                <Collapse open={row.open}>
                  <Column fillWidth gap="12" paddingTop="12">
                    <Row
                      fillWidth
                      gap="8"
                      vertical="end"
                      s={{ direction: "column", vertical: "start" }}
                    >
                      <Column fillWidth gap="4">
                        <Input
                          id={`social-name-${index}`}
                          label={t("social.name")}
                          value={row.name}
                          onChange={(event) => patch(index, { name: event.target.value })}
                        />
                      </Column>
                      <Column fillWidth gap="4">
                        <Input
                          id={`social-icon-${index}`}
                          label={t("social.icon")}
                          list={suggestionsId}
                          value={row.icon}
                          onChange={(event) => patch(index, { icon: event.target.value })}
                        />
                      </Column>
                    </Row>
                    <Column fillWidth gap="4">
                      <Input
                        id={`social-link-${index}`}
                        label={t("social.link")}
                        value={row.link}
                        onChange={(event) => patch(index, { link: event.target.value })}
                      />
                    </Column>
                  </Column>
                </Collapse>
              </Column>
            );
          })}
        </Column>
      )}
    </>
  );
}
