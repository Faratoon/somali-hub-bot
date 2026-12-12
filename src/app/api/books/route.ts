import { NextRequest, NextResponse } from "next/server";
import { books, getBookCategories, searchBooks } from "@/lib/data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "all";
  const limit = Math.min(Number(searchParams.get("limit") || "24"), 100);

  return NextResponse.json({
    total: books.length,
    categories: getBookCategories(),
    results: searchBooks(q, category, limit),
  });
}
