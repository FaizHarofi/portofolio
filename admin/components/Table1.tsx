"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Button, Checkbox, Input } from "@/admin/ui";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useState } from "react";

type Align = "start" | "center" | "end";

export type TableColumn<T = Record<string, unknown>> = {
  key: string;
  title: React.ReactNode;
  render: (item: T, index: number) => React.ReactNode;
  align?: Align;
};

export type Table1Props<T = Record<string, unknown>> = {
  id?: string;
  data: T[];
  columns: TableColumn<T>[];
  selectable?: boolean;
  getId?: (item: T, index: number) => string;
  itemsPerPageOptions?: number[];
  initialItemsPerPage?: number;
  heading?: React.ReactNode;
  toolbarExtra?: React.ReactNode;
  showSearch?: boolean;
  filterFn?: (item: T, query: string) => boolean;
  onSelectionChange?: (ids: Set<string>) => void;
};

export function Table1<T = Record<string, unknown>>({
  id,
  data,
  columns,
  selectable = false,
  getId,
  itemsPerPageOptions = [5, 10, 25, 50],
  initialItemsPerPage = 10,
  heading,
  toolbarExtra,
  showSearch = true,
  filterFn,
  onSelectionChange,
}: Table1Props<T>) {
  const { t } = useI18n();
  const [itemsPerPage, setItemsPerPage] = useState(initialItemsPerPage);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState(new Set<string>());

  const filteredContent = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data;
    if (filterFn) return data.filter((item) => filterFn(item, q));
    return data.filter((item) => JSON.stringify(item).toLowerCase().includes(q));
  }, [search, data, filterFn]);

  const totalPages = Math.max(1, Math.ceil(filteredContent.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedItems = filteredContent.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, itemsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const resolveId = (item: T, index: number) => (getId ? getId(item, index) : String(index));
  const isSelected = (itemId: string) => selectedItems.has(itemId);

  const toggleSelect = (itemId: string) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      onSelectionChange?.(next);
      return next;
    });
  };

  const currentPageIds = paginatedItems.map((item, idx) => resolveId(item, startIndex + idx));
  const allCurrentSelected =
    currentPageIds.length > 0 && currentPageIds.every((itemId) => selectedItems.has(itemId));
  const someCurrentSelected = currentPageIds.some((itemId) => selectedItems.has(itemId));

  const toggleSelectAllCurrent = () => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (allCurrentSelected) {
        currentPageIds.forEach((itemId) => next.delete(itemId));
      } else {
        currentPageIds.forEach((itemId) => next.add(itemId));
      }
      onSelectionChange?.(next);
      return next;
    });
  };

  return (
    <div id={id} className="sa-stack-sm">
      <div className="sa-row-between">
        <div className="sa-row-wrap">
          {selectable && someCurrentSelected ? (
            <span className="sa-text-sm" style={{ fontWeight: 500 }}>
              {selectedItems.size} {t("table.selected")}
            </span>
          ) : (
            heading
          )}
          {toolbarExtra}
        </div>
        {showSearch && (
          <div style={{ width: "100%", maxWidth: 260 }}>
            <Input
              id="table-search"
              compact
              placeholder={t("table.searchPlaceholder")}
              value={search}
              prefixIcon={<Search />}
              suffixAction={
                search.length > 0 ? (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("table.clear")}
                    onClick={() => setSearch("")}
                  >
                    <X />
                  </Button>
                ) : undefined
              }
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        )}
      </div>

      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              {selectable && (
                <th style={{ width: 40 }}>
                  <Checkbox
                    checked={allCurrentSelected}
                    indeterminate={someCurrentSelected && !allCurrentSelected}
                    onCheckedChange={toggleSelectAllCurrent}
                  />
                </th>
              )}
              {columns.map((col, idx) => (
                <th
                  key={`head-${col.key}-${idx}`}
                  style={{
                    textAlign:
                      col.align === "end" ? "right" : col.align === "center" ? "center" : "left",
                  }}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedItems.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  style={{ textAlign: "center", padding: "36px 16px" }}
                >
                  <div className="sa-stack-sm" style={{ alignItems: "center" }}>
                    <span className="sa-muted">
                      {t("table.noResults")}
                      {search ? ` "${search}"` : ""}
                    </span>
                    {showSearch && search && (
                      <Button variant="outline" size="sm" onClick={() => setSearch("")}>
                        {t("table.clearSearch")}
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              paginatedItems.map((item, idx) => {
                const globalIndex = startIndex + idx;
                const rowId = resolveId(item, globalIndex);
                return (
                  <tr key={`row-${rowId}`}>
                    {selectable && (
                      <td>
                        <Checkbox
                          checked={isSelected(rowId)}
                          onCheckedChange={() => toggleSelect(rowId)}
                        />
                      </td>
                    )}
                    {columns.map((col, cIdx) => (
                      <td
                        key={`cell-${rowId}-${col.key}-${cIdx}`}
                        style={{
                          textAlign:
                            col.align === "end"
                              ? "right"
                              : col.align === "center"
                                ? "center"
                                : "left",
                        }}
                      >
                        {col.render(item, globalIndex)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="sa-row-between">
        <span className="sa-text-xs sa-muted">
          {filteredContent.length} {t("dashboard.itemsUnit")} · {safePage} / {totalPages}
        </span>

        <div className="sa-row" style={{ gap: 6 }}>
          <select
            aria-label="Rows per page"
            className="sa-input sa-input--sm"
            style={{ width: 72, background: "var(--sa-card)" }}
            value={itemsPerPage}
            onChange={(event) => setItemsPerPage(Number(event.target.value))}
          >
            {itemsPerPageOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="icon-sm"
            disabled={safePage === 1}
            aria-label="Previous page"
            onClick={() => setCurrentPage(safePage - 1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            disabled={safePage === totalPages}
            aria-label="Next page"
            onClick={() => setCurrentPage(safePage + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
