import { Day, PrismaClient, UserSex } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Deterministic RNG
let seed = 42;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
const pickMany = <T,>(arr: T[], count: number) => {
  const copy = [...arr];
  const out: T[] = [];
  while (out.length < count && copy.length > 0) {
    const idx = Math.floor(rand() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
};

const firstNames = [
  "Amir",
  "Ariana",
  "Bora",
  "Celine",
  "Dariush",
  "Elena",
  "Farid",
  "Gina",
  "Hassan",
  "Ivy",
  "Jamal",
  "Kara",
  "Liam",
  "Maya",
  "Nolan",
  "Olivia",
  "Parker",
  "Quinn",
  "Rami",
  "Sara",
  "Tariq",
  "Uma",
  "Vera",
  "Wes",
  "Yara",
  "Zane",
  "Arman",
  "Leila",
  "Navid",
  "Nora",
  "Samir",
  "Yusuf",
  "Zoya",
  "Omid",
  "Rosa",
  "Hadi",
  "Layla",
  "Kian",
  "Sina",
  "Mina",
  "Dina",
  "Sasha",
  "Rita",
  "Noah",
  "Ethan",
  "Sophia",
  "Elias",
  "Hana",
  "Mason",
  "Ava",
  "Lucas",
  "Mila",
  "Zara",
  "Owen",
  "Lina",
  "Ishan",
  "Nadia",
];

const lastNames = [
  "Adibi",
  "Alvarez",
  "Bennett",
  "Carter",
  "Das",
  "Ebrahimi",
  "Foster",
  "Garcia",
  "Haddad",
  "Ivanov",
  "Johansson",
  "Khan",
  "Lopez",
  "Moradi",
  "Nguyen",
  "Olsen",
  "Patel",
  "Quintana",
  "Rahimi",
  "Stewart",
  "Tanaka",
  "Usman",
  "Vasquez",
  "Wong",
  "Xu",
  "Yilmaz",
  "Zhang",
  "Karimi",
  "Najafi",
  "Hosseini",
  "Archer",
  "Soleimani",
  "Mahmoudi",
  "Rahman",
  "Salem",
  "Kaur",
  "Brown",
  "Wilson",
  "Taylor",
  "Thomas",
  "Harris",
  "Martin",
  "Lee",
  "Walker",
  "Hall",
  "Young",
  "King",
  "Scott",
  "Green",
  "Adams",
  "Baker",
  "Collins",
  "Cooper",
  "Edwards",
  "Evans",
  "Gray",
  "Hughes",
];

const subjects = [
  "Mathematics",
  "Science",
  "English",
  "History",
  "Geography",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "Art",
  "Music",
  "Physical Education",
  "Economics",
  "Civics",
];

const addresses = [
  "Oak Street",
  "Maple Avenue",
  "Pine Road",
  "Cedar Lane",
  "Elm Street",
  "Sunset Blvd",
  "Riverside Dr",
  "Highland Ave",
  "Willow Way",
  "Lakeside Dr",
  "Park Ave",
  "Broadway",
];

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const phone = (i: number) => `555-01${String(i).padStart(3, "0")}`;

const usedIds = new Set<string>();
const usedUsernames = new Set<string>();
const usedEmails = new Set<string>();

const random10DigitId = () => {
  let id = "";
  while (!id || usedIds.has(id)) {
    id = String(1_000_000_000 + Math.floor(rand() * 9_000_000_000));
  }
  usedIds.add(id);
  return id;
};

const makeUniqueUsername = (base: string) => {
  let username = base;
  let counter = 1;
  while (usedUsernames.has(username)) {
    counter += 1;
    username = `${base}${counter}`;
  }
  usedUsernames.add(username);
  return username;
};

const makeUniqueEmail = (base: string) => {
  let email = `${base}@gmail.com`;
  let counter = 1;
  while (usedEmails.has(email)) {
    counter += 1;
    email = `${base}${counter}@gmail.com`;
  }
  usedEmails.add(email);
  return email;
};

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

async function main() {
  const defaultPassword = "Password123!";
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);
  // Admins
  const adminUsers = [
    { id: "admin1", name: "Ariana Carter", email: "admin1@example.com" },
    { id: "admin2", name: "Dariush Rahimi", email: "admin2@example.com" },
  ];

  await prisma.user.createMany({
    data: adminUsers.map((a) => ({
      id: a.id,
      name: a.name,
      username: a.id,
      email: a.email,
      hashedPassword,
      role: "ADMIN",
    })),
    skipDuplicates: true,
  });

  await prisma.admin.createMany({
    data: adminUsers.map((a) => ({ id: a.id, username: a.id })),
    skipDuplicates: true,
  });

  // Grades
  await prisma.grade.createMany({
    data: Array.from({ length: 6 }, (_, i) => ({ level: i + 1 })),
    skipDuplicates: true,
  });

  // Classes (3 per grade => 18)
  const classNames: string[] = [];
  const classData: { name: string; gradeId: number; capacity: number }[] = [];
  for (let grade = 1; grade <= 6; grade++) {
    for (const section of ["A", "B", "C"]) {
      const name = `${grade}${section}`;
      classNames.push(name);
      classData.push({
        name,
        gradeId: grade,
        capacity: 25 + Math.floor(rand() * 8),
      });
    }
  }
  await prisma.class.createMany({ data: classData, skipDuplicates: true });

  // Subjects
  await prisma.subject.createMany({
    data: subjects.map((name) => ({ name })),
    skipDuplicates: true,
  });

  // Teachers + Users
  const teacherCount = 60;
  const teacherUsers = Array.from({ length: teacherCount }, (_, i) => {
    const first = pick(firstNames);
    const last = pick(lastNames);
    const base = `${first}${last}`.toLowerCase();
    const username = makeUniqueUsername(base);
    const email = makeUniqueEmail(base);
    const id = random10DigitId();
    return {
      id,
      name: `${first} ${last}`,
      email,
      role: "TEACHER" as const,
      first,
      last,
      username,
    };
  });

  await prisma.user.createMany({
    data: teacherUsers.map((t) => ({
      id: t.id,
      name: t.name,
      username: t.username,
      email: t.email,
      hashedPassword,
      role: t.role,
    })),
    skipDuplicates: true,
  });

  await prisma.teacher.createMany({
    data: teacherUsers.map((t, i) => ({
      id: t.id,
      username: t.username,
      name: t.first,
      surname: t.last,
      email: t.email,
      phone: phone(i + 1),
      address: `${Math.floor(rand() * 900 + 100)} ${pick(addresses)}`,
      img: null,
      bloodType: pick(bloodTypes),
      sex: rand() > 0.5 ? UserSex.MALE : UserSex.FEMALE,
      birthday: new Date(
        new Date().setFullYear(new Date().getFullYear() - (28 + Math.floor(rand() * 18)))
      ),
    })),
    skipDuplicates: true,
  });

  // Parents + Users
  const parentCount = 120;
  const parentUsers = Array.from({ length: parentCount }, (_, i) => {
    const first = pick(firstNames);
    const last = pick(lastNames);
    const id = `parent${i + 1}`;
    return {
      id,
      name: `${first} ${last}`,
      email: `parent${i + 1}@example.com`,
      role: "PARENT" as const,
      first,
      last,
    };
  });

  await prisma.user.createMany({
    data: parentUsers.map((p) => ({
      id: p.id,
      name: p.name,
      username: p.id,
      email: p.email,
      hashedPassword,
      role: p.role,
    })),
    skipDuplicates: true,
  });

  await prisma.parent.createMany({
    data: parentUsers.map((p, i) => ({
      id: p.id,
      username: p.id,
      name: p.first,
      surname: p.last,
      email: p.email,
      phone: phone(200 + i + 1),
      address: `${Math.floor(rand() * 900 + 100)} ${pick(addresses)}`,
    })),
    skipDuplicates: true,
  });

  // Students + Users
  const studentCount = 300;
  const classRecords = await prisma.class.findMany({ select: { id: true, name: true, gradeId: true } });
  const classMap = new Map(classRecords.map((c) => [c.name, c]));

  const studentUsers = Array.from({ length: studentCount }, (_, i) => {
    const first = pick(firstNames);
    const last = pick(lastNames);
    const base = `${first}${last}`.toLowerCase();
    const username = makeUniqueUsername(base);
    const email = makeUniqueEmail(base);
    const id = random10DigitId();
    return {
      id,
      name: `${first} ${last}`,
      email,
      role: "STUDENT" as const,
      first,
      last,
      username,
    };
  });

  await prisma.user.createMany({
    data: studentUsers.map((s) => ({
      id: s.id,
      name: s.name,
      username: s.username,
      email: s.email,
      hashedPassword,
      role: s.role,
    })),
    skipDuplicates: true,
  });

  const studentData = studentUsers.map((s, i) => {
    const className = classNames[i % classNames.length];
    const classRecord = classMap.get(className)!;
    const parentId = `parent${(i % parentCount) + 1}`;
    return {
      id: s.id,
      username: s.username,
      name: s.first,
      surname: s.last,
      email: s.email,
      phone: phone(500 + i + 1),
      address: `${Math.floor(rand() * 900 + 100)} ${pick(addresses)}`,
      img: null,
      bloodType: pick(bloodTypes),
      sex: rand() > 0.5 ? UserSex.MALE : UserSex.FEMALE,
      parentId,
      gradeId: classRecord.gradeId,
      classId: classRecord.id,
      birthday: new Date(
        new Date().setFullYear(new Date().getFullYear() - (9 + Math.floor(rand() * 4)))
      ),
    };
  });

  await prisma.student.createMany({ data: studentData, skipDuplicates: true });

  const studentIds = studentUsers.map((s) => s.id);

  // Connect teacher subjects/classes
  const subjectRecords = await prisma.subject.findMany({ select: { id: true } });
  const subjectIds = subjectRecords.map((s) => s.id);
  const teacherIds = teacherUsers.map((t) => t.id);

  for (let i = 0; i < teacherIds.length; i++) {
    const teacherId = teacherIds[i];
    const subjectConnect = pickMany(subjectIds, 2).map((id) => ({ id }));
    const classConnect = [{ id: classRecords[i % classRecords.length].id }];
    let attempts = 0;
    while (attempts < 3) {
      try {
        await prisma.teacher.update({
          where: { id: teacherId },
          data: {
            subjects: { connect: subjectConnect },
            classes: { connect: classConnect },
          },
        });
        break;
      } catch (err) {
        attempts += 1;
        if (attempts >= 3) throw err;
        await sleep(300);
      }
    }
  }

  // Lessons
  const lessonCount = 180;
  const dayValues = Object.keys(Day) as (keyof typeof Day)[];
  const lessonData = Array.from({ length: lessonCount }, (_, i) => ({
    name: `Lesson ${i + 1}`,
    day: Day[pick(dayValues)],
    startTime: new Date(2026, 0, 10, 8 + (i % 7), 0, 0),
    endTime: new Date(2026, 0, 10, 9 + (i % 7), 30, 0),
    subjectId: subjectIds[i % subjectIds.length],
    classId: classRecords[i % classRecords.length].id,
    teacherId: teacherIds[i % teacherIds.length],
  }));
  await prisma.lesson.createMany({ data: lessonData, skipDuplicates: true });

  // Exams
  const examData = Array.from({ length: 60 }, (_, i) => ({
    title: `Exam ${i + 1}`,
    startTime: new Date(2026, 1, 1 + (i % 20), 9, 0, 0),
    endTime: new Date(2026, 1, 1 + (i % 20), 10, 30, 0),
    lessonId: (i % lessonCount) + 1,
  }));
  await prisma.exam.createMany({ data: examData, skipDuplicates: true });

  // Assignments
  const assignmentData = Array.from({ length: 60 }, (_, i) => ({
    title: `Assignment ${i + 1}`,
    startDate: new Date(2026, 1, 1 + (i % 20), 8, 0, 0),
    dueDate: new Date(2026, 1, 5 + (i % 20), 17, 0, 0),
    lessonId: (i % lessonCount) + 1,
  }));
  await prisma.assignment.createMany({ data: assignmentData, skipDuplicates: true });

  // Results
  const resultData = Array.from({ length: 600 }, (_, i) => ({
    score: 60 + Math.floor(rand() * 40),
    studentId: studentIds[i % studentIds.length],
    ...(i % 2 === 0 ? { examId: (i % 60) + 1 } : { assignmentId: (i % 60) + 1 }),
  }));
  await prisma.result.createMany({ data: resultData, skipDuplicates: true });

  // Attendance
  const attendanceData = Array.from({ length: 600 }, (_, i) => ({
    date: new Date(2026, 0, 1 + (i % 25)),
    present: rand() > 0.1,
    studentId: studentIds[i % studentIds.length],
    lessonId: (i % lessonCount) + 1,
  }));
  await prisma.attendance.createMany({ data: attendanceData, skipDuplicates: true });

  // Events
  const eventData = Array.from({ length: 24 }, (_, i) => ({
    title: `Event ${i + 1}`,
    description: `School event ${i + 1} including activities and announcements.`,
    startTime: new Date(2026, 2, 1 + (i % 20), 10, 0, 0),
    endTime: new Date(2026, 2, 1 + (i % 20), 12, 0, 0),
    classId: classRecords[i % classRecords.length].id,
  }));
  await prisma.event.createMany({ data: eventData, skipDuplicates: true });

  // Announcements
  const announcementData = Array.from({ length: 24 }, (_, i) => ({
    title: `Announcement ${i + 1}`,
    description: `Important update ${i + 1} for students and parents.`,
    date: new Date(2026, 2, 1 + (i % 20)),
    classId: classRecords[i % classRecords.length].id,
  }));
  await prisma.announcement.createMany({ data: announcementData, skipDuplicates: true });

  // Supervisors
  for (let i = 0; i < classRecords.length; i++) {
    await prisma.class.update({
      where: { id: classRecords[i].id },
      data: { supervisorId: teacherIds[i % teacherIds.length] },
    });
  }

  console.log("Seeding completed successfully.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
