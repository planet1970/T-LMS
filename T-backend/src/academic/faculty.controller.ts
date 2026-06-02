import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { AcademicService } from './academic.service';

@Controller('faculties')
export class FacultyController {
  constructor(private readonly academicService: AcademicService) {}

  @Post()
  create(@Body() body: { name: string; code?: string; isActive?: boolean }) {
    return this.academicService.createFaculty({
      ...body,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string) {
    return this.academicService.toggleFacultyStatus(Number(id));
  }

  @Get()
  findAll() {
    return this.academicService.getAllFaculties();
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: { name: string; code?: string; isActive?: boolean; updatedBy?: string }
  ) {
    return this.academicService.updateFaculty(Number(id), {
      ...body,
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
    });
  }
}
