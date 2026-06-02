import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json({ success: false, message: "Ders ID belirtilmelidir." }, { status: 400 });
    }

    const metadataPath = join(process.cwd(), "public", "courses", courseId, "scorm", "metadata.json");

    if (!existsSync(metadataPath)) {
      return NextResponse.json([]);
    }

    const fileContent = await readFile(metadataPath, "utf-8");
    const metadata = JSON.parse(fileContent);

    return NextResponse.json(metadata);
  } catch (error: any) {
    console.error("SCORM list error:", error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || "İçerikler listelenirken hata oluştu." 
    }, { status: 500 });
  }
}
