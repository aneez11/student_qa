import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUp, ChevronDown, Search, X } from "lucide-react";
import QuestionCard from "@/components/QuestionCard";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDataFetch } from "@/hooks/useDataFetch";
import { useDebouncedSearch } from "@/hooks/useDebounce";
import { API_ENDPOINTS, SCROLL_THRESHOLD } from "@/lib/constants";
import { filterQuestions, scrollToTop } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import type { Chapters } from "@/lib/types";

const Chapter = () => {
  const { gradeId, chapterId } = useParams();
  const [groupFilter, setGroupFilter] = useState("all");
    const [showScrollTop, setShowScrollTop] = useState(false);

  const { searchValue, debouncedSearchValue, setSearchValue } = useDebouncedSearch();
  const chapterUrl = gradeId && chapterId ? API_ENDPOINTS.CHAPTER_DATA(gradeId, chapterId) : null;
  const { data: chapterData, loading, error } = useDataFetch<Chapters>(chapterUrl);

  const breadcrumbs = useMemo(
    () => [
      { label: "Home", to: "/" },
      { label: `Grade ${gradeId}`, to: `/grade/${gradeId}` },
      { label: chapterData?.name || `Chapter ${chapterId}` },
    ],
    [chapterData?.name, chapterId, gradeId],
  );

  const filteredGroups = useMemo(() => {
    if (!chapterData) return [];
    return filterQuestions(chapterData.questions, debouncedSearchValue, groupFilter);
  }, [chapterData, debouncedSearchValue, groupFilter]);

  const totalQuestions = useMemo(
    () =>
      chapterData?.questions.reduce((total, group) => total + group.questions.length, 0) ?? 0,
    [chapterData],
  );

  const visibleQuestions = useMemo(
    () => filteredGroups.reduce((total, group) => total + group.questions.length, 0),
    [filteredGroups],
  );

  const hasActiveFilters = groupFilter !== "all" || searchValue.trim().length > 0;

  const clearFilters = useCallback(() => {
    setGroupFilter("all");
    setSearchValue("");
  }, [setSearchValue]);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > SCROLL_THRESHOLD);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar breadcrumbs={breadcrumbs} />
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6" aria-busy="true">
          <div className="space-y-3">
            <div className="h-7 w-2/3 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-1/3 animate-pulse rounded-md bg-muted/70" />
          </div>
          <div className="mt-8 space-y-4">
            {[0, 1, 2].map((item) => (
              <div key={item} className="rounded-xl border border-border p-5">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="mt-4 h-3 w-full animate-pulse rounded bg-muted/70" />
                <div className="mt-2 h-3 w-11/12 animate-pulse rounded bg-muted/70" />
                <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-muted/70" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen">
        <Navbar breadcrumbs={breadcrumbs} />
        <div className="mx-auto max-w-md px-4 py-16 text-center sm:px-6">
          <h1 className="text-lg font-semibold">Could not load this chapter</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Button asChild variant="outline" className="mt-6">
            <Link to={`/grade/${gradeId}`}>Back to grade</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      <Navbar breadcrumbs={breadcrumbs} />

      <main className="mx-auto max-w-2xl px-4 sm:px-6">
        <header className="pt-8 sm:pt-10">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Grade {gradeId} · Chapter {chapterData?.chapter_no ?? chapterId}
          </p>
          <h1 className="mt-2 max-w-[36ch] text-balance text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {chapterData?.name || `Chapter ${chapterId}`}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {totalQuestions} question{totalQuestions === 1 ? "" : "s"} · {chapterData?.questions.length}{" "}
            group{chapterData?.questions.length === 1 ? "" : "s"}
          </p>
        </header>

        <div className="mt-6 border-b border-border pb-3 sm:sticky sm:top-14 sm:z-30 sm:-mx-6 sm:bg-background/90 sm:px-6 sm:pt-3 sm:backdrop-blur-md">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              inputMode="search"
              placeholder="Search questions and answers"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              className="h-10 rounded-lg bg-card pl-9 pr-9"
              aria-label="Search questions and answers"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => setSearchValue("")}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {chapterData && chapterData.questions.length > 1 && (
              <div className="relative min-w-0 flex-1">
                <select
                  value={groupFilter}
                  onChange={(event) => setGroupFilter(event.target.value)}
                  aria-label="Filter by question group"
                  className="h-9 w-full appearance-none rounded-lg border border-border bg-card pl-3 pr-8 text-sm font-medium text-foreground outline-none transition-colors hover:border-border/80 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <option value="all">All {chapterData.questions.length} groups</option>
                  {chapterData.questions.map((group) => (
                    <option key={group.question_group} value={group.question_group}>
                      {group.question_group} ({group.questions.length})
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            )}
          </div>
        </div>

        {hasActiveFilters && (
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            Showing {visibleQuestions} of {totalQuestions}
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Reset
            </button>
          </p>
        )}

        <div className="mt-6 space-y-8">
          {filteredGroups.map((group) => (
            <section key={group.question_group} aria-labelledby={`group-${group.question_group}`}>
              <h2
                id={`group-${group.question_group}`}
                className="mb-3 flex items-baseline gap-2 text-sm font-semibold tracking-tight text-foreground"
              >
                {group.question_group}
                <span className="text-xs font-normal tabular-nums text-muted-foreground">
                  {group.questions.length}
                </span>
              </h2>

              <div className="space-y-2.5">
                {group.questions.map((question) => (
                  <QuestionCard
                    key={`${group.question_group}-${question.id}-${question.content_type}`}
                    question={question}
                    groupName={group.question_group}
                    gradeId={gradeId}
                    chapterId={chapterId}
                    chapterName={chapterData?.name}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        {filteredGroups.length === 0 && (
          <div className="mt-16 rounded-xl border border-dashed border-border px-6 py-12 text-center">
            <p className="font-medium">No questions match your filters</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different phrase or reset the filters.
            </p>
            <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
              Reset filters
            </Button>
          </div>
        )}
      </main>

      <Button
        onClick={() => scrollToTop()}
        className={cn(
          "fixed bottom-5 right-5 h-10 w-10 rounded-full shadow-lg transition-opacity",
          showScrollTop ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        size="icon"
        aria-label="Scroll to top"
        tabIndex={showScrollTop ? 0 : -1}
      >
        <ArrowUp className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default Chapter;
