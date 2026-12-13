function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Flattens a React node tree into readable text (seed JSX → plain string). */
export function reactNodeToText(node: unknown): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(reactNodeToText).join("");
  if (isPlainObject(node) && "$$typeof" in node) {
    const children = (node.props as Record<string, unknown> | undefined)?.children;
    if (Array.isArray(children)) return children.map(reactNodeToText).join("\n");
    return reactNodeToText(children);
  }
  return "";
}
