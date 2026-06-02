import { NextResponse } from "next/server";
import { readdir, readFile } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";

export async function GET(request: Request) {
  try {
    const coursesBaseDir = join(process.cwd(), "public", "courses");
    const library: any[] = [];

    if (!existsSync(coursesBaseDir)) {
      return NextResponse.json([]);
    }

    const courseDirs = await readdir(coursesBaseDir, { withFileTypes: true });

    for (const dir of courseDirs) {
      if (dir.isDirectory()) {
        const courseId = dir.name;
        const metadataPath = join(coursesBaseDir, courseId, "scorm", "metadata.json");

        if (existsSync(metadataPath)) {
          try {
            const fileContent = await readFile(metadataPath, "utf-8");
            const packages = JSON.parse(fileContent);

            if (Array.isArray(packages)) {
              for (const pkg of packages) {
                library.push({
                  ...pkg,
                  courseId // Orijinal ders ID'sini ekle
                });
              }
            }
          } catch (err) {
            console.error(`Error reading metadata for course ${courseId}:`, err);
          }
        }
      }
    }

    return NextResponse.json(library);
  } catch (error: any) {
    console.error("SCORM library scan error:", error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Ortak kütüphane taranırken hata oluştu." 
    }, { status: 500 });
  }
}
