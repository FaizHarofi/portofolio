"use client";

import { useI18n } from "@/admin/I18nProvider";
import { createExtensions } from "@/admin/editor";
import { Button, Separator } from "@/admin/ui";
import type { JSONContent } from "@tiptap/core";
import { EditorContent, useEditor } from "@tiptap/react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Table,
  Underline,
  Undo2,
} from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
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

  const mark = (
    key: string,
    icon: React.ReactNode,
    label: string,
    run: () => void,
    active: boolean,
  ) => (
    <Button
      key={key}
      type="button"
      size="icon-sm"
      variant={active ? "secondary" : "ghost"}
      title={label}
      aria-label={label}
      disabled={!editor}
      onClick={run}
    >
      {icon}
    </Button>
  );

  return (
    <div className="sa-stack-xs">
      <div className="sa-editor-wrap">
        <div className="sa-editor-toolbar">
          {mark("undo", <Undo2 />, "Undo", () => editor?.chain().focus().undo().run(), false)}
          {mark("redo", <Redo2 />, "Redo", () => editor?.chain().focus().redo().run(), false)}

          <Separator orientation="vertical" />

          {mark(
            "h1",
            <Heading1 />,
            "H1",
            () => editor?.chain().focus().toggleHeading({ level: 1 }).run(),
            editor?.isActive("heading", { level: 1 }) ?? false,
          )}
          {mark(
            "h2",
            <Heading2 />,
            "H2",
            () => editor?.chain().focus().toggleHeading({ level: 2 }).run(),
            editor?.isActive("heading", { level: 2 }) ?? false,
          )}
          {mark(
            "h3",
            <Heading3 />,
            "H3",
            () => editor?.chain().focus().toggleHeading({ level: 3 }).run(),
            editor?.isActive("heading", { level: 3 }) ?? false,
          )}

          <Separator orientation="vertical" />

          {mark(
            "bold",
            <Bold />,
            "Bold",
            () => editor?.chain().focus().toggleBold().run(),
            editor?.isActive("bold") ?? false,
          )}
          {mark(
            "italic",
            <Italic />,
            "Italic",
            () => editor?.chain().focus().toggleItalic().run(),
            editor?.isActive("italic") ?? false,
          )}
          {mark(
            "underline",
            <Underline />,
            "Underline",
            () => editor?.chain().focus().toggleUnderline().run(),
            editor?.isActive("underline") ?? false,
          )}
          {mark(
            "strike",
            <Strikethrough />,
            "Strike",
            () => editor?.chain().focus().toggleStrike().run(),
            editor?.isActive("strike") ?? false,
          )}
          {mark(
            "code",
            <Code />,
            "Code",
            () => editor?.chain().focus().toggleCode().run(),
            editor?.isActive("code") ?? false,
          )}

          <Separator orientation="vertical" />

          {mark(
            "bullet",
            <List />,
            t("editor.bulletList"),
            () => editor?.chain().focus().toggleBulletList().run(),
            editor?.isActive("bulletList") ?? false,
          )}
          {mark(
            "ordered",
            <ListOrdered />,
            t("editor.orderedList"),
            () => editor?.chain().focus().toggleOrderedList().run(),
            editor?.isActive("orderedList") ?? false,
          )}
          {mark(
            "task",
            <ListChecks />,
            t("editor.taskList"),
            () => editor?.chain().focus().toggleTaskList().run(),
            editor?.isActive("taskList") ?? false,
          )}
          {mark(
            "quote",
            <Quote />,
            t("editor.blockquote"),
            () => editor?.chain().focus().toggleBlockquote().run(),
            editor?.isActive("blockquote") ?? false,
          )}
          {mark(
            "codeblock",
            <Code2 />,
            t("editor.codeBlock"),
            () => editor?.chain().focus().toggleCodeBlock().run(),
            editor?.isActive("codeBlock") ?? false,
          )}

          <Separator orientation="vertical" />

          {mark(
            "left",
            <AlignLeft />,
            "Left",
            () => editor?.chain().focus().setTextAlign("left").run(),
            editor?.isActive({ textAlign: "left" }) ?? false,
          )}
          {mark(
            "center",
            <AlignCenter />,
            "Center",
            () => editor?.chain().focus().setTextAlign("center").run(),
            editor?.isActive({ textAlign: "center" }) ?? false,
          )}
          {mark(
            "right",
            <AlignRight />,
            "Right",
            () => editor?.chain().focus().setTextAlign("right").run(),
            editor?.isActive({ textAlign: "right" }) ?? false,
          )}

          <Separator orientation="vertical" />

          {mark(
            "link",
            <Link2 />,
            t("editor.link"),
            () => {
              if (!editor) return;
              const previous = (editor.getAttributes("link").href as string | undefined) ?? "";
              const url = window.prompt(t("editor.linkUrl"), previous || "https://");
              if (url === null) return;
              if (url === "") {
                editor.chain().focus().extendMarkRange("link").unsetLink().run();
                return;
              }
              editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
            },
            editor?.isActive("link") ?? false,
          )}
          {mark(
            "image",
            <ImageIcon />,
            t("editor.insertImage"),
            () => setPickerOpen(true),
            false,
          )}
          {mark(
            "table",
            <Table />,
            t("editor.table"),
            () =>
              editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
            false,
          )}
        </div>

        <div className="sa-editor-body">
          <EditorContent editor={editor} className="rich-text" />
        </div>
      </div>

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => {
          editor?.chain().focus().setImage({ src: url, alt: "" }).run();
        }}
      />
    </div>
  );
}
