/**
 * Development seed. In production nothing needs the terminal: the first visit
 * to /admin opens the setup screen, which creates the owner account and
 * installs the clinic content.
 *
 *   npm run db:seed            → clinic content (+ owner if SEED_OWNER_EMAIL/PASSWORD are set)
 *   npm run db:seed -- --demo  → + demo staff accounts, patients and appointments
 *
 * Safe to run multiple times.
 */
import { PrismaClient, type Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { fromZonedTime, formatInTimeZone } from "date-fns-tz";
import { installDefaultContent } from "../src/lib/setup/defaults";
import { databaseUrls } from "../src/lib/db-url.mjs";

try {
  process.loadEnvFile(".env");
} catch {
  // no .env file: variables come from the environment
}
const db = new PrismaClient({ datasourceUrl: databaseUrls().pooled });
const TZ = "Africa/Casablanca";
const DEMO = process.argv.includes("--demo");

async function upsertUser(email: string, name: string, role: Role, password: string, color: string, mustChange = false) {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { user: existing, created: false };
  const user = await db.user.create({
    data: { email, name, role, color, passwordHash: await bcrypt.hash(password, 12), mustChangePassword: mustChange },
  });
  return { user, created: true };
}


async function main() {
  console.log("→ Clinic content (settings, hours, services, gallery, reviews)");
  await installDefaultContent(db);

  const email = process.env.SEED_OWNER_EMAIL?.toLowerCase();
  const password = process.env.SEED_OWNER_PASSWORD;
  if (email && password) {
    const owner = await upsertUser(email, process.env.SEED_OWNER_NAME || "Dr. Akram Lefrarni", "OWNER", password, "#E5322B");
    console.log(owner.created ? `→ Compte propriétaire créé : ${email}` : `→ Compte propriétaire déjà existant : ${email}`);
  } else if ((await db.user.count({ where: { role: "OWNER" } })) === 0) {
    console.log("→ Aucun propriétaire : ouvrez /admin pour créer le compte depuis l'interface.");
  }

  if (DEMO) {
    const owner = await db.user.findFirst({ where: { role: "OWNER" }, orderBy: { createdAt: "asc" } });
    await seedDemo(owner?.id ?? null);
  }
  console.log("✓ Seed terminé");
}

async function seedDemo(ownerId: string | null) {
  console.log("→ Demo staff accounts (mot de passe : Demo2027!)");
  const demoPw = "Demo2027!";
  await upsertUser("secretaire@demo.ma", "Salma — Secrétariat", "SECRETARY", demoPw, "#8B5CF6");
  await upsertUser("assistante@demo.ma", "Imane — Assistante", "ASSISTANT", demoPw, "#10B981");
  await upsertUser("gestion@demo.ma", "Yassine — Gestion", "ADMIN", demoPw, "#F59E0B");

  if ((await db.patient.count()) > 0) return;
  console.log("→ Demo patients & appointments");
  const first = ["Youssef", "Fatima Zahra", "Omar", "Khadija", "Hamza", "Salma", "Mehdi", "Nour", "Anas", "Houda", "Reda", "Sara"];
  const last = ["Benali", "El Idrissi", "Tahiri", "Ouazzani", "Amrani", "Berrada", "Chraibi", "Bennani", "Lahlou", "Alaoui", "Fassi", "Kettani"];
  const allServices = await db.service.findMany();
  const patients = [];
  for (let i = 0; i < 12; i++) {
    patients.push(
      await db.patient.create({
        data: {
          firstName: first[i]!,
          lastName: last[i]!,
          phone: `06${String(10000000 + i * 7654321).slice(0, 8)}`,
          gender: i % 2 ? "FEMALE" : "MALE",
          insurance: ["CNSS", "CNOPS", "AMO", null][i % 4],
        },
      }),
    );
  }
  const today = formatInTimeZone(new Date(), TZ, "yyyy-MM-dd");
  const times = ["09:00", "09:30", "10:30", "11:00", "14:00", "15:30", "16:00", "17:30"];
  let n = 0;
  for (let offset = -10; offset <= 10; offset++) {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + offset);
    if (d.getUTCDay() === 0) continue;
    const key = d.toISOString().slice(0, 10);
    const count = 2 + ((offset + 20) % 3);
    for (let k = 0; k < count; k++) {
      const time = times[(k * 3 + offset + 20) % (d.getUTCDay() === 6 ? 4 : times.length)]!;
      const svc = allServices[(n * 7) % allServices.length]!;
      const startsAt = fromZonedTime(`${key}T${time}:00`, TZ);
      const exists = await db.appointment.findFirst({ where: { startsAt } });
      if (exists) continue;
      const status = offset < 0 ? (n % 9 === 0 ? "NO_SHOW" : n % 7 === 0 ? "CANCELLED" : "COMPLETED") : offset === 0 ? "CONFIRMED" : n % 3 === 0 ? "PENDING" : "CONFIRMED";
      await db.appointment.create({
        data: {
          reference: `AL-D${String(1000 + n)}`,
          patientId: patients[n % patients.length]!.id,
          serviceId: svc.id,
          dentistId: ownerId,
          startsAt,
          endsAt: new Date(startsAt.getTime() + svc.durationMin * 60000),
          status,
          source: n % 2 ? "WEBSITE" : "PHONE",
        },
      });
      n++;
    }
  }
  await db.contactMessage.createMany({
    data: [
      { name: "Hicham R.", phone: "0661000000", subject: "Devis implant", body: "Bonjour, je souhaite avoir une idée du prix pour un implant. Merci." },
      { name: "Meryem K.", email: "meryem@example.com", subject: "Blanchiment", body: "Est-ce que le blanchiment est possible pendant l'allaitement ?" },
    ],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
