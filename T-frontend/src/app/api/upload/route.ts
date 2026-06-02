import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const file: File | null = data.get("file") as unknown as File;

    if (!file) {
      return NextResponse.json({ success: false, message: "Dosya bulunamadı." }, { status: 400 });
    }

    // Uzantı kontrolü (File extension validation)
    const validExtensions = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!validExtensions.includes(ext)) {
      return NextResponse.json({ 
        success: false, 
        message: "Geçersiz dosya formatı. Yalnızca JPG, JPEG, PNG ve WEBP formatları desteklenmektedir." 
      }, { status: 400 });
    }

    // Boyut kontrolü (File size validation - Max 2MB)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ 
        success: false, 
        message: "Dosya boyutu çok büyük. Maksimum dosya boyutu 2MB olmalıdır." 
      }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Benzersiz dosya adı oluşturma (Generate unique filename)
    const filename = `course-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    
    // Klasör oluşturma (Create folder recursively if not exist)
    const uploadDir = join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    // Dosyayı diske kaydetme (Save file to disk)
    const filePath = join(uploadDir, filename);
    await writeFile(filePath, buffer);

    return NextResponse.json({ 
      success: true, 
      url: `/uploads/${filename}` 
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ success: false, message: error.message || "Dosya yüklenirken bir hata oluştu." }, { status: 500 });
  }
}
