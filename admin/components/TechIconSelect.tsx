"use client";

import { useI18n } from "@/admin/I18nProvider";
import { TechIcon } from "@/components/TechIcon";
import {
  TECH_ICON_CATALOG,
  TECH_ICON_CATEGORIES,
  type TechIconCategory,
  type TechIconOption,
  getTechIconLabel,
  parseTechList,
  stackIconName,
  techIconKey,
} from "@/utils/techIcons";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronsUpDown, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

type CategoryFilter = "all" | TechIconCategory;

function normalizeExact(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9+#]/g, "");
}

function matchesOption(option: TechIconOption, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (option.label.toLowerCase().includes(q)) return true;
  if (option.slug.toLowerCase().includes(q)) return true;
  if (option.stackIcon?.toLowerCase().includes(q)) return true;
  return Boolean(option.keywords?.some((kw) => kw.toLowerCase().includes(q)));
}

function isSameTech(a: string, option: TechIconOption): boolean {
  const norm = normalizeExact(a);
  if (!norm) return false;
  if (norm === normalizeExact(option.slug)) return true;
  if (norm === normalizeExact(option.label)) return true;
  if (option.stackIcon && norm === normalizeExact(option.stackIcon)) return true;
  return Boolean(option.keywords?.some((kw) => normalizeExact(kw) === norm));
}

function buildGroupedOptions(
  query: string,
  activeCategory: CategoryFilter,
  language: "id" | "en",
): Array<{ category: TechIconCategory; title: string; items: TechIconOption[] }> {
  const hasQuery = query.trim().length > 0;
  const groups: Array<{ category: TechIconCategory; title: string; items: TechIconOption[] }> = [];

  for (const cat of TECH_ICON_CATEGORIES) {
    if (!hasQuery && activeCategory !== "all" && activeCategory !== cat.id) {
      continue;
    }
    const items = TECH_ICON_CATALOG.filter(
      (item) => item.category === cat.id && matchesOption(item, query),
    );
    if (items.length > 0) {
      groups.push({
        category: cat.id,
        title: cat.label[language],
        items,
      });
    }
  }
  return groups;
}

function CategoryTabs({
  active,
  onChange,
  language,
}: {
  active: CategoryFilter;
  onChange: (next: CategoryFilter) => void;
  language: "id" | "en";
}) {
  return (
    <div className="sa-tech-tabs" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={active === "all"}
        className={`sa-tech-tab${active === "all" ? " sa-tech-tab--active" : ""}`}
        onClick={() => onChange("all")}
      >
        {language === "id" ? "Semua" : "All"}
      </button>
      {TECH_ICON_CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          type="button"
          role="tab"
          aria-selected={active === cat.id}
          className={`sa-tech-tab${active === cat.id ? " sa-tech-tab--active" : ""}`}
          onClick={() => onChange(cat.id)}
        >
          {cat.shortLabel[language]}
        </button>
      ))}
    </div>
  );
}

