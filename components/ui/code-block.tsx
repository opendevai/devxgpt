import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { tomorrow } from "react-syntax-highlighter/dist/esm/styles/prism";

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language = "language-plaintext" }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Extract language from markdown code block format
  const lang = language.replace("language-", "") || "javascript";

  return (
    <div className="relative my-4 rounded-lg border border-gray-300 bg-gray-50 overflow-hidden">
      <div className="flex items-center justify-between bg-gray-100 px-4 py-2 border-b border-gray-300">
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          {lang}
        </span>
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-2 rounded px-3 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-900"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-green-600" />
              <span className="text-green-600">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <SyntaxHighlighter
          language={lang}
          style={tomorrow}
          customStyle={{
            padding: 0,
            margin: 0,
            backgroundColor: "transparent",
            fontSize: "13px",
            lineHeight: "1.5",
          }}
          showLineNumbers={code.split("\n").length > 5}
          wrapLines={true}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
