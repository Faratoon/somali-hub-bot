import { NextResponse } from "next/server";
import { courses } from "@/lib/data";

export async function GET() {
  const totalLessons = courses.reduce((acc, c) => acc + c.lessons.length, 0);
  return NextResponse.json({
    totalCourses: courses.length,
    totalLessons,
    courses,
  });
}
