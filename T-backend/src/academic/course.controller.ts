import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { AcademicService } from './academic.service';

@Controller('courses')
export class CourseController {
  constructor(private readonly academicService: AcademicService) {}

  @Post()
  create(@Body() body: {
    name: string;
    code: string;
    credit?: number;
    ects?: number;
    departmentId: number;
    instructorId?: number;
    term: string;
    isActive?: boolean;
    description?: string;
    imageUrl?: string;
    weeklySchedule?: string;
    hasLiveClasses?: boolean;
    hasExams?: boolean;
    hasAssignments?: boolean;
    hasSharedFiles?: boolean;
  }) {
    return this.academicService.createCourse({
      ...body,
      credit: body.credit ? Number(body.credit) : undefined,
      ects: body.ects ? Number(body.ects) : undefined,
      departmentId: Number(body.departmentId),
      instructorId: body.instructorId ? Number(body.instructorId) : undefined,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string) {
    return this.academicService.toggleCourseStatus(Number(id));
  }

  @Get()
  findAll() {
    return this.academicService.getAllCourses();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.academicService.getCourseById(Number(id));
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: {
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
    }
  ) {
    return this.academicService.updateCourse(Number(id), {
      ...body,
      credit: body.credit ? Number(body.credit) : undefined,
      ects: body.ects ? Number(body.ects) : undefined,
      departmentId: Number(body.departmentId),
      instructorId: body.instructorId ? Number(body.instructorId) : undefined,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
    });
  }
}
