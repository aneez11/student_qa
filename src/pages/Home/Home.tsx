import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Bookmark } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AVAILABLE_GRADES } from "@/lib/constants";
import { useBookmarks } from "@/hooks/useBookmarks";

function Home() {
  const { bookmarks } = useBookmarks();

  return (
    <div className="min-h-screen pb-20">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 sm:px-6">
        <section className="pt-10 sm:pt-14">
          <h1 className="max-w-[22ch] text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Question bank for Grade 9 &amp; 10
          </h1>
          <p className="mt-3 max-w-lg text-pretty text-[0.9375rem] leading-7 text-muted-foreground">
            Every chapter, every question, with answers written to be read. Search inside a
            chapter, filter by group, and bookmark what you want to revisit.
          </p>

          {bookmarks.length > 0 && (
            <Link
              to="/bookmarks"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm transition-colors hover:border-primary/40"
            >
              <Bookmark className="h-4 w-4 fill-current text-amber-500" />
              <span className="font-medium">{bookmarks.length} saved</span>
              <span className="text-muted-foreground">question{bookmarks.length === 1 ? "" : "s"}</span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
          )}
        </section>

        <section id="explore" className="mt-10 scroll-mt-24">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Choose a grade
          </h2>

          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {AVAILABLE_GRADES.map((grade) => (
              <li key={grade.id}>
                <Link
                  to={`/grade/${grade.id}`}
                  className="group flex h-full flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <BookOpen className="h-5 w-5" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>

                  <div className="mt-5">
                    <div className="text-lg font-semibold tracking-tight">{grade.name}</div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      {grade.chapters} chapters · {grade.questions} questions
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

export default Home;
