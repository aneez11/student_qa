import { useCallback, useSyncExternalStore } from "react";
import type { Question } from "@/lib/types";

export interface BookmarkedQuestion {
  gradeId: string;
  chapterId: string;
  chapterName: string;
  groupName: string;
  question: Question;
}

const STORAGE_KEY = "learnquest_bookmarks";

function readStored(): BookmarkedQuestion[] {
  if (typeof window === "undefined") return [];
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? (parsed as BookmarkedQuestion[]) : [];
  } catch (error) {
    console.error("Failed to parse bookmarks:", error);
    return [];
  }
}

let bookmarks: BookmarkedQuestion[] = readStored();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  } catch (error) {
    console.error("Failed to persist bookmarks:", error);
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot() {
  return bookmarks;
}

function sameQuestion(
  bookmark: BookmarkedQuestion,
  gradeId: string,
  chapterId: string,
  questionId: number,
  groupName: string,
) {
  return (
    bookmark.gradeId === gradeId &&
    bookmark.chapterId === chapterId &&
    bookmark.question.id === questionId &&
    bookmark.groupName === groupName
  );
}

export function useBookmarks() {
  const current = useSyncExternalStore(subscribe, getSnapshot, () => bookmarks);

  const addBookmark = useCallback(
    (
      gradeId: string,
      chapterId: string,
      chapterName: string,
      groupName: string,
      question: Question,
    ) => {
      if (bookmarks.some((b) => sameQuestion(b, gradeId, chapterId, question.id, groupName))) {
        return;
      }
      bookmarks = [{ gradeId, chapterId, chapterName, groupName, question }, ...bookmarks];
      emit();
    },
    [],
  );

  const removeBookmark = useCallback(
    (gradeId: string, chapterId: string, questionId: number, groupName: string) => {
      const next = bookmarks.filter(
        (b) => !sameQuestion(b, gradeId, chapterId, questionId, groupName),
      );
      if (next.length === bookmarks.length) return;
      bookmarks = next;
      emit();
    },
    [],
  );

  const isBookmarked = useCallback(
    (gradeId: string, chapterId: string, questionId: number, groupName: string) =>
      current.some((b) => sameQuestion(b, gradeId, chapterId, questionId, groupName)),
    [current],
  );

  const toggleBookmark = useCallback(
    (
      gradeId: string,
      chapterId: string,
      chapterName: string,
      groupName: string,
      question: Question,
    ) => {
      if (bookmarks.some((b) => sameQuestion(b, gradeId, chapterId, question.id, groupName))) {
        removeBookmark(gradeId, chapterId, question.id, groupName);
      } else {
        addBookmark(gradeId, chapterId, chapterName, groupName, question);
      }
    },
    [addBookmark, removeBookmark],
  );

  return {
    bookmarks: current,
    addBookmark,
    removeBookmark,
    isBookmarked,
    toggleBookmark,
  };
}
