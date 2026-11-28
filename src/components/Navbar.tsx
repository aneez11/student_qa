import { Link, useLocation } from "react-router-dom";
import { BookOpen, Bookmark, ChevronRight } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

interface NavbarProps {
  breadcrumbs?: { label: string; to?: string }[];
}

export function Navbar({ breadcrumbs }: NavbarProps) {
  const location = useLocation();
  const crumbs = breadcrumbs ?? [];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2 rounded-md text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline">LearnQuest</span>
        </Link>

        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="hidden min-w-0 items-center gap-1 text-sm text-muted-foreground sm:flex">
              {crumbs.map((crumb, index) => {
                const isLast = index === crumbs.length - 1;

                return (
                  <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1">
                    <ChevronRight
                      aria-hidden="true"
                      className={cn("h-3.5 w-3.5 shrink-0 text-muted-foreground/50", index === 0 && "hidden")}
                    />
                    {crumb.to && !isLast ? (
                      <Link
                        to={crumb.to}
                        className="truncate rounded-sm transition-colors hover:text-foreground"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        aria-current={isLast ? "page" : undefined}
                        className="truncate font-medium text-foreground"
                      >
                        {crumb.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>

            <p className="truncate text-sm font-medium text-foreground sm:hidden">
              {crumbs[crumbs.length - 1]?.label}
            </p>
          </nav>
        )}

        <div className={cn("flex items-center gap-1", !crumbs.length && "ml-auto")}>
          <Button
            asChild
            variant={location.pathname === "/bookmarks" ? "secondary" : "ghost"}
            size="sm"
            className="rounded-lg"
          >
            <Link to="/bookmarks">
              <Bookmark className="h-4 w-4" />
              <span className="hidden sm:inline">Saved</span>
            </Link>
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
export default Navbar;
