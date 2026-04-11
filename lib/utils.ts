import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ParsedContent {
  type: "text" | "code";
  content: string;
  language?: string;
}

export function parseMessageContent(text: string): ParsedContent[] {
  const result: ParsedContent[] = [];
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)\n```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    // Add text before code block
    if (match.index > lastIndex) {
      const textContent = text.slice(lastIndex, match.index).trim();
      if (textContent) {
        result.push({ type: "text", content: textContent });
      }
    }

    // Add code block
    const language = match[1] || "javascript";
    const code = match[2];
    result.push({ type: "code", content: code, language: `language-${language}` });

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    const textContent = text.slice(lastIndex).trim();
    if (textContent) {
      result.push({ type: "text", content: textContent });
    }
  }

  // If no code blocks found, return the entire text as one
  if (result.length === 0) {
    result.push({ type: "text", content: text });
  }

  return result;
}
