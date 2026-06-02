import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import { join } from "path";

export async function POST(request: Request) {
  try {
    const { courseId, packages } = await request.json();

    if (!courseId || !Array.isArray(packages)) {
      return NextResponse.json({ 
        success: false, 
        message: "Geçersiz parametreler." 
      }, { status: 400 });
    }

    const metadataPath = join(process.cwd(), "public", "courses", courseId, "scorm", "metadata.json");

    await writeFile(metadataPath, JSON.stringify(packages, null, 2), "utf-8");

    return NextResponse.json({ success: true, message: "Sıralama başarıyla kaydedildi." });
  } catch (error: any) {
    console.error("SCORM reorder error:", error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Sıralama güncellenirken hata oluştu." 
    }, { status: 500 });
  }
}
