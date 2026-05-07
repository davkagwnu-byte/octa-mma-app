import { PrismaClient } from "../src/generated/prisma";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.join(__dirname, "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🥋 Octa MMA seed data бэлтгэж байна...");

  // Users
  const adminPw = await bcrypt.hash("octa2026", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@octamma.mn" },
    update: {},
    create: { email: "admin@octamma.mn", password: adminPw, name: "Админ", role: "ADMIN" },
  });

  const coachPw = await bcrypt.hash("coach2026", 10);
  const coach1 = await prisma.user.upsert({
    where: { email: "munkbat@octamma.mn" },
    update: {},
    create: { email: "munkbat@octamma.mn", password: coachPw, name: "Б.Мөнхбат", role: "COACH" },
  });

  await prisma.user.upsert({
    where: { email: "bayarsaikhan@octamma.mn" },
    update: {},
    create: { email: "bayarsaikhan@octamma.mn", password: coachPw, name: "Д.Баярсайхан", role: "COACH" },
  });

  // Plans
  const plans = await Promise.all([
    prisma.plan.upsert({ where: { id: "plan-basic" }, update: {}, create: { id: "plan-basic", name: "Үндсэн (Basic)", description: "8 хичээл/сар, 1 чиглэл", cycle: "MONTHLY" } }),
    prisma.plan.upsert({ where: { id: "plan-standard" }, update: {}, create: { id: "plan-standard", name: "Стандарт", description: "16 хичээл/сар, 2 чиглэл", cycle: "MONTHLY" } }),
    prisma.plan.upsert({ where: { id: "plan-pro" }, update: {}, create: { id: "plan-pro", name: "Про", description: "Хязгааргүй, бүх чиглэл", cycle: "MONTHLY" } }),
    prisma.plan.upsert({ where: { id: "plan-comp" }, update: {}, create: { id: "plan-comp", name: "Тэмцэгч", description: "Хязгааргүй + хувийн хичээл", cycle: "MONTHLY" } }),
    prisma.plan.upsert({ where: { id: "plan-dropin" }, update: {}, create: { id: "plan-dropin", name: "Нэг удаагийн", description: "1 хичээл", cycle: "SINGLE" } }),
  ]);

  // Class schedules (Mon=1, Wed=3, Fri=5, Sun=0)
  const schedules = [
    { dayOfWeek: 1, time: "09:00", discipline: "MMA", coachName: "Б.Мөнхбат" },
    { dayOfWeek: 3, time: "09:00", discipline: "BJJ", coachName: "Б.Мөнхбат" },
    { dayOfWeek: 5, time: "09:00", discipline: "Muay Thai", coachName: "Д.Баярсайхан" },
    { dayOfWeek: 0, time: null, discipline: null, coachName: null, isOpenMat: true },
  ];
  for (const s of schedules) {
    await prisma.classSchedule.create({ data: s });
  }

  // Athletes
  const athleteData = [
    { nameMn: "Бат-Эрдэнэ", phone: "99001001", experience: "ADVANCED", disciplines: "MMA,BJJ", isCompetitor: true, planId: "plan-comp", daysLeft: 20 },
    { nameMn: "Цэцэгмаа", phone: "99001002", experience: "INTERMEDIATE", disciplines: "Muay Thai", isCompetitor: false, planId: "plan-standard", daysLeft: -5 },
    { nameMn: "Номун-Эрдэнэ", phone: "99001003", experience: "BEGINNER", disciplines: "BJJ", isCompetitor: false, planId: "plan-basic", daysLeft: 3 },
    { nameMn: "Энхбаатар", phone: "99001004", experience: "ADVANCED", disciplines: "MMA,Boxing", isCompetitor: true, planId: "plan-comp", daysLeft: 15 },
    { nameMn: "Болормаа", phone: "99001005", experience: "BEGINNER", disciplines: "Muay Thai,BJJ", isCompetitor: false, planId: "plan-pro", daysLeft: 28 },
    { nameMn: "Ган-Эрдэнэ", phone: "99001006", experience: "INTERMEDIATE", disciplines: "MMA", isCompetitor: false, planId: "plan-standard", daysLeft: 5 },
    { nameMn: "Мөнхбаяр", phone: "99001007", experience: "ADVANCED", disciplines: "Wrestling,MMA", isCompetitor: true, planId: "plan-comp", daysLeft: -12 },
    { nameMn: "Оюунчимэг", phone: "99001008", experience: "BEGINNER", disciplines: "BJJ", isCompetitor: false, planId: "plan-basic", daysLeft: 22 },
    { nameMn: "Батбаяр", phone: "99001009", experience: "INTERMEDIATE", disciplines: "Boxing", isCompetitor: false, planId: "plan-standard", daysLeft: 6 },
    { nameMn: "Ариунаа", phone: "99001010", experience: "BEGINNER", disciplines: "Muay Thai", isCompetitor: false, planId: "plan-basic", daysLeft: -3 },
    { nameMn: "Тэмүүжин", phone: "99001011", experience: "COMPETITOR", disciplines: "MMA", isCompetitor: true, planId: "plan-comp", daysLeft: 18 },
    { nameMn: "Сарантуяа", phone: "99001012", experience: "INTERMEDIATE", disciplines: "BJJ,Muay Thai", isCompetitor: false, planId: "plan-pro", daysLeft: 25 },
    { nameMn: "Дорж", phone: "99001013", experience: "ADVANCED", disciplines: "Wrestling", isCompetitor: false, planId: "plan-standard", daysLeft: 4 },
    { nameMn: "Нарантуяа", phone: "99001014", experience: "BEGINNER", disciplines: "MMA", isCompetitor: false, planId: "plan-basic", daysLeft: -8 },
    { nameMn: "Энхтайван", phone: "99001015", experience: "INTERMEDIATE", disciplines: "Boxing,MMA", isCompetitor: false, planId: "plan-standard", daysLeft: 13 },
    { nameMn: "Ундраа", phone: "99001016", experience: "BEGINNER", disciplines: "Muay Thai", isCompetitor: false, planId: "plan-basic", daysLeft: 2 },
    { nameMn: "Мөнхтулга", phone: "99001017", experience: "COMPETITOR", disciplines: "MMA,BJJ", isCompetitor: true, planId: "plan-comp", daysLeft: 9 },
    { nameMn: "Нандинцэцэг", phone: "99001018", experience: "BEGINNER", disciplines: "BJJ", isCompetitor: false, planId: "plan-basic", daysLeft: 30 },
    { nameMn: "Ганбаатар", phone: "99001019", experience: "COMPETITOR", disciplines: "MMA", isCompetitor: true, planId: "plan-comp", daysLeft: 21 },
    { nameMn: "Алтанцэцэг", phone: "99001020", experience: "INTERMEDIATE", disciplines: "Muay Thai,BJJ", isCompetitor: false, planId: "plan-pro", daysLeft: -1 },
  ];

  const now = new Date();
  for (let i = 0; i < athleteData.length; i++) {
    const d = athleteData[i];
    const endDate = new Date(now.getTime() + d.daysLeft * 24 * 60 * 60 * 1000);
    const athlete = await prisma.athlete.create({
      data: {
        memberId: `OCTA-2026-${String(i + 1).padStart(4, "0")}`,
        nameMn: d.nameMn,
        phone: d.phone,
        experience: d.experience,
        disciplines: d.disciplines,
        isCompetitor: d.isCompetitor,
        status: "ACTIVE",
        gender: i % 3 === 0 ? "FEMALE" : "MALE",
        weight: 60 + (i % 8) * 5,
      },
    });

    await prisma.subscription.create({
      data: {
        athleteId: athlete.id,
        planId: d.planId,
        startDate: new Date(now.getFullYear(), now.getMonth(), 1),
        endDate,
        status: d.daysLeft < 0 ? "PAST_DUE" : "ACTIVE",
      },
    });

    if (d.daysLeft > 0) {
      await prisma.payment.create({
        data: {
          athleteId: athlete.id,
          amount: d.planId === "plan-basic" ? 150000 : d.planId === "plan-standard" ? 200000 : d.planId === "plan-pro" ? 250000 : 300000,
          method: ["CASH", "QPAY", "BANK_TRANSFER"][i % 3],
          recordedBy: admin.id,
        },
      });
    }
  }

  // Fight records for competitors
  const competitors = await prisma.athlete.findMany({ where: { isCompetitor: true }, take: 4 });
  const fightData = [
    { wins: 4, losses: 1, weight: 73, upcoming: "2026-06-15", event: "UB Combat Night" },
    { wins: 2, losses: 0, weight: 84, upcoming: "2026-05-18", event: "MMA Championship" },
    { wins: 3, losses: 2, weight: 70, upcoming: null, event: null },
    { wins: 5, losses: 1, weight: 77, upcoming: "2026-07-20", event: "Mongolia Open" },
  ];

  for (let i = 0; i < Math.min(competitors.length, fightData.length); i++) {
    const fd = fightData[i];
    for (let w = 0; w < fd.wins; w++) {
      await prisma.fightRecord.create({
        data: {
          athleteId: competitors[i].id,
          weightClass: fd.weight,
          result: "W",
          method: ["KO", "TKO", "SUB", "DECISION"][w % 4],
          eventName: "UB Open",
          fightDate: new Date(2025, w + 1, 15),
          opponent: `Өрсөлдөгч ${w + 1}`,
        },
      });
    }
    for (let l = 0; l < fd.losses; l++) {
      await prisma.fightRecord.create({
        data: {
          athleteId: competitors[i].id,
          weightClass: fd.weight,
          result: "L",
          method: "DECISION",
          eventName: "Asian Open",
          fightDate: new Date(2025, l + 6, 10),
          opponent: `Өрсөлдөгч ${l + 10}`,
        },
      });
    }
    if (fd.upcoming) {
      await prisma.fightRecord.create({
        data: {
          athleteId: competitors[i].id,
          weightClass: fd.weight,
          isUpcoming: true,
          eventName: fd.event!,
          fightDate: new Date(fd.upcoming),
          opponent: "TBD",
        },
      });
    }
  }

  // Shop products
  const shopItems = [
    { name: "Бокс бээлий", category: "Тоног", price: 80000, stock: 10 },
    { name: "Муай Тай шилбэ хамгаалагч", category: "Тоног", price: 45000, stock: 8 },
    { name: "Рашгард", category: "Хувцас", price: 60000, stock: 15 },
    { name: "Баасалт", category: "Тоног", price: 20000, stock: 20 },
    { name: "Амны хамгаалагч", category: "Тоног", price: 25000, stock: 12 },
    { name: "Octa лого малгай", category: "Хувцас", price: 35000, stock: 6 },
  ];
  for (const p of shopItems) await prisma.shopProduct.create({ data: p });

  // Some check-ins for today
  const activeAthletes = await prisma.athlete.findMany({ where: { status: "ACTIVE" }, take: 8 });
  for (const a of activeAthletes) {
    await prisma.checkIn.create({ data: { athleteId: a.id, checkedAt: new Date(), method: "MANUAL", recordedBy: admin.id } });
  }

  console.log("✅ Seed data амжилттай үүслээ!");
  console.log("📧 Admin: admin@octamma.mn / octa2026");
  console.log("📧 Coach: munkbat@octamma.mn / coach2026");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
