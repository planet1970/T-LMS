import { NextResponse } from "next/server";
import { cp, readFile, writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";

export async function POST(request: Request) {
  try {
    const { targetCourseId, sourceCourseId, packageId, name, description } = await request.json();

    if (!targetCourseId || !sourceCourseId || !packageId) {
      return NextResponse.json({ 
        success: false, 
        message: "Hedef ders, kaynak ders ve paket ID belirtilmelidir." 
      }, { status: 400 });
    }

    const sourceDir = join(process.cwd(), "public", "courses", sourceCourseId, "scorm", packageId);
    const targetDir = join(process.cwd(), "public", "courses", targetCourseId, "scorm", packageId);

    if (!existsSync(sourceDir)) {
      return NextResponse.json({ success: false, message: "Kaynak paket bulunamadı." }, { status: 404 });
    }

    // Klasörleri ve kopyalamayı gerçekleştirme
    await mkdir(join(process.cwd(), "public", "courses", targetCourseId, "scorm"), { recursive: true });
    await cp(sourceDir, targetDir, { recursive: true });

    // Kaynak paketin bilgilerini orijinal metadata.json'dan çekme veya formdan gelenleri kullanma
    const sourceMetadataPath = join(process.cwd(), "public", "courses", sourceCourseId, "scorm", "metadata.json");
    let pkgDetails: any = null;

    if (existsSync(sourceMetadataPath)) {
      const fileContent = await readFile(sourceMetadataPath, "utf-8");
      const packages = JSON.parse(fileContent);
      pkgDetails = packages.find((p: any) => p.id === packageId);
    }

    const finalName = name || pkgDetails?.name || "Kütüphaneden Aktarılan Paket";
    const finalDescription = description || pkgDetails?.description || "";
    const zipName = pkgDetails?.zipName || "imported.zip";
    
    // launchUrl içindeki courseId kısmını hedef courseId ile güncelleme
    const originalLaunchFile = pkgDetails?.launchUrl?.substring(pkgDetails?.launchUrl?.lastIndexOf("/") + 1) || "index.html";
    const launchUrl = `/courses/${targetCourseId}/scorm/${packageId}/extracted/${originalLaunchFile}`;

    // Hedef metadata.json dosyasına yazma
    const targetMetadataPath = join(process.cwd(), "public", "courses", targetCourseId, "scorm", "metadata.json");
    let currentMetadata: any[] = [];

    if (existsSync(targetMetadataPath)) {
      try {
        const fileContent = await readFile(targetMetadataPath, "utf-8");
        currentMetadata = JSON.parse(fileContent);
      } catch (err) {
        console.error("Target metadata reading error:", err);
      }
    }

    // Aynı paketin hedefte önceden ekli olup olmadığını kontrol edip ekle
    if (currentMetadata.some(p => p.id === packageId)) {
      return NextResponse.json({ success: false, message: "Bu paket bu derse zaten eklenmiş." }, { status: 400 });
    }

    const newPackage = {
      id: packageId,
      name: finalName,
      description: finalDescription,
      zipName: zipName,
      launchUrl: launchUrl,
      totalItems: pkgDetails?.totalItems || 10,
      progress: 0,
      createdAt: new Date().toISOString()
    };

    currentMetadata.push(newPackage);
    await writeFile(targetMetadataPath, JSON.stringify(currentMetadata, null, 2), "utf-8");

    return NextResponse.json({ 
      success: true, 
      message: "Paket kütüphaneden başarıyla aktarıldı.",
      package: newPackage
    });
  } catch (error: any) {
    console.error("SCORM import error:", error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Paket aktarılırken bir hata oluştu." 
    }, { status: 500 });
  }
}
