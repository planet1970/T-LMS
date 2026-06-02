import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EnrollmentsService {
  constructor(private readonly prisma: PrismaService) {}

  // Öğrencinin kayıtlı olduğu dersleri listele
  async getStudentEnrollments(studentId: number) {
    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Öğrenci bulunamadı.');

    return this.prisma.courseEnrollment.findMany({
      where: { studentId },
      include: {
        course: {
          include: {
            department: { include: { faculty: true } },
            instructor: true,
          },
        },
      },
      orderBy: { enrolledAt: 'desc' },
    });
  }

  // Bir derse kayıtlı öğrencileri listele
  async getCourseEnrollments(courseId: number) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundException('Ders bulunamadı.');

    return this.prisma.courseEnrollment.findMany({
      where: { courseId },
      include: {
        student: {
          include: {
            faculty: true,
            department: true,
          },
        },
      },
      orderBy: { enrolledAt: 'desc' },
    });
  }

  // Öğrencinin bölümüne ait dersleri, kayıt durumlarıyla birlikte getir
  async getCoursesForStudent(studentId: number) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: { department: true, faculty: true },
    });
    if (!student) throw new NotFoundException('Öğrenci bulunamadı.');

    // Öğrencinin bölümündeki tüm aktif dersler
    const courses = await this.prisma.course.findMany({
      where: { departmentId: student.departmentId, isActive: true },
      include: {
        instructor: true,
        department: true,
        enrollments: { where: { studentId } },
      },
      orderBy: { name: 'asc' },
    });

    // Her derse kayıtlı mı bilgisini ekle
    return {
      student,
      courses: courses.map((c) => ({
        ...c,
        isEnrolled: c.enrollments.length > 0,
        enrolledAt: c.enrollments[0]?.enrolledAt ?? null,
        enrollmentId: c.enrollments[0]?.id ?? null,
        enrollments: undefined, // İç veriyi gizle
      })),
    };
  }

  // Öğrenciyi derse kaydet
  async enrollStudent(studentId: number, courseId: number, createdBy?: string) {
    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Öğrenci bulunamadı.');
    if (!student.isActive) throw new BadRequestException('Pasif öğrenciler derse kaydedilemez.');

    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundException('Ders bulunamadı.');
    if (!course.isActive) throw new BadRequestException('Pasif dersler için kayıt yapılamaz.');

    const existing = await this.prisma.courseEnrollment.findUnique({
      where: { studentId_courseId: { studentId, courseId } },
    });
    if (existing) throw new ConflictException('Bu öğrenci bu derse zaten kayıtlı.');

    return this.prisma.courseEnrollment.create({
      data: {
        studentId,
        courseId,
        createdBy: createdBy || 'Sistem Yöneticisi',
      },
      include: {
        student: true,
        course: true,
      },
    });
  }

  // Öğrencinin ders kaydını sil (iptal et)
  async unenrollStudent(studentId: number, courseId: number) {
    const enrollment = await this.prisma.courseEnrollment.findUnique({
      where: { studentId_courseId: { studentId, courseId } },
    });
    if (!enrollment) throw new NotFoundException('Bu öğrencinin bu ders kaydı bulunamadı.');

    await this.prisma.courseEnrollment.delete({
      where: { studentId_courseId: { studentId, courseId } },
    });
    return { success: true, message: 'Ders kaydı başarıyla silindi.' };
  }

  // Excel ile toplu kayıt: [{ studentNo, courseCode }] listesi
  async enrollBulk(rows: Array<{ studentNo: string; courseCode: string }>, createdBy?: string) {
    const results = {
      success: 0,
      failed: 0,
      errors: [] as Array<{ studentNo: string; courseCode: string; reason: string }>,
    };

    for (const row of rows) {
      try {
        const student = await this.prisma.student.findUnique({
          where: { studentNo: row.studentNo },
        });
        if (!student) {
          results.failed++;
          results.errors.push({ ...row, reason: `"${row.studentNo}" numaralı öğrenci bulunamadı.` });
          continue;
        }
        if (!student.isActive) {
          results.failed++;
          results.errors.push({ ...row, reason: `"${row.studentNo}" öğrencisi pasif durumda.` });
          continue;
        }

        // Ders koduna göre öğrencinin bölümündeki dersi bul
        const course = await this.prisma.course.findFirst({
          where: { code: row.courseCode, departmentId: student.departmentId, isActive: true },
        });
        if (!course) {
          // Bölüm dışında da ara
          const anyCourse = await this.prisma.course.findFirst({
            where: { code: row.courseCode },
          });
          if (!anyCourse) {
            results.failed++;
            results.errors.push({ ...row, reason: `"${row.courseCode}" kodlu ders bulunamadı.` });
          } else if (!anyCourse.isActive) {
            results.failed++;
            results.errors.push({ ...row, reason: `"${row.courseCode}" dersi pasif durumda.` });
          } else {
            // Farklı bölüme ait ders — yine de kaydet
            await this.enrollStudent(student.id, anyCourse.id, createdBy);
            results.success++;
          }
          continue;
        }

        await this.enrollStudent(student.id, course.id, createdBy);
        results.success++;
      } catch (error: any) {
        results.failed++;
        const reason = error?.response?.message || error?.message || 'Bilinmeyen hata';
        results.errors.push({ ...row, reason });
      }
    }

    return results;
  }
}
