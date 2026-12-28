import { component$, type JSXOutput } from "@builder.io/qwik";
import type { Block } from "~/lib/admin/content";

const tags = { p: "p", h2: "h2", h3: "h3", quote: "blockquote" } as const;

export const ArticleText = component$<{ blocks: Block[] }>(({ blocks }) => {
  const nodes: JSXOutput[] = [];

  for (let index = 0; index < blocks.length; index += 1) {
    const { type, text } = blocks[index];

    if (type === "bullet" || type === "number") {
      const items = [text];
      while (blocks[index + 1]?.type === type) items.push(blocks[++index].text);
      const List = type === "number" ? "ol" : "ul";
      nodes.push(
        <List key={index}>
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </List>,
      );
      continue;
    }

    const Tag = tags[type];
    nodes.push(
      <Tag key={index} style={{ whiteSpace: "pre-line" }}>
        {text}
      </Tag>,
    );
  }

  return <>{nodes}</>;
});
