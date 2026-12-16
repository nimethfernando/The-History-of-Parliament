import React from "react";

interface MarkdownRendererProps {
  content: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="article-prose">
      {blocks.map((block, idx) => {
        if (block.startsWith("## ")) {
          return <h2 key={idx}>{renderInlineFormatting(block.slice(3).trim())}</h2>;
        }
        if (block.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="font-display text-2xl font-bold text-[#1c2026] mt-7 mb-3"
            >
              {renderInlineFormatting(block.slice(4).trim())}
            </h3>
          );
        }
        if (block.startsWith("> ")) {
          const quoteText = block
            .split("\n")
            .map((line) => line.replace(/^>\s?/, ""))
            .join(" ");
          return <blockquote key={idx}>{renderInlineFormatting(quoteText)}</blockquote>;
        }
        if (block.split("\n").every((line) => line.trim().startsWith("- "))) {
          const items = block
            .split("\n")
            .map((line) => line.trim().replace(/^-\s+/, ""));
          return (
            <ul key={idx}>
              {items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineFormatting(item)}</li>
              ))}
            </ul>
          );
        }

        return <p key={idx}>{renderInlineFormatting(block)}</p>;
      })}
    </div>
  );
}
