/*
  Seed script: creates Admin, Teacher, Student users and sample data.
  NOTE: Authentication is via Firebase; here we seed corresponding application users with Firebase UIDs placeholders.
  Replace firebaseUid* with real UIDs if desired, or create via admin route later.
*/
import dotenv from 'dotenv';
import prisma from '../src/services/db.js';

dotenv.config();

async function main() {
  const firebaseUidAdmin = 'uid-admin-1';
  const firebaseUidTeacher = 'uid-teacher-1';
  const firebaseUidStudent = 'uid-student-1';

  const admin = await prisma.user.upsert({
    where: { email: 'admin@vivekananda.edu' },
    create: {
      uid: firebaseUidAdmin,
      email: 'admin@vivekananda.edu',
      displayName: 'Admin User',
      role: 'admin',
      phone: '1111111111',
    },
    update: {},
  });

  const teacherUser = await prisma.user.upsert({
    where: { email: 'teacher1@vivekananda.edu' },
    create: {
      uid: firebaseUidTeacher,
      email: 'teacher1@vivekananda.edu',
      displayName: 'Teacher One',
      role: 'teacher',
      phone: '2222222222',
      teacherProfile: { create: { department: 'Computer Science' } },
    },
    update: {},
  });

  const studentUser = await prisma.user.upsert({
    where: { email: 'student1@vivekananda.edu' },
    create: {
      uid: firebaseUidStudent,
      email: 'student1@vivekananda.edu',
      displayName: 'Student One',
      role: 'student',
      studentProfile: { create: { rollNo: 'ROLL001', course: 'BSc CS', year: 2, emergencyContact: '9999999999' } },
    },
    update: {},
  });

  const course = await prisma.course.upsert({
    where: { code: 'CS101' },
    create: {
      code: 'CS101',
      title: 'Intro to CS',
      teacherId: teacherUser.teacherProfile?.id,
    },
    update: {},
  });

  const klass = await prisma.class.create({
    data: {
      name: 'CS101 - A',
      section: 'A',
      courseId: course.id,
      teacherId: teacherUser.teacherProfile?.id,
      students: { connect: [{ id: studentUser.studentProfile!.id }] },
    },
  });

  await prisma.notice.createMany({
    data: [
      { title: 'Welcome', body: 'Welcome to the semester!', audience: 'ALL', attachments: [], createdById: admin.id },
      { title: 'Class Notice', body: 'Class CS101-A at 10am', audience: 'CLASS', attachments: [], classId: klass.id, createdById: teacherUser.id },
    ],
  });

  await prisma.syllabus.upsert({
    where: { courseId: course.id },
    create: { courseId: course.id, fileUrl: 'https://example.com/syllabus.pdf', completion: 10 },
    update: { fileUrl: 'https://example.com/syllabus.pdf' },
  });

  const assignment1 = await prisma.assignment.create({
    data: {
      courseId: course.id,
      title: 'Assignment 1',
      description: 'Basics of programming',
      dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      attachments: [],
      createdById: teacherUser.id,
    },
  });

  await prisma.submission.create({
    data: {
      assignmentId: assignment1.id,
      studentId: studentUser.studentProfile!.id,
      fileUrl: 'https://example.com/submission1.pdf',
      comment: 'My work',
    },
  });

  // Sample attendance
  await prisma.attendanceRecord.create({
    data: {
      classId: klass.id,
      studentId: studentUser.studentProfile!.id,
      date: new Date(),
      status: 'PRESENT',
    },
  });

  // Activity log example
  await prisma.activityLog.create({
    data: { userId: admin.id, action: 'SEED_COMPLETED', metadata: { when: new Date().toISOString() } },
  });

  // Example notification
  await prisma.notification.create({
    data: { userId: studentUser.id, title: 'New Notice', body: 'Please check notices', data: { noticeId: '1' } },
  });
}

main()
  .then(() => {
    console.log('Seed completed');
    return prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
