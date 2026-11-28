import { memo, useCallback } from "react";
import type { ReactNode } from "react";
import { BlockMath, InlineMath } from "react-katex";
import "katex/dist/katex.min.css";
import CodeBlock from "@/components/CodeBlock";
import type { Question } from "@/lib/types";

const hasMarkup = (value?: string) => Boolean(value && /<[a-z][\s\S]*>/i.test(value));

const Html = ({ html, className }: { html?: string; className?: string }) => {
  if (!html) return null;
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};

const BULLET = /^\s*[•\-*]\s+/;

const Block = ({ text }: { text: string }) => {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);

  if (lines.length > 1 && lines.every((line) => BULLET.test(line))) {
    return (
      <ul>
        {lines.map((line, index) => (
          <li key={index}>{line.replace(BULLET, "")}</li>
        ))}
      </ul>
    );
  }

  return (
    <p>
      {lines.map((line, index) => (
        <span key={index}>
          {index > 0 && <br />}
          {line}
        </span>
      ))}
    </p>
  );
};

const Paragraphs = ({ text, className }: { text: string; className?: string }) => {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className={className}>
      {blocks.map((block, index) => (
        <Block key={index} text={block} />
      ))}
    </div>
  );
};

const Prose = ({ value, className }: { value?: string; className?: string }) => {
  if (!value) return null;
  return hasMarkup(value) ? (
    <Html html={value} className={className} />
  ) : (
    <Paragraphs text={value} className={className} />
  );
};

const MathText = memo(({ text, block }: { text?: string; block?: boolean }) => {
  const renderMathText = useCallback((value: string) => {
    const parts = value.split(/(\$\$[\s\S]*?\$\$|\$[^$]*?\$)/g);

    return parts.filter(Boolean).map((part, index) => {
      if (part.startsWith("$$") && part.endsWith("$$")) {
        return <BlockMath key={index} math={part.slice(2, -2)} />;
      }
      if (part.startsWith("$") && part.endsWith("$")) {
        return <InlineMath key={index} math={part.slice(1, -1)} />;
      }
      return <span key={index}>{part}</span>;
    });
  }, []);

  if (!text) return null;

  return block ? (
    <div className="rich-text text-[0.9375rem] leading-7">{renderMathText(text)}</div>
  ) : (
    <span>{renderMathText(text)}</span>
  );
});

MathText.displayName = "MathText";

const DataTable = memo(({ question }: { question: Question }) => {
  const table = question.table_data;
  if (!table?.headers?.length) return null;

  return (
    <div className="mt-3 overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[32rem] border-collapse text-sm">
        <thead>
          <tr className="bg-muted/70">
            {table.headers.map((header, index) => (
              <th
                key={index}
                className="border-b border-border px-3 py-2 text-left font-semibold text-foreground"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-border/70 last:border-0">
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className="px-3 py-2 align-top leading-6 text-foreground/90"
                  dangerouslySetInnerHTML={{ __html: cell }}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

DataTable.displayName = "DataTable";

const AnswerSection = ({ children }: { children: ReactNode }) => (
  <div className="border-l-2 border-border pl-3.5 sm:pl-4">
    <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
      Answer
    </div>
    <div className="space-y-3">{children}</div>
  </div>
);

interface QuestionContentProps {
  question: Question;
}

export const QuestionContent = memo(({ question }: QuestionContentProps) => {
  const isMath = question.content_type === "math_problem";
  const isEquation = question.content_type === "equation";
  const hasAnswer = Boolean(question.answer?.trim());

  const answerBody = (
    <>
      {isMath ? (
        <MathText text={question.answer} block />
      ) : (
        <Prose value={question.answer} className="rich-text text-[0.9375rem] leading-7" />
      )}
      {question.content_type === "table" && <DataTable question={question} />}
      {question.code && <CodeBlock code={question.code} language={question.language} />}
    </>
  );

  if (isEquation) {
    return (
      <div className="space-y-3">
        <Prose value={question.question} className="rich-text text-base leading-relaxed" />
        {question.equation && (
          <div className="rounded-lg border border-border bg-muted/40 px-4 py-4 text-center">
            <BlockMath math={question.equation} />
          </div>
        )}
        {hasAnswer && <AnswerSection>{answerBody}</AnswerSection>}
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {isMath ? (
        <div className="text-base font-medium leading-relaxed">
          <MathText text={question.question} />
        </div>
      ) : (
        <Prose value={question.question} className="rich-text text-base font-medium leading-relaxed" />
      )}

      {hasAnswer ? (
        <AnswerSection>{answerBody}</AnswerSection>
      ) : (
        <>
          {question.content_type === "table" && (
            <AnswerSection>
              <DataTable question={question} />
            </AnswerSection>
          )}
          {question.code && (
            <AnswerSection>
              <CodeBlock code={question.code} language={question.language} />
            </AnswerSection>
          )}
        </>
      )}
    </div>
  );
});

QuestionContent.displayName = "QuestionContent";

export default QuestionContent;
