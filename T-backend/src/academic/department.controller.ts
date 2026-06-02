import { Controller, Get, Post, Patch, Param, Body, Query } from '@nestjs/common';
import { AcademicService } from './academic.service';

@Controller('departments')
export class DepartmentController {
  constructor(private readonly academicService: AcademicService) {}

  @Post()
  create(@Body() body: { name: string; code?: string; facultyId: number; isActive?: boolean }) {
    return this.academicService.createDepartment({
      ...body,
      facultyId: Number(body.facultyId),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string) {
    return this.academicService.toggleDepartmentStatus(Number(id));
  }

  @Get()
  findAll(@Query('facultyId') facultyId?: string) {
    return this.academicService.getAllDepartments(facultyId ? Number(facultyId) : undefined);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: { name: string; code?: string; facultyId: number; isActive?: boolean; updatedBy?: string }
  ) {
    return this.academicService.updateDepartment(Number(id), {
      ...body,
      facultyId: Number(body.facultyId),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
    });
  }
}
