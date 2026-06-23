import {
  Role,
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementStatus,
  AudienceType,
} from '@crawfordnotify/shared';
import { connectDatabase, disconnectDatabase } from './config/database';
import { logger } from './config/logger';
import { hashPassword } from './common/utils/password';
import {
  UserModel,
  DepartmentModel,
  AnnouncementModel,
  UserDepartmentModel,
  ReactionModel,
  BookmarkModel,
  NotificationModel,
  AnnouncementRecipientModel,
  AnnouncementViewModel,
} from './models';
import { zeroReactions } from './models/Announcement';

const DEPARTMENTS = [
  { name: 'Computer Science', code: 'CSC', description: 'Department of Computer Science' },
  { name: 'Mass Communication', code: 'MAC', description: 'Department of Mass Communication' },
  { name: 'Microbiology', code: 'MCB', description: 'Department of Microbiology' },
  { name: 'Business Administration', code: 'BUS', description: 'Department of Business Administration' },
];

const run = async (): Promise<void> => {
  await connectDatabase();

  logger.info('Clearing existing data...');
  await Promise.all([
    UserModel.deleteMany({}),
    DepartmentModel.deleteMany({}),
    AnnouncementModel.deleteMany({}),
    UserDepartmentModel.deleteMany({}),
    ReactionModel.deleteMany({}),
    BookmarkModel.deleteMany({}),
    NotificationModel.deleteMany({}),
    AnnouncementRecipientModel.deleteMany({}),
    AnnouncementViewModel.deleteMany({}),
  ]);

  logger.info('Seeding departments...');
  const departments = await DepartmentModel.insertMany(DEPARTMENTS);
  const csc = departments[0];
  const mac = departments[1];

  const password = await hashPassword('Password123!');

  logger.info('Seeding users...');
  const superAdmin = await UserModel.create({
    fullName: 'System Administrator',
    email: 'admin@crawford.edu',
    passwordHash: password,
    role: Role.SUPER_ADMIN,
    isVerified: true,
  });

  const lecturer = await UserModel.create({
    fullName: 'Dr. Adaeze Okoro',
    email: 'lecturer@crawford.edu',
    passwordHash: password,
    role: Role.LECTURER,
    isVerified: true,
    departmentIds: [csc._id],
  });
  await UserDepartmentModel.create({ userId: lecturer._id, departmentId: csc._id, title: 'Senior Lecturer' });

  const courseRep = await UserModel.create({
    fullName: 'Emeka Williams',
    email: 'courserep@crawford.edu',
    passwordHash: password,
    role: Role.COURSE_REP,
    isVerified: true,
    departmentIds: [csc._id],
  });
  await UserDepartmentModel.create({ userId: courseRep._id, departmentId: csc._id });

  const management = await UserModel.create({
    fullName: 'Registrar Office',
    email: 'management@crawford.edu',
    passwordHash: password,
    role: Role.MANAGEMENT,
    isVerified: true,
  });

  const student = await UserModel.create({
    fullName: 'Blessing Adeyemi',
    email: 'student@crawford.edu',
    passwordHash: password,
    role: Role.STUDENT,
    isVerified: true,
    departmentIds: [csc._id],
  });
  await UserDepartmentModel.create({ userId: student._id, departmentId: csc._id });

  await UserModel.create({
    fullName: 'Tunde Bakare',
    email: 'student2@crawford.edu',
    passwordHash: password,
    role: Role.STUDENT,
    isVerified: true,
    departmentIds: [mac._id],
  });

  logger.info('Seeding announcements...');
  const now = Date.now();
  await AnnouncementModel.create([
    {
      senderId: management._id,
      title: 'Resumption Date for the New Semester',
      body: 'All students are to resume on Monday, the 9th of September. Registration closes two weeks after resumption.',
      category: AnnouncementCategory.ACADEMIC,
      priority: AnnouncementPriority.HIGH,
      status: AnnouncementStatus.PUBLISHED,
      audience: { type: AudienceType.ALL_STUDENTS },
      publishedAt: new Date(now - 1000 * 60 * 60 * 5),
      reactionCounts: zeroReactions(),
    },
    {
      senderId: lecturer._id,
      title: 'CSC 401 Continuous Assessment Test',
      body: 'The CA test for Software Engineering holds this Friday by 10am in Lab 2. Come with your student ID.',
      category: AnnouncementCategory.EXAMINATION,
      priority: AnnouncementPriority.URGENT,
      status: AnnouncementStatus.PUBLISHED,
      audience: { type: AudienceType.DEPARTMENTS, departmentIds: [csc._id] },
      publishedAt: new Date(now - 1000 * 60 * 60 * 2),
      reactionCounts: zeroReactions(),
    },
    {
      senderId: courseRep._id,
      title: 'Group Project Submission Reminder',
      body: 'Kindly submit your group projects to the class rep before midnight. No late entries will be accepted.',
      category: AnnouncementCategory.ACADEMIC,
      priority: AnnouncementPriority.MEDIUM,
      status: AnnouncementStatus.PUBLISHED,
      audience: { type: AudienceType.DEPARTMENTS, departmentIds: [csc._id] },
      publishedAt: new Date(now - 1000 * 60 * 30),
      reactionCounts: zeroReactions(),
    },
    {
      senderId: superAdmin._id,
      title: 'Scheduled Power Maintenance',
      body: 'There will be a planned power outage across the hostels this weekend between 9am and 1pm.',
      category: AnnouncementCategory.HOSTEL,
      priority: AnnouncementPriority.LOW,
      status: AnnouncementStatus.PUBLISHED,
      audience: { type: AudienceType.ALL },
      publishedAt: new Date(now - 1000 * 60 * 10),
      reactionCounts: zeroReactions(),
    },
  ]);

  logger.info('Seed complete.');
  logger.info('Login with any of: admin@ / lecturer@ / courserep@ / management@ / student@ crawford.edu');
  logger.info('Password for all seeded accounts: Password123!');

  await disconnectDatabase();
  process.exit(0);
};

run().catch((err) => {
  logger.error('Seed failed', err);
  process.exit(1);
});
