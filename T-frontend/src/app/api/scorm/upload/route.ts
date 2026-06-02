import { NextResponse } from "next/server";
import { writeFile, mkdir, readFile } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import AdmZip from "adm-zip";

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const courseId = data.get("courseId") as string;
    const name = data.get("name") as string;
    const description = data.get("description") as string;
    const file: File | null = data.get("file") as unknown as File;

    if (!courseId) {
      return NextResponse.json({ success: false, message: "Ders ID belirtilmelidir." }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ success: false, message: "Dosya bulunamadı." }, { status: 400 });
    }

    // Uzantı kontrolü (ZIP)
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (ext !== ".zip") {
      return NextResponse.json({ 
        success: false, 
        message: "Geçersiz dosya formatı. Yalnızca ZIP paketleri desteklenmektedir." 
      }, { status: 400 });
    }

    // Dosya boyutu kontrolü (Maksimum 50MB)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ 
        success: false, 
        message: "Dosya boyutu çok büyük. Maksimum paket boyutu 50MB olmalıdır." 
      }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Benzersiz paket ID'si oluşturma
    const packageId = `package-${Date.now()}`;

    // Klasör yapılarını belirleme
    const courseDir = join(process.cwd(), "public", "courses", courseId);
    const scormBaseDir = join(courseDir, "scorm");
    const packageDir = join(scormBaseDir, packageId);
    const zipDir = join(packageDir, "zip");
    const extractedDir = join(packageDir, "extracted");

    // Klasörleri oluşturma
    await mkdir(zipDir, { recursive: true });
    await mkdir(extractedDir, { recursive: true });

    // ZIP dosyasını kaydetme
    const zipFilePath = join(zipDir, file.name);
    await writeFile(zipFilePath, buffer);

    // ZIP içeriğini çıkartma (Extraction)
    const zip = new AdmZip(zipFilePath);
    zip.extractAllTo(extractedDir, true);

    // SCORM giriş dosyasını (launchUrl) ve toplam slayt sayısını tespit etme
    let launchFile = "index.html"; // Varsayılan fallback
    let totalItems = 10; // Varsayılan fallback slayt sayısı
    const manifestPath = join(extractedDir, "imsmanifest.xml");

    if (existsSync(manifestPath)) {
      try {
        const manifestContent = await readFile(manifestPath, "utf-8");
        
        // Manifest içindeki <item ...> etiketlerini sayarak slayt sayısını tahmin ediyoruz
        const itemMatches = manifestContent.match(/<item\b/gi);
        if (itemMatches && itemMatches.length > 0) {
          totalItems = itemMatches.length;
        }

        // <resource ... href="story.html"> yapısını bulmak için regex
        const match = manifestContent.match(/<resource[^>]*href=["']([^"']+)["']/i);
        if (match && match[1]) {
          launchFile = match[1];
        }
      } catch (manifestError) {
        console.error("Manifest parsing error, using fallbacks:", manifestError);
      }
    } else {
      // Manifest yoksa standart başlatıcı dosyaları ara
      const commonLaunchers = ["story.html", "index_lms.html", "index.html"];
      for (const launcher of commonLaunchers) {
        if (existsSync(join(extractedDir, launcher))) {
          launchFile = launcher;
          break;
        }
      }
    }

    const launchUrl = `/courses/${courseId}/scorm/${packageId}/extracted/${launchFile}`;

    // metadata.json'a kaydetme
    const metadataPath = join(scormBaseDir, "metadata.json");
    let currentMetadata: any[] = [];

    if (existsSync(metadataPath)) {
      try {
        const fileContent = await readFile(metadataPath, "utf-8");
        currentMetadata = JSON.parse(fileContent);
      } catch (err) {
        console.error("Metadata reading error, initializing empty list:", err);
      }
    }

    const newPackage = {
      id: packageId,
      name: name || file.name.replace(/\.zip$/i, ""),
      description: description || "",
      zipName: file.name,
      launchUrl: launchUrl,
      totalItems: totalItems,
      progress: 0,
      createdAt: new Date().toISOString()
    };

    currentMetadata.push(newPackage);
    await writeFile(metadataPath, JSON.stringify(currentMetadata, null, 2), "utf-8");

    return NextResponse.json({ 
      success: true, 
      message: "SCORM paketi başarıyla yüklendi ve açıldı.",
      package: newPackage
    });
  } catch (error: any) {
    console.error("SCORM Upload error:", error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Dosya işlenirken bir hata oluştu." 
    }, { status: 500 });
  }
}
