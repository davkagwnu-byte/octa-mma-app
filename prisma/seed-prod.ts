import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL ?? "postgresql://octaadmin:octa2026secure@localhost:5432/octammadb";
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  console.log("🥋 Octa MMA — Admin бүртгэл үүсгэж байна...");

  const adminPw = await bcrypt.hash("octa2026", 10);
  await prisma.user.upsert({
    where: { email: "admin@octamma.mn" },
    update: {},
    create: { email: "admin@octamma.mn", password: adminPw, name: "Админ", role: "ADMIN" },
  });

  // Default plans
  const plans = [
    { id: "plan-basic",    name: "Үндсэн",    description: "8 хичээл/сар",       cycle: "MONTHLY" },
    { id: "plan-standard", name: "Стандарт",  description: "16 хичээл/сар",      cycle: "MONTHLY" },
    { id: "plan-pro",      name: "Про",       description: "Хязгааргүй",          cycle: "MONTHLY" },
    { id: "plan-comp",     name: "Тэмцэгч",   description: "Хязгааргүй + хувийн", cycle: "MONTHLY" },
    { id: "plan-dropin",   name: "Нэг удаа",  description: "1 хичээл",            cycle: "SINGLE" },
  ];
  for (const p of plans) {
    await prisma.plan.upsert({ where: { id: p.id }, update: {}, create: p });
  }

  // Default class schedule: Mon/Wed/Fri 09:00, Sun open mat
  const schedules = [
    { dayOfWeek: 1, time: "09:00", discipline: "MMA",       isOpenMat: false },
    { dayOfWeek: 3, time: "09:00", discipline: "BJJ",       isOpenMat: false },
    { dayOfWeek: 5, time: "09:00", discipline: "Muay Thai", isOpenMat: false },
    { dayOfWeek: 0, time: null,    discipline: null,         isOpenMat: true  },
  ];
  const existing = await prisma.classSchedule.count();
  if (existing === 0) {
    for (const s of schedules) await prisma.classSchedule.create({ data: s });
  }

  console.log("✅ Бэлэн болсон!");
  console.log("📧 Нэвтрэх: admin@octamma.mn / octa2026");
  console.log("⚠️  Анхны нэвтрэлтийн дараа нууц үгээ солино уу!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
