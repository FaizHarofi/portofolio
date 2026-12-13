"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Button, Field, Input, Switch } from "@/admin/ui";
import { iconLibrary, socialIcons } from "@/resources/icons";
import type { IconName } from "@/resources/icons";
import type { Social } from "@/types";
import { ChevronDown, Link2, Plus, Trash2 } from "lucide-react";
import { useId } from "react";
import type { MouseEvent } from "react";

export interface SocialFormRow {
  name: string;
  icon: string;
  link: string;
  essential: boolean;
  open: boolean;
}

export function toSocialFormRows(social: Social, defaultVisible = false): SocialFormRow[] {
  return social.map((item) => ({
    name: item.name,
    icon: item.icon,
    link: item.link,
    essential: typeof item.essential === "boolean" ? item.essential : defaultVisible,
    open: false,
  }));
}

export function toSocial(rows: SocialFormRow[]): Social {
  return rows.map((row) => ({
    name: row.name,
    icon: row.icon as Social[number]["icon"],
    link: row.link,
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

      <div className="sa-row" style={{ justifyContent: "flex-end" }}>
        <Button size="sm" variant="outline" onClick={addRow}>
          <Plus />
          {t("social.add")}
        </Button>
      </div>

      {rows.length === 0 ? (
        <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
          {t("common.empty")}
        </p>
      ) : (
        <div className="sa-stack-sm">
          {rows.map((row, index) => {
            const hasIcon = Boolean(row.icon) && row.icon in iconLibrary;
            const ResolvedIcon = hasIcon ? iconLibrary[row.icon as IconName] : null;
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
              <div key={index} className="sa-accordion-item">
                <div className="sa-accordion-head">
                  <button
                    type="button"
                    className="sa-accordion-trigger"
                    aria-expanded={row.open}
                    onClick={() => toggleRow(index)}
                  >
                    <span
                      className="sa-avatar sa-avatar--sm"
                      style={!hasIcon ? { color: "var(--sa-warning)" } : undefined}
                    >
                      {ResolvedIcon ? <ResolvedIcon size={15} /> : <Link2 size={14} />}
                    </span>
                    <div className="sa-stack-xs" style={{ minWidth: 0, flex: 1 }}>
                      <span className="sa-text-sm sa-truncate" style={{ fontWeight: 500 }}>
                        {row.name || t("social.name")}
                      </span>
                      <span className="sa-text-xs sa-muted sa-truncate">
                        {row.link || t("social.link")}
                      </span>
                    </div>
                    <ChevronDown
                      size={15}
                      className="sa-muted"
                      style={{
                        transform: row.open ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 150ms ease",
                        flexShrink: 0,
                      }}
                    />
                  </button>

                  <Switch
                    checked={row.essential}
                    label={visibilityLabel}
                    onCheckedChange={(checked) => patch(index, { essential: checked })}
                  />

                  <Button
                    size="icon-sm"
                    variant="ghost"
                    style={{ color: "var(--sa-destructive)" }}
                    aria-label={t("common.delete")}
                    title={t("common.delete")}
                    onClick={(event: MouseEvent<HTMLButtonElement>) => {
                      event.stopPropagation();
                      removeRow(index);
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>

                {row.open && (
                  <div className="sa-accordion-body">
                    <div className="sa-grid-2">
                      <Field id={`social-name-${index}`} label={t("social.name")}>
                        <Input
                          id={`social-name-${index}`}
                          compact
                          value={row.name}
                          onChange={(event) => patch(index, { name: event.target.value })}
                        />
                      </Field>
                      <Field id={`social-icon-${index}`} label={t("social.icon")}>
                        <Input
                          id={`social-icon-${index}`}
                          compact
                          list={suggestionsId}
                          value={row.icon}
                          onChange={(event) => patch(index, { icon: event.target.value })}
                        />
                      </Field>
                    </div>
                    <Field id={`social-link-${index}`} label={t("social.link")}>
                      <Input
                        id={`social-link-${index}`}
                        compact
                        value={row.link}
                        onChange={(event) => patch(index, { link: event.target.value })}
                      />
                    </Field>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
