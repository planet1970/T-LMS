import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createStudent(data: {
    studentNo: string;
    firstName: string;
    lastName: string;
    email?: string;
    facultyId: number;
    departmentId: number;
    isActive?: boolean;
  }) {
    // Check if student number exists
    const existingByNo = await this.prisma.student.findUnique({
      where: { studentNo: data.studentNo },
    });
    
    if (existingByNo) {
      const isIdentical =
        existingByNo.firstName.toLowerCase() === data.firstName.toLowerCase() &&
        existingByNo.lastName.toLowerCase() === data.lastName.toLowerCase() &&
        (existingByNo.email || '').toLowerCase() === (data.email || '').toLowerCase() &&
        existingByNo.facultyId === data.facultyId &&
        existingByNo.departmentId === data.departmentId;

      if (isIdentical) {
        throw new ConflictException('DUPLICATE_IDENTICAL:Bu öğrenci numarası ile zaten bire bir aynı öğrenci kaydı sistemde mevcut.');
      } else {
        throw new ConflictException(`DUPLICATE_DIFFERENT:Bu öğrenci numarası (${data.studentNo}) ile farklı bilgilere sahip bir öğrenci zaten mevcut. Kayıtlı isim: ${existingByNo.firstName} ${existingByNo.lastName}`);
      }
    }

    // Check if email exists
    if (data.email) {
      const existingByEmail = await this.prisma.student.findFirst({
        where: { email: data.email },
      });
      if (existingByEmail) {
        throw new ConflictException(`DUPLICATE_EMAIL:Bu e-posta adresi (${data.email}) ile başka bir öğrenci (${existingByEmail.studentNo} - ${existingByEmail.firstName} ${existingByEmail.lastName}) zaten kayıtlı.`);
      }
    }

    // Verify faculty and department exist
    const faculty = await this.prisma.faculty.findUnique({ where: { id: data.facultyId } });
    if (!faculty) throw new NotFoundException('Seçilen fakülte bulunamadı.');

    const dept = await this.prisma.department.findUnique({ where: { id: data.departmentId } });
    if (!dept) throw new NotFoundException('Seçilen bölüm bulunamadı.');

    return this.prisma.student.create({
      data: {
        studentNo: data.studentNo,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        facultyId: data.facultyId,
        departmentId: data.departmentId,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
      include: {
        faculty: true,
        department: true,
      }
    });
  }

  async createStudentsBulk(studentsList: Array<{
    studentNo: string;
    firstName: string;
    lastName: string;
    email?: string;
    facultyId: number;
    departmentId: number;
    isActive?: boolean;
  }>) {
    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[],
    };

    for (const student of studentsList) {
      try {
        await this.createStudent(student);
        results.success++;
      } catch (error: any) {
        results.failed++;
        results.errors.push(`${student.studentNo || 'Bilinmeyen'}: ${error.message || 'Hata'}`);
      }
    }

    return results;
  }

  async toggleStudentStatus(id: number) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) throw new NotFoundException('Öğrenci bulunamadı.');

    return this.prisma.student.update({
      where: { id },
      data: { isActive: !student.isActive },
      include: {
        faculty: true,
        department: true,
      }
    });
  }

  async getAllStudents() {
    return this.prisma.student.findMany({
      include: {
        faculty: true,
        department: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStudent(id: number, data: {
    studentNo: string;
    firstName: string;
    lastName: string;
    email?: string;
    facultyId: number;
    departmentId: number;
    isActive?: boolean;
    updatedBy?: string;
  }) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) throw new NotFoundException('Öğrenci bulunamadı.');

    // Unique checks
    if (data.studentNo !== student.studentNo) {
      const existingByNo = await this.prisma.student.findUnique({
        where: { studentNo: data.studentNo },
      });
      if (existingByNo) {
        throw new ConflictException(`DUPLICATE_DIFFERENT:Bu öğrenci numarası (${data.studentNo}) ile farklı bilgilere sahip bir öğrenci zaten mevcut. Kayıtlı isim: ${existingByNo.firstName} ${existingByNo.lastName}`);
      }
    }

    if (data.email && data.email !== student.email) {
      const existingByEmail = await this.prisma.student.findFirst({
        where: { email: data.email },
      });
      if (existingByEmail) {
        throw new ConflictException(`DUPLICATE_EMAIL:Bu e-posta adresi (${data.email}) ile başka bir öğrenci (${existingByEmail.studentNo} - ${existingByEmail.firstName} ${existingByEmail.lastName}) zaten kayıtlı.`);
      }
    }

    return this.prisma.student.update({
      where: { id },
      data: {
        studentNo: data.studentNo,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        facultyId: data.facultyId,
        departmentId: data.departmentId,
        isActive: data.isActive !== undefined ? data.isActive : student.isActive,
        updatedBy: data.updatedBy || 'Sistem Yöneticisi',
      },
      include: {
        faculty: true,
        department: true,
      }
    });
  }
}
