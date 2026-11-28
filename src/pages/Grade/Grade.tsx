import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import type { Chapters } from "@/lib/types";
import { API_ENDPOINTS, GRADE_DATA } from "@/lib/constants";
import { getTotalQuestions } from "@/lib/helpers";

const Grade = () => {
  const { gradeId } = useParams();
  const [chapterIds, setChapterIds] = useState<string[]>([]);
  const [chapters, setChapters] = useState<Chapters[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const numericGradeId = Number(gradeId);
  const currentGrade =
    numericGradeId in GRADE_DATA
      ? GRADE_DATA[numericGradeId as keyof typeof GRADE_DATA]
      : undefined;

  const breadcrumbs = useMemo(
    () => [
      { label: "Home", to: "/" },
      { label: currentGrade?.name || `Grade ${gradeId}` },
    ],
    [currentGrade?.name, gradeId],
  );

  useEffect(() => {
    if (!gradeId) return;
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const indexResponse = await fetch(API_ENDPOINTS.CHAPTER_INDEX(gradeId), {
          signal: controller.signal,
        });
        if (!indexResponse.ok) {
          throw new Error(`Could not load the chapter list for grade ${gradeId}.`);
        }

        const files: string[] = await indexResponse.json();
        const ids = files.map((file) => file.replace(/\.json$/, ""));
        setChapterIds(ids);

        const chapterData = await Promise.all(
          ids.map(async (id) => {
            const response = await fetch(API_ENDPOINTS.CHAPTER_DATA(gradeId, id), {
              signal: controller.signal,
            });
            if (!response.ok) {
              throw new Error(`Could not load chapter ${id}.`);
            }
            return (await response.json()) as Chapters;
          }),
        );

        setChapters(chapterData);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setError(err instanceof Error ? err.message : "Something went wrong while loading chapters.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [gradeId]);

  const totalQuestions = useMemo(
    () => chapters.reduce((total, chapter) => total + getTotalQuestions(chapter), 0),
    [chapters],
  );

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar breadcrumbs={breadcrumbs} />
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6" aria-busy="true">
          <div className="h-8 w-1/2 animate-pulse rounded-md bg-muted" />
          <div className="mt-2 h-4 w-1/3 animate-pulse rounded-md bg-muted/70" />
          <div className="mt-8 grid gap-2 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-20 animate-pulse rounded-xl border border-border bg-muted/40" />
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
          <h1 className="text-lg font-semibold">Could not load this grade</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <Navbar breadcrumbs={breadcrumbs} />

      <main className="mx-auto max-w-4xl px-4 sm:px-6">
        <header className="pt-8 sm:pt-10">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {currentGrade?.name ?? `Grade ${gradeId}`}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {chapterIds.length} chapter{chapterIds.length === 1 ? "" : "s"} · {totalQuestions} question
            {totalQuestions === 1 ? "" : "s"}
          </p>
        </header>

        <ul className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {chapters.map((chapter) => {
            const count = getTotalQuestions(chapter);

            return (
              <li key={chapter.chapter_no}>
                <Link
                  to={`/grade/${gradeId}/${chapter.chapter_no}`}
                  className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/50 sm:px-5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold tabular-nums text-muted-foreground">
                    {chapter.chapter_no}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground group-hover:text-primary">
                      {chapter.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {count} question{count === 1 ? "" : "s"} · {chapter.questions.length} group
                      {chapter.questions.length === 1 ? "" : "s"}
                    </span>
                  </span>

                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              </li>
            );
          })}

          {chapters.length === 0 && (
            <li className="flex flex-col items-center gap-2 px-6 py-12 text-center">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <p className="text-sm font-medium">No chapters available yet</p>
            </li>
          )}
        </ul>
      </main>
    </div>
  );
};

export default Grade;
