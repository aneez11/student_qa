import { memo, useState, useCallback } from "react";
import { Bookmark, Copy, Check } from "lucide-react";
import { useBookmarks } from "@/hooks/useBookmarks";
import QuestionContent from "@/components/QuestionContent";
import { cn } from "@/lib/utils";
import type { Question } from "@/lib/types";

interface QuestionCardProps {
  question: Question;
  groupName: string;
  gradeId?: string;
  chapterId?: string;
  chapterName?: string;
}

const QuestionCard = memo(
  ({ question, groupName, gradeId, chapterId, chapterName }: QuestionCardProps) => {
    const { isBookmarked, toggleBookmark } = useBookmarks();
    const [copied, setCopied] = useState(false);

    const canBookmark = Boolean(gradeId && chapterId && chapterName);
    const bookmarked =
      gradeId && chapterId
        ? isBookmarked(gradeId, chapterId, question.id, groupName)
        : false;

    const handleCopy = useCallback(async () => {
      const tempDiv = document.createElement("div");

      tempDiv.innerHTML = question.question || "";
      const qText = tempDiv.textContent || tempDiv.innerText || "";

      tempDiv.innerHTML = question.answer || "";
      const aText = tempDiv.textContent || tempDiv.innerText || "";

      const codeSection = question.code ? `\n\nCode:\n${question.code}` : "";
      const copyText = `Question:\n${qText}\n\nAnswer:\n${aText}${codeSection}`;

      try {
        await navigator.clipboard.writeText(copyText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error("Failed to copy text: ", err);
      }
    }, [question]);

    const handleBookmarkToggle = useCallback(() => {
      if (gradeId && chapterId && chapterName) {
        toggleBookmark(gradeId, chapterId, chapterName, groupName, question);
      }
    }, [gradeId, chapterId, chapterName, groupName, question, toggleBookmark]);

    return (
      <article className="group scroll-mt-40 rounded-xl border border-border bg-card transition-colors hover:border-border/80">
        <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-2.5">
          <span className="font-mono text-xs font-medium tabular-nums text-muted-foreground">
            {question.id}
          </span>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              title="Copy question and answer"
              aria-label="Copy question and answer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>

            {canBookmark && (
              <button
                type="button"
                onClick={handleBookmarkToggle}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  bookmarked
                    ? "text-amber-600 hover:bg-amber-500/10 dark:text-amber-400"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
                title={bookmarked ? "Remove bookmark" : "Bookmark question"}
                aria-label={bookmarked ? "Remove bookmark" : "Bookmark question"}
                aria-pressed={bookmarked}
              >
                <Bookmark className={cn("h-4 w-4", bookmarked && "fill-current")} />
              </button>
            )}
          </div>
        </div>

        <div className="px-4 py-4 sm:px-5">
          <QuestionContent question={question} />
        </div>
      </article>
    );
  },
);

QuestionCard.displayName = "QuestionCard";

export default QuestionCard;
