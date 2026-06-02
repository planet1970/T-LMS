import { Module } from '@nestjs/common';
import { AcademicService } from './academic.service';
import { FacultyController } from './faculty.controller';
import { DepartmentController } from './department.controller';
import { CourseController } from './course.controller';
import { InstructorController } from './instructor.controller';

@Module({
  controllers: [FacultyController, DepartmentController, CourseController, InstructorController],
  providers: [AcademicService],
})
export class AcademicModule {}