interface TechIconSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function TechIconSelect({
  id,
  value,
  onChange,
  placeholder,
}: TechIconSelectProps) {
  const { language } = useI18n();
  const lang = language === "id" ? "id" : "en";
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");

  const groups = useMemo(
    () => buildGroupedOptions(query, activeCategory, lang),
    [query, activeCategory, lang],
  );

  const selectedLabel = value ? getTechIconLabel(value) : "";
  const hasIcon = Boolean(value && (stackIconName(value) || techIconKey(value)));
  const placeholderText =
    placeholder ?? (lang === "id" ? "Pilih tech icon..." : "Select tech icon...");
  const searchPlaceholder =
    lang === "id" ? "Cari bahasa, framework, tools..." : "Search language, framework, tools...";
  const emptyText =
    lang === "id" ? "Teknologi tidak ditemukan." : "No technology found.";

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery("");
          setActiveCategory("all");
        }
      }}
    >
      <Popover.Trigger asChild>
        <button
          id={id}
          type="button"
          className="sa-tech-trigger"
          aria-expanded={open}
        >
          <span className="sa-tech-trigger-value">
            {hasIcon ? (
              <TechIcon name={value} size={18} withTooltip={false} />
            ) : null}
            <span className={value ? "" : "sa-tech-placeholder"}>
              {selectedLabel || placeholderText}
            </span>
          </span>
          <span className="sa-tech-trigger-actions">
            {value && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Clear selection"
                className="sa-tech-clear"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onChange("");
                }}
              >
                <X size={13} />
              </span>
            )}
            <ChevronsUpDown size={14} className="sa-tech-chevron" />
          </span>
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="sa-tech-popover"
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <div className="sa-tech-search">
            <Search size={14} className="sa-tech-search-icon" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="sa-tech-search-input"
            />
            {query && (
              <button
                type="button"
                className="sa-tech-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {!query.trim() && (
            <CategoryTabs
              active={activeCategory}
              onChange={setActiveCategory}
              language={lang}
            />
          )}

          <div className="sa-tech-list" role="listbox">
            {groups.length === 0 ? (
              <div className="sa-tech-empty">{emptyText}</div>
            ) : (
              groups.map((group) => (
                <div key={group.category} className="sa-tech-group">
                  <div className="sa-tech-group-label">{group.title}</div>
                  {group.items.map((option) => {
                    const selected = isSameTech(value, option);
                    return (
                      <button
                        key={option.slug}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`sa-tech-option${selected ? " sa-tech-option--selected" : ""}`}
                        onClick={() => {
                          onChange(option.label);
                          setOpen(false);
                          setQuery("");
                          setActiveCategory("all");
                        }}
                      >
                        <span className="sa-tech-option-left">
                          <TechIcon name={option.slug} size={18} withTooltip={false} />
                          <span>{option.label}</span>
                        </span>
                        {selected && <Check size={14} className="sa-tech-check" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

interface TechStackMultiSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
}

export function TechStackMultiSelect({
  id,
  value,
  onChange,
}: TechStackMultiSelectProps) {
  const { language } = useI18n();
  const lang = language === "id" ? "id" : "en";
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");

  const selectedItems = useMemo(() => parseTechList(value), [value]);

  const groups = useMemo(
    () => buildGroupedOptions(query, activeCategory, lang),
    [query, activeCategory, lang],
  );

  const toggleOption = (option: TechIconOption) => {
    const exists = selectedItems.some((item) => isSameTech(item, option));
    const next = exists
      ? selectedItems.filter((item) => !isSameTech(item, option))
      : [...selectedItems, option.label];
    onChange(next.join(", "));
  };

  const removeItem = (target: string) => {
    onChange(selectedItems.filter((item) => item !== target).join(", "));
  };

  const addCustom = () => {
    const clean = query.trim();
    if (!clean) return;
    const exists = selectedItems.some(
      (item) => item.toLowerCase() === clean.toLowerCase(),
    );
    if (!exists) {
      onChange([...selectedItems, clean].join(", "));
    }
    setQuery("");
  };

  const placeholderText =
    lang === "id" ? "Pilih tech stack..." : "Select tech stack...";
  const searchPlaceholder =
    lang === "id" ? "Cari atau tambah teknologi..." : "Search or add technology...";
  const addCustomText =
    lang === "id" ? `Tambah "${query.trim()}"` : `Add "${query.trim()}"`;

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery("");
          setActiveCategory("all");
        }
      }}
    >
      <Popover.Trigger asChild>
        <div
          id={id}
          role="button"
          tabIndex={0}
          className="sa-tech-trigger sa-tech-trigger--multi"
          aria-expanded={open}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setOpen((prev) => !prev);
            }
          }}
        >
          <span className="sa-tech-chips">
            {selectedItems.length === 0 ? (
              <span className="sa-tech-placeholder">{placeholderText}</span>
            ) : (
              selectedItems.map((item) => (
                <span key={item} className="sa-tech-chip">
                  <TechIcon name={item} size={14} withTooltip={false} />
                  <span>{getTechIconLabel(item)}</span>
                  <button
                    type="button"
                    className="sa-tech-chip-remove"
                    aria-label={`Remove ${item}`}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      removeItem(item);
                    }}
                  >
                    <X size={11} />
                  </button>
                </span>
              ))
            )}
          </span>
          <ChevronsUpDown size={14} className="sa-tech-chevron" />
        </div>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="sa-tech-popover"
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <div className="sa-tech-search">
            <Search size={14} className="sa-tech-search-icon" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && groups.length === 0 && query.trim()) {
                  event.preventDefault();
                  addCustom();
                }
              }}
              placeholder={searchPlaceholder}
              className="sa-tech-search-input"
            />
            {query && (
              <button
                type="button"
                className="sa-tech-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {!query.trim() && (
            <CategoryTabs
              active={activeCategory}
              onChange={setActiveCategory}
              language={lang}
            />
          )}

          <div className="sa-tech-list" role="listbox">
            {groups.length === 0 ? (
              query.trim() ? (
                <button
                  type="button"
                  className="sa-tech-option"
                  onClick={addCustom}
                >
                  <span className="sa-tech-option-left">{addCustomText}</span>
                </button>
              ) : (
                <div className="sa-tech-empty">—</div>
              )
            ) : (
              groups.map((group) => (
                <div key={group.category} className="sa-tech-group">
                  <div className="sa-tech-group-label">{group.title}</div>
                  {group.items.map((option) => {
                    const selected = selectedItems.some((item) =>
                      isSameTech(item, option),
                    );
                    return (
                      <button
                        key={option.slug}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`sa-tech-option${selected ? " sa-tech-option--selected" : ""}`}
                        onClick={() => toggleOption(option)}
                      >
                        <span className="sa-tech-option-left">
                          <TechIcon name={option.slug} size={18} withTooltip={false} />
                          <span>{option.label}</span>
                        </span>
                        {selected && <Check size={14} className="sa-tech-check" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
