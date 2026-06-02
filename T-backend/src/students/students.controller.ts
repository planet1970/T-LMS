import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  create(@Body() body: {
    studentNo: string;
    firstName: string;
    lastName: string;
    email?: string;
    facultyId: number;
    departmentId: number;
    isActive?: boolean;
  }) {
    return this.studentsService.createStudent({
      ...body,
      facultyId: Number(body.facultyId),
      departmentId: Number(body.departmentId),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });
  }

  @Post('bulk')
  createBulk(@Body() body: { students: any[] }) {
    const list = body.students.map(s => ({
      studentNo: String(s.studentNo || ''),
      firstName: String(s.firstName || ''),
      lastName: String(s.lastName || ''),
      email: s.email ? String(s.email) : undefined,
      facultyId: Number(s.facultyId),
      departmentId: Number(s.departmentId),
      isActive: s.isActive !== undefined ? Boolean(s.isActive) : true,
    }));
    return this.studentsService.createStudentsBulk(list);
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string) {
    return this.studentsService.toggleStudentStatus(Number(id));
  }

  @Get()
  findAll() {
    return this.studentsService.getAllStudents();
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: {
      studentNo: string;
      firstName: string;
      lastName: string;
      email?: string;
      facultyId: number;
      departmentId: number;
      isActive?: boolean;
      updatedBy?: string;
    }
  ) {
    return this.studentsService.updateStudent(Number(id), {
      ...body,
      facultyId: Number(body.facultyId),
      departmentId: Number(body.departmentId),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
    });
  }
}
