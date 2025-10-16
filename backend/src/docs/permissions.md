# Permissions Matrix

- Admin: full access to all endpoints and records. Can manage users, classes, notices, assignments, attendance, syllabus, settings, and activity logs.
- Teacher:
  - Attendance: create for their classes; view for own classes.
  - Syllabus: upload and update completion for their classes.
  - Notices: create/edit for their classes; can create college-wide subject to policy.
  - Students: view and update details (not delete or change roles).
  - Assignments: create and view submissions; can grade.
- Student:
  - View-only for profile, attendance, notices, assignments, syllabus.
  - Can download files.
  - Can submit assignments.

Enforced server-side with `authenticate` + `requireRole` middlewares.
