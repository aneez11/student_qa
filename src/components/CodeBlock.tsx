import { memo } from "react";
import { Light as SyntaxHighlighter } from "react-syntax-highlighter";
import python from "react-syntax-highlighter/dist/esm/languages/hljs/python";
import sql from "react-syntax-highlighter/dist/esm/languages/hljs/sql";
import xml from "react-syntax-highlighter/dist/esm/languages/hljs/xml";
import javascript from "react-syntax-highlighter/dist/esm/languages/hljs/javascript";
import plaintext from "react-syntax-highlighter/dist/esm/languages/hljs/plaintext";
import atomOneDark from "react-syntax-highlighter/dist/esm/styles/hljs/atom-one-dark";
import { CODE_LANGUAGES } from "@/lib/constants";

SyntaxHighlighter.registerLanguage("python", python);
SyntaxHighlighter.registerLanguage("sql", sql);
SyntaxHighlighter.registerLanguage("xml", xml);
SyntaxHighlighter.registerLanguage("javascript", javascript);
SyntaxHighlighter.registerLanguage("plaintext", plaintext);

const LANGUAGE_ALIASES: Record<string, string> = {
  html: "xml",
  js: "javascript",
  jsx: "javascript",
  ts: "javascript",
  math: "plaintext",
  text: "plaintext",
};

function resolveLanguage(language?: string): string {
  if (!language) return "plaintext";
  const normalized = language.toLowerCase().trim();
  return CODE_LANGUAGES.includes(normalized)
    ? normalized
    : (LANGUAGE_ALIASES[normalized] ?? "plaintext");
}

const CodeBlock = memo(({ code, language }: { code: string; language?: string }) => {
  const resolved = resolveLanguage(language);

  return (
    <figure className="mt-3 overflow-hidden rounded-lg border border-border">
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#282c34] px-3.5 py-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-white/50">
          {language || resolved}
        </span>
      </figcaption>
      <SyntaxHighlighter
        language={resolved}
        style={atomOneDark}
        customStyle={{
          margin: 0,
          padding: "0.875rem 1rem",
          fontSize: "0.8125rem",
          lineHeight: 1.65,
          background: "#282c34",
        }}
        codeTagProps={{ style: { fontFamily: "var(--font-mono)" } }}
      >
        {code.trimEnd()}
      </SyntaxHighlighter>
    </figure>
  );
});

CodeBlock.displayName = "CodeBlock";

export default CodeBlock;
