import { Injectable, ConflictException, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AcademicService {
  constructor(private readonly prisma: PrismaService) {}

  // =======================================
  // FACULTY METHODS
  // =======================================
  async createFaculty(data: { name: string; code?: string; isActive?: boolean; createdBy?: string }) {
    if (data.code) {
      const existing = await this.prisma.faculty.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new ConflictException("Bu kod ile tanımlanmış bir fakülte zaten mevcut.");
      }
    }
    return this.prisma.faculty.create({
      data: {
        name: data.name,
        code: data.code,
        isActive: data.isActive !== undefined ? data.isActive : true,
        createdBy: data.createdBy || "Sistem Yöneticisi",
      }
    });
  }

  async updateFaculty(id: number, data: { name: string; code?: string; isActive?: boolean; updatedBy?: string }) {
    const faculty = await this.prisma.faculty.findUnique({ where: { id } });
    if (!faculty) throw new NotFoundException("Fakülte bulunamadı.");

    if (data.code && data.code !== faculty.code) {
      const existing = await this.prisma.faculty.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new ConflictException("Bu kod ile tanımlanmış bir fakülte zaten mevcut.");
      }
    }

    return this.prisma.faculty.update({
      where: { id },
      data: {
        name: data.name,
        code: data.code,
        isActive: data.isActive !== undefined ? data.isActive : faculty.isActive,
        updatedBy: data.updatedBy || "Sistem Yöneticisi",
      }
    });
  }

  async toggleFacultyStatus(id: number) {
    const faculty = await this.prisma.faculty.findUnique({ where: { id } });
    if (!faculty) throw new NotFoundException("Fakülte bulunamadı.");
    return this.prisma.faculty.update({
      where: { id },
      data: { 
        isActive: !faculty.isActive,
        updatedBy: "Sistem Yöneticisi"
      }
    });
  }

  async getAllFaculties() {
    return this.prisma.faculty.findMany({
      include: { departments: true, instructors: true },
      orderBy: { name: "asc" },
    });
  }

  // =======================================
  // DEPARTMENT METHODS
  // =======================================
  async createDepartment(data: { name: string; code?: string; facultyId: number; isActive?: boolean; createdBy?: string }) {
    const faculty = await this.prisma.faculty.findUnique({
      where: { id: data.facultyId },
    });
    if (!faculty) {
      throw new NotFoundException("Seçilen fakülte bulunamadı.");
    }

    if (data.code) {
      const existing = await this.prisma.department.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new ConflictException("Bu kod ile tanımlanmış bir bölüm zaten mevcut.");
      }
    }

    return this.prisma.department.create({
      data: {
        name: data.name,
        code: data.code,
        facultyId: data.facultyId,
        isActive: data.isActive !== undefined ? data.isActive : true,
        createdBy: data.createdBy || "Sistem Yöneticisi",
      }
    });
  }

  async updateDepartment(id: number, data: { name: string; code?: string; facultyId: number; isActive?: boolean; updatedBy?: string }) {
    const dept = await this.prisma.department.findUnique({ where: { id } });
    if (!dept) throw new NotFoundException("Bölüm bulunamadı.");

    const faculty = await this.prisma.faculty.findUnique({
      where: { id: data.facultyId },
    });
    if (!faculty) {
      throw new NotFoundException("Seçilen fakülte bulunamadı.");
    }

    if (data.code && data.code !== dept.code) {
      const existing = await this.prisma.department.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        throw new ConflictException("Bu kod ile tanımlanmış bir bölüm zaten mevcut.");
      }
    }

    return this.prisma.department.update({
      where: { id },
      data: {
        name: data.name,
        code: data.code,
        facultyId: data.facultyId,
        isActive: data.isActive !== undefined ? data.isActive : dept.isActive,
        updatedBy: data.updatedBy || "Sistem Yöneticisi",
      }
    });
  }

  async toggleDepartmentStatus(id: number) {
    const dept = await this.prisma.department.findUnique({ where: { id } });
    if (!dept) throw new NotFoundException("Bölüm bulunamadı.");
    return this.prisma.department.update({
      where: { id },
      data: { 
        isActive: !dept.isActive,
        updatedBy: "Sistem Yöneticisi"
      }
    });
  }

  async getAllDepartments(facultyId?: number) {
    return this.prisma.department.findMany({
      where: facultyId ? { facultyId } : {},
      include: { faculty: true, courses: true },
      orderBy: { name: "asc" },
    });
  }

  // =======================================
  // INSTRUCTOR METHODS
  // =======================================
  async createInstructor(data: { firstName: string; lastName: string; title?: string; email?: string; facultyId: number; isActive?: boolean; createdBy?: string }) {
    const faculty = await this.prisma.faculty.findUnique({
      where: { id: data.facultyId },
    });
    if (!faculty) {
      throw new NotFoundException("Seçilen fakülte bulunamadı.");
    }

    return this.prisma.instructor.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        title: data.title,
        email: data.email,
        facultyId: data.facultyId,
        isActive: data.isActive !== undefined ? data.isActive : true,
        createdBy: data.createdBy || "Sistem Yöneticisi",
      }
    });
  }

  async updateInstructor(id: number, data: { firstName: string; lastName: string; title?: string; email?: string; facultyId: number; isActive?: boolean; updatedBy?: string }) {
    const inst = await this.prisma.instructor.findUnique({ where: { id } });
    if (!inst) throw new NotFoundException("Eğitmen bulunamadı.");

    const faculty = await this.prisma.faculty.findUnique({
      where: { id: data.facultyId },
    });
    if (!faculty) {
      throw new NotFoundException("Seçilen fakülte bulunamadı.");
    }

    return this.prisma.instructor.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        title: data.title,
        email: data.email,
        facultyId: data.facultyId,
        isActive: data.isActive !== undefined ? data.isActive : inst.isActive,
        updatedBy: data.updatedBy || "Sistem Yöneticisi",
      }
    });
  }

  async toggleInstructorStatus(id: number) {
    const inst = await this.prisma.instructor.findUnique({ where: { id } });
    if (!inst) throw new NotFoundException("Eğitmen bulunamadı.");
    return this.prisma.instructor.update({
      where: { id },
      data: { 
        isActive: !inst.isActive,
        updatedBy: "Sistem Yöneticisi"
      }
    });
  }

  async getAllInstructors() {
    return this.prisma.instructor.findMany({
      include: { faculty: true, courses: true },
      orderBy: { firstName: "asc" },
    });
  }

  // =======================================
  // COURSE METHODS
  // =======================================
  async createCourse(data: {
    name: string;
    code: string;
    credit?: number;
    ects?: number;
    departmentId: number;
    instructorId?: number;
    term: string;
    isActive?: boolean;
    createdBy?: string;
    description?: string;
    imageUrl?: string;
    weeklySchedule?: string;
    hasLiveClasses?: boolean;
    hasExams?: boolean;
    hasAssignments?: boolean;
    hasSharedFiles?: boolean;
  }) {
    const dept = await this.prisma.department.findUnique({
      where: { id: data.departmentId },
    });
    if (!dept) {
      throw new NotFoundException("Seçilen bölüm bulunamadı.");
    }

    if (data.instructorId) {
      const instructor = await this.prisma.instructor.findUnique({
        where: { id: data.instructorId },
      });
      if (!instructor) {
        throw new NotFoundException("Seçilen eğitmen bulunamadı.");
      }
    }

    const existing = await this.prisma.course.findFirst({
      where: {
        code: data.code,
        instructorId: data.instructorId || null,
      }
    });
    if (existing) {
      throw new ConflictException("Bu ders kodu ile bu eğitmene tanımlanmış bir ders zaten mevcut.");
    }

    return this.prisma.course.create({
      data: {
        name: data.name,
        code: data.code,
        credit: data.credit,
        ects: data.ects,
        departmentId: data.departmentId,
        instructorId: data.instructorId,
        term: data.term,
        isActive: data.isActive !== undefined ? data.isActive : true,
        createdBy: data.createdBy || "Sistem Yöneticisi",
        description: data.description,
        imageUrl: data.imageUrl,
        weeklySchedule: data.weeklySchedule,
        hasLiveClasses: data.hasLiveClasses !== undefined ? Boolean(data.hasLiveClasses) : false,
        hasExams: data.hasExams !== undefined ? Boolean(data.hasExams) : false,
        hasAssignments: data.hasAssignments !== undefined ? Boolean(data.hasAssignments) : false,
        hasSharedFiles: data.hasSharedFiles !== undefined ? Boolean(data.hasSharedFiles) : false,
      }
    });
  }

  async getCourseById(id: number) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        department: {
          include: { faculty: true },
        },
        instructor: true,
      },
    });
    if (!course) throw new NotFoundException("Ders bulunamadı.");
    return course;
  }

  async updateCourse(id: number, data: {
    name: string;
    code: string;
    credit?: number;
    ects?: number;
    departmentId: number;
    instructorId?: number;
    term: string;
    isActive?: boolean;
    updatedBy?: string;
    description?: string;
    imageUrl?: string;
    weeklySchedule?: string;
    hasLiveClasses?: boolean;
    hasExams?: boolean;
    hasAssignments?: boolean;
    hasSharedFiles?: boolean;
  }) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundException("Ders bulunamadı.");

    const dept = await this.prisma.department.findUnique({
      where: { id: data.departmentId },
    });
    if (!dept) {
      throw new NotFoundException("Seçilen bölüm bulunamadı.");
    }

    if (data.instructorId) {
      const instructor = await this.prisma.instructor.findUnique({
        where: { id: data.instructorId },
      });
      if (!instructor) {
        throw new NotFoundException("Seçilen eğitmen bulunamadı.");
      }
    }

    if (data.code !== course.code || data.instructorId !== course.instructorId) {
      const existing = await this.prisma.course.findFirst({
        where: {
          code: data.code,
          instructorId: data.instructorId || null,
        }
      });
      if (existing && existing.id !== id) {
        throw new ConflictException("Bu ders kodu ile bu eğitmene tanımlanmış bir ders zaten mevcut.");
      }
    }

    return this.prisma.course.update({
      where: { id },
      data: {
        name: data.name,
        code: data.code,
        credit: data.credit,
        ects: data.ects,
        departmentId: data.departmentId,
        instructorId: data.instructorId,
        term: data.term,
        isActive: data.isActive !== undefined ? data.isActive : course.isActive,
        updatedBy: data.updatedBy || "Sistem Yöneticisi",
        description: data.description !== undefined ? data.description : course.description,
        imageUrl: data.imageUrl !== undefined ? data.imageUrl : course.imageUrl,
        weeklySchedule: data.weeklySchedule !== undefined ? data.weeklySchedule : course.weeklySchedule,
        hasLiveClasses: data.hasLiveClasses !== undefined ? Boolean(data.hasLiveClasses) : course.hasLiveClasses,
        hasExams: data.hasExams !== undefined ? Boolean(data.hasExams) : course.hasExams,
        hasAssignments: data.hasAssignments !== undefined ? Boolean(data.hasAssignments) : course.hasAssignments,
        hasSharedFiles: data.hasSharedFiles !== undefined ? Boolean(data.hasSharedFiles) : course.hasSharedFiles,
      }
    });
  }

  async toggleCourseStatus(id: number) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundException("Ders bulunamadı.");
    return this.prisma.course.update({
      where: { id },
      data: { 
        isActive: !course.isActive,
        updatedBy: "Sistem Yöneticisi"
      }
    });
  }

  async getAllCourses() {
    return this.prisma.course.findMany({
      include: {
        department: {
          include: { faculty: true },
        },
        instructor: true,
      },
      orderBy: { name: "asc" },
    });
  }
}
