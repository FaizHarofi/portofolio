"use client";

import type { JSONContent } from "@tiptap/core";
import { Button, Column, IconButton, Line, Row, Text } from "@once-ui-system/core";
import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect, useState } from "react";
import { useI18n } from "@/admin/I18nProvider";
import { createExtensions } from "@/admin/editor";
import { MediaPicker } from "./MediaPicker";

interface EditorProps {
  value: JSONContent | null;
  onChange: (doc: JSONContent) => void;
}

export function Editor({ value, onChange }: EditorProps) {
  const { t } = useI18n();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [, bump] = useState(0);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: createExtensions(t("editor.placeholder")),
    content: value ?? { type: "doc", content: [{ type: "paragraph" }] },
    onUpdate: ({ editor: instance }) => onChange(instance.getJSON()),
  });

  useEffect(() => {
    if (!editor) return;
    const refresh = () => bump((count) => count + 1);
    editor.on("selectionUpdate", refresh);
    editor.on("transaction", refresh);
    return () => {
      editor.off("selectionUpdate", refresh);
      editor.off("transaction", refresh);
    };
  }, [editor]);

  const mark = (key: string, icon: string, label: string, run: () => void, active: boolean) => (
    <IconButton
      key={key}
      type="button"
      icon={icon}
      size="s"
      variant={active ? "secondary" : "ghost"}
      tooltip={label}
      disabled={!editor}
      onClick={run}
    />
  );

  const toolbar = (
    <Row
      fillWidth
      gap="4"
      wrap
      vertical="center"
      paddingX="8"
      paddingY="8"
      borderBottom="neutral-alpha-weak"
    >
      {mark("undo", "undo", "Undo", () => editor?.chain().focus().undo().run(), false)}
      {mark("redo", "redo", "Redo", () => editor?.chain().focus().redo().run(), false)}

      <Line background="neutral-alpha-medium" vert maxHeight="20" />

      {mark(
        "h1",
        "heading1",
        "H1",
        () => editor?.chain().focus().toggleHeading({ level: 1 }).run(),
        editor?.isActive("heading", { level: 1 }) ?? false,
      )}
      {mark(
        "h2",
        "heading2",
        "H2",
        () => editor?.chain().focus().toggleHeading({ level: 2 }).run(),
        editor?.isActive("heading", { level: 2 }) ?? false,
      )}
      {mark(
        "h3",
        "heading3",
        "H3",
        () => editor?.chain().focus().toggleHeading({ level: 3 }).run(),
        editor?.isActive("heading", { level: 3 }) ?? false,
      )}

      <Line background="neutral-alpha-medium" vert maxHeight="20" />

      {mark(
        "bold",
        "bold",
        "Bold",
        () => editor?.chain().focus().toggleBold().run(),
        editor?.isActive("bold") ?? false,
      )}
      {mark(
        "italic",
        "italic",
        "Italic",
        () => editor?.chain().focus().toggleItalic().run(),
        editor?.isActive("italic") ?? false,
      )}
      {mark(
        "underline",
        "underline",
        "Underline",
        () => editor?.chain().focus().toggleUnderline().run(),
        editor?.isActive("underline") ?? false,
      )}
      {mark(
        "strike",
        "strikethrough",
        "Strike",
        () => editor?.chain().focus().toggleStrike().run(),
        editor?.isActive("strike") ?? false,
      )}
      {mark(
        "code",
        "code",
        "Code",
        () => editor?.chain().focus().toggleCode().run(),
        editor?.isActive("code") ?? false,
      )}

      <Line background="neutral-alpha-medium" vert maxHeight="20" />

      {mark(
        "bullet",
        "listUnordered",
        t("editor.bulletList"),
        () => editor?.chain().focus().toggleBulletList().run(),
        editor?.isActive("bulletList") ?? false,
      )}
      {mark(
        "ordered",
        "listOrdered",
        t("editor.orderedList"),
        () => editor?.chain().focus().toggleOrderedList().run(),
        editor?.isActive("orderedList") ?? false,
      )}
      {mark(
        "task",
        "listCheck",
        t("editor.taskList"),
        () => editor?.chain().focus().toggleTaskList().run(),
        editor?.isActive("taskList") ?? false,
      )}
      {mark(
        "quote",
        "quote",
        t("editor.blockquote"),
        () => editor?.chain().focus().toggleBlockquote().run(),
        editor?.isActive("blockquote") ?? false,
      )}
      {mark(
        "codeblock",
        "code",
        t("editor.codeBlock"),
        () => editor?.chain().focus().toggleCodeBlock().run(),
        editor?.isActive("codeBlock") ?? false,
      )}

      <Line background="neutral-alpha-medium" vert maxHeight="20" />

      {mark(
        "left",
        "alignLeft",
        "Left",
        () => editor?.chain().focus().setTextAlign("left").run(),
        editor?.isActive({ textAlign: "left" }) ?? false,
      )}
      {mark(
        "center",
        "alignCenter",
        "Center",
        () => editor?.chain().focus().setTextAlign("center").run(),
        editor?.isActive({ textAlign: "center" }) ?? false,
      )}
      {mark(
        "right",
        "alignRight",
        "Right",
        () => editor?.chain().focus().setTextAlign("right").run(),
        editor?.isActive({ textAlign: "right" }) ?? false,
      )}

      <Line background="neutral-alpha-medium" vert maxHeight="20" />

      <IconButton
        type="button"
        icon="link"
        size="s"
        variant={editor?.isActive("link") ? "secondary" : "ghost"}
        tooltip={t("editor.link")}
        disabled={!editor}
        onClick={() => {
          if (!editor) return;
          const previous = (editor.getAttributes("link").href as string | undefined) ?? "";
          const url = window.prompt(t("editor.linkUrl"), previous || "https://");
          if (url === null) return;
          if (url === "") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
          }
          editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
        }}
      />
      <IconButton
        type="button"
        icon="image"
        size="s"
        variant="ghost"
        tooltip={t("editor.insertImage")}
        disabled={!editor}
        onClick={() => setPickerOpen(true)}
      />
      <IconButton
        type="button"
        icon="table"
        size="s"
        variant="ghost"
        tooltip={t("editor.table")}
        disabled={!editor}
        onClick={() =>
          editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        }
      />
    </Row>
  );

  return (
    <Column fillWidth>
      {toolbar}
      <Column
        fillWidth
        background="page"
        borderBottom="neutral-alpha-weak"
        padding="16"
        style={{
          minHeight: "20rem",
          borderBottomLeftRadius: "var(--radius-m)",
          borderBottomRightRadius: "var(--radius-m)",
        }}
      >
        <EditorContent editor={editor} className="rich-text" />
      </Column>

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => {
          editor?.chain().focus().setImage({ src: url, alt: "" }).run();
        }}
      />

      <Text variant="body-default-xs" onBackground="neutral-weak" marginTop="8">
        {t("common.content")}
      </Text>
    </Column>
  );
}
