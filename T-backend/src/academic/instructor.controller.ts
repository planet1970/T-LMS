import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { AcademicService } from './academic.service';

@Controller('instructors')
export class InstructorController {
  constructor(private readonly academicService: AcademicService) {}

  @Post()
  create(@Body() body: {
    firstName: string;
    lastName: string;
    title?: string;
    email?: string;
    facultyId: number;
    isActive?: boolean;
  }) {
    return this.academicService.createInstructor({
      ...body,
      facultyId: Number(body.facultyId),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string) {
    return this.academicService.toggleInstructorStatus(Number(id));
  }

  @Get()
  findAll() {
    return this.academicService.getAllInstructors();
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: {
      firstName: string;
      lastName: string;
      title?: string;
      email?: string;
      facultyId: number;
      isActive?: boolean;
      updatedBy?: string;
    }
  ) {
    return this.academicService.updateInstructor(Number(id), {
      ...body,
      facultyId: Number(body.facultyId),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
    });
  }
}
