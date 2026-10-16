import { generateHTML, type Extensions, type JSONContent } from "@tiptap/core";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import { TextAlign } from "@tiptap/extension-text-align";
import { UniqueID } from "@tiptap/extension-unique-id";
import StarterKit from "@tiptap/starter-kit";
import { slugify } from "transliteration";

export function createExtensions(placeholder: string): Extensions {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4] },
      link: {
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      },
      codeBlock: { HTMLAttributes: { class: "code-block" } },
    }),
    UniqueID.configure({
      types: ["heading"],
      attributeName: "id",
      generateID: ({ node }) => slugify(node.textContent || "section"),
    }),
    TextAlign.configure({ types: ["heading", "paragraph", "image"] }),
    Table.configure({ resizable: true }),
    TableRow,
    TableHeader,
    TableCell,
    Image.configure({ inline: false, allowBase64: false }),
    Highlight,
    TaskList,
    TaskItem.configure({ nested: true }),
    Placeholder.configure({ placeholder }),
  ];
}

export function documentToHtml(doc: JSONContent | null | undefined): string {
  if (!doc) return "";

  try {
    return generateHTML(doc, createExtensions(""));
  } catch (error) {
    console.error("[editor] gagal render HTML", error);
    return "";
  }
}
