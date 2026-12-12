import booksRaw from "../../data/books-data.json";
import coursesRaw from "../../data/courses.json";

export interface Book {
  id: string;
  title: string;
  link: string;
  category: string;
  type: string;
}

export interface Lesson {
  number: number;
  title: string;
  link: string;
  description: string;
}

export interface Course {
  id: number;
  name: string;
  type: string;
  emoji: string;
  description: string;
  channel_url?: string;
  lessons: Lesson[];
}

export const books: Book[] = booksRaw as Book[];
export const courses: Course[] = (coursesRaw as { courses: Course[] }).courses;

export function searchBooks(query: string, category?: string, limit = 20): Book[] {
  const q = query.trim().toLowerCase();
  return books
    .filter((b) => {
      const catMatch = !category || category === "all" || b.category.toLowerCase() === category.toLowerCase();
      const qMatch = !q || b.title.toLowerCase().includes(q) || b.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    })
    .slice(0, limit);
}

export function getBookCategories(): string[] {
  const set = new Set<string>();
  for (const b of books) {
    if (b.category) set.add(b.category);
  }
  return Array.from(set).sort();
}
