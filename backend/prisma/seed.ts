/*
Purpose: Seed database with base roles, demo users, and sample data.
Assumes Firebase users exist or creates them and sets custom claims.
*/
import { prisma } from '../src/config/prisma';
import { getAuth, initFirebase } from '../src/config/firebase';

async function upsertFirebaseUser(email: string, password: string, displayName: string, role: 'admin' | 'teacher' | 'student') {
  const auth = getAuth();
  let user;
  try {
    user = await auth.getUserByEmail(email);
  } catch {
    user = await auth.createUser({ email, password, displayName, emailVerified: true });
  }
  await auth.setCustomUserClaims(user.uid, { role });
  return user.uid;
}

async function main() {
  initFirebase();

  const adminUid = await upsertFirebaseUser('admin@vivekananda.edu', 'Admin@1234', 'Admin', 'admin');
  const teacherUid = await upsertFirebaseUser('teacher1@vivekananda.edu', 'Teacher@1234', 'Teacher One', 'teacher');
  const studentUid = await upsertFirebaseUser('student1@vivekananda.edu', 'Student@1234', 'Student One', 'student');

  const admin = await prisma.user.upsert({
    where: { firebaseUid: adminUid },
    update: {},
    create: { firebaseUid: adminUid, email: 'admin@vivekananda.edu', role: 'admin', displayName: 'Admin' },
  });

  const teacher = await prisma.user.upsert({
    where: { firebaseUid: teacherUid },
    update: {},
    create: { firebaseUid: teacherUid, email: 'teacher1@vivekananda.edu', role: 'teacher', displayName: 'Teacher One' },
  });

  const student = await prisma.user.upsert({
    where: { firebaseUid: studentUid },
    update: {},
    create: { firebaseUid: studentUid, email: 'student1@vivekananda.edu', role: 'student', displayName: 'Student One' },
  });

  const teacherProfile = await prisma.teacherProfile.upsert({
    where: { userId: teacher.id },
    update: {},
    create: { userId: teacher.id, department: 'Computer Science', designation: 'Lecturer' },
  });

  const studentProfile = await prisma.studentProfile.upsert({
    where: { userId: student.id },
    update: {},
    create: { userId: student.id, rollNo: 'R-00001', course: 'BSc CS', year: 2, emergencyContact: '9876543210' },
  });

  const course = await prisma.course.upsert({
    where: { code: 'CS101' },
    update: {},
    create: { name: 'Intro to CS', code: 'CS101' },
  });

  const klass = await prisma.class.create({ data: { name: 'CS101-A', year: 2, section: 'A', courseId: course.id, teacherId: teacherProfile.id } });
  await prisma.enrollment.create({ data: { classId: klass.id, studentId: studentProfile.id } });

  const notice1 = await prisma.notice.create({ data: { title: 'Welcome', body: 'Welcome to the semester!', authorId: admin.id, audience: 'ALL' } });
  const notice2 = await prisma.notice.create({ data: { title: 'Class Update', body: 'Classroom changed to B-201', authorId: teacher.id, audience: 'CLASS', classId: klass.id } });

  await prisma.syllabus.create({ data: { courseId: course.id, fileUrl: 'https://example.com/syllabus.pdf', completion: 10, updatedBy: teacher.id } });

  const assignment1 = await prisma.assignment.create({ data: { title: 'Assignment 1', description: 'Solve problems 1-10', attachments: [], dueDate: new Date(Date.now() + 7*24*60*60*1000), classId: klass.id, authorId: teacher.id } });
  await prisma.submission.create({ data: { assignmentId: assignment1.id, studentId: studentProfile.id, fileUrl: 'https://example.com/submission1.pdf', comments: 'Please review' } });

  await prisma.activityLog.create({ data: { actorId: admin.id, action: 'seed:complete', entity: 'system' } });

  console.log('Seed completed.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
