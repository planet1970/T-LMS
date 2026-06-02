import { Controller, Get, Post, Delete, Param, Body } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';

@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  // GET /enrollments/student/:studentId — Öğrencinin kayıtlı olduğu dersler
  @Get('student/:studentId')
  getStudentEnrollments(@Param('studentId') studentId: string) {
    return this.enrollmentsService.getStudentEnrollments(Number(studentId));
  }

  // GET /enrollments/course/:courseId — Bir derse kayıtlı öğrenciler
  @Get('course/:courseId')
  getCourseEnrollments(@Param('courseId') courseId: string) {
    return this.enrollmentsService.getCourseEnrollments(Number(courseId));
  }

  // GET /enrollments/student/:studentId/courses — Öğrencinin bölümüne ait dersler + kayıt durumu
  @Get('student/:studentId/courses')
  getCoursesForStudent(@Param('studentId') studentId: string) {
    return this.enrollmentsService.getCoursesForStudent(Number(studentId));
  }

  // POST /enrollments — Tekil kayıt
  @Post()
  enroll(@Body() body: { studentId: number; courseId: number; createdBy?: string }) {
    return this.enrollmentsService.enrollStudent(
      Number(body.studentId),
      Number(body.courseId),
      body.createdBy,
    );
  }

  // POST /enrollments/bulk — Excel toplu kayıt
  @Post('bulk')
  enrollBulk(@Body() body: { rows: Array<{ studentNo: string; courseCode: string }>; createdBy?: string }) {
    return this.enrollmentsService.enrollBulk(body.rows, body.createdBy);
  }

  // DELETE /enrollments/student/:studentId/course/:courseId — Kayıt iptali
  @Delete('student/:studentId/course/:courseId')
  unenroll(
    @Param('studentId') studentId: string,
    @Param('courseId') courseId: string,
  ) {
    return this.enrollmentsService.unenrollStudent(Number(studentId), Number(courseId));
  }
}
