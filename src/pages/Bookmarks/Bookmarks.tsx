import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBookmarks } from "@/hooks/useBookmarks";
import { Navbar } from "@/components/Navbar";
import QuestionContent from "@/components/QuestionContent";

export default function Bookmarks() {
  const { bookmarks, removeBookmark } = useBookmarks();
  const [search, setSearch] = useState("");

  const filteredBookmarks = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return bookmarks;

    return bookmarks.filter((bookmark) => {
      const { question } = bookmark;
      const questionText = question.question.replace(/<[^>]+>/g, " ").toLowerCase();
      const answerText = (question.answer ?? "").replace(/<[^>]+>/g, " ").toLowerCase();

      return (
        questionText.includes(query) ||
        answerText.includes(query) ||
        bookmark.chapterName.toLowerCase().includes(query) ||
        bookmark.groupName.toLowerCase().includes(query)
      );
    });
  }, [bookmarks, search]);

  return (
    <div className="min-h-screen pb-20">
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-3 pt-8 sm:pt-10">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Saved questions</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {bookmarks.length} question{bookmarks.length === 1 ? "" : "s"} bookmarked in this browser
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link to="/">Browse chapters</Link>
          </Button>
        </header>

        {bookmarks.length > 0 && (
          <div className="relative mt-6">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              placeholder="Search saved questions"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 rounded-lg pl-9 pr-9"
              aria-label="Search saved questions"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {filteredBookmarks.length > 0 ? (
          <div className="mt-6 space-y-4">
            {filteredBookmarks.map((bookmark) => (
              <article
                key={`${bookmark.gradeId}-${bookmark.chapterId}-${bookmark.question.id}-${bookmark.groupName}`}
                className="rounded-xl border border-border bg-card"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-2.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span className="rounded-full bg-muted px-2 py-0.5 font-medium tabular-nums">
                      Grade {bookmark.gradeId}
                    </span>
                    <Link
                      to={`/grade/${bookmark.gradeId}/${bookmark.chapterId}`}
                      className="max-w-[12rem] truncate font-medium text-foreground hover:text-primary"
                    >
                      {bookmark.chapterName}
                    </Link>
                    <span aria-hidden="true" className="text-muted-foreground/40">
                      ·
                    </span>
                    <span className="max-w-[10rem] truncate">{bookmark.groupName}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeBookmark(
                        bookmark.gradeId,
                        bookmark.chapterId,
                        bookmark.question.id,
                        bookmark.groupName,
                      )
                    }
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    title="Remove bookmark"
                    aria-label="Remove bookmark"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="px-4 py-4 sm:px-5">
                  <QuestionContent question={bookmark.question} />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
              {bookmarks.length === 0 ? (
                <Bookmark className="h-5 w-5" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </span>
            <p className="mt-4 font-medium">
              {bookmarks.length === 0 ? "No saved questions yet" : "No matches for that search"}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
              {bookmarks.length === 0
                ? "Tap the bookmark icon on any question to keep it here for later review."
                : "Try a different keyword, or clear the search to see everything."}
            </p>
            {bookmarks.length === 0 && (
              <Button asChild variant="outline" size="sm" className="mt-5">
                <Link to="/">Browse chapters</Link>
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
