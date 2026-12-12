/**
 * Seed: clinic content (services, gallery, reviews, hours, settings) + owner account.
 *
 *   npm run db:seed            → content + owner account
 *   npm run db:seed -- --demo  → + demo staff accounts, patients and appointments
 *
 * Safe to run multiple times (upserts).
 */
import { PrismaClient, type Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { fromZonedTime, formatInTimeZone } from "date-fns-tz";

const db = new PrismaClient();
const TZ = "Africa/Casablanca";
const DEMO = process.argv.includes("--demo");

const services = [
  {
    slug: "consultation",
    icon: "stethoscope",
    durationMin: 30,
    featured: true,
    nameFr: "Consultation & détartrage",
    nameAr: "الاستشارة وإزالة الجير",
    nameEn: "Check-up & scaling",
    summaryFr: "Diagnostic, contrôle, conseils et plan de traitement personnalisé.",
    summaryAr: "تشخيص، فحص، نصائح وخطة علاج شخصية.",
    summaryEn: "Diagnosis, check-up, advice and a personalised treatment plan.",
    bodyFr:
      "La consultation est le point de départ de tout traitement. Le praticien examine vos dents, vos gencives et votre occlusion, réalise si besoin une radiographie, puis vous explique clairement la situation.\n\nLe détartrage élimine la plaque et le tartre accumulés, prévient les caries et les maladies des gencives et redonne de l'éclat au sourire. Il est recommandé une à deux fois par an.",
    bodyAr:
      "الاستشارة هي نقطة الانطلاق لأي علاج. يفحص الطبيب أسنانك ولثتك وإطباق الفكين، ويجري أشعة عند الحاجة، ثم يشرح لك الوضع بوضوح.\n\nتزيل عملية إزالة الجير الترسبات والجير المتراكم، وتقي من التسوس وأمراض اللثة وتعيد للابتسامة إشراقها. يُنصح بها مرة إلى مرتين في السنة.",
    bodyEn:
      "A consultation is the starting point for any treatment. The dentist examines your teeth, gums and bite, takes an X-ray if needed, and explains your situation clearly.\n\nScaling removes built-up plaque and tartar, helps prevent decay and gum disease, and brings back your smile's shine. It is recommended once or twice a year.",
  },
  {
    slug: "implantologie",
    icon: "drill",
    durationMin: 60,
    featured: true,
    nameFr: "Implantologie",
    nameAr: "زراعة الأسنان",
    nameEn: "Dental implants",
    summaryFr: "Pose et suivi d'implants dentaires pour restaurer confort, fonction et esthétique.",
    summaryAr: "زرع ومتابعة الأسنان المزروعة لاستعادة الراحة والوظيفة والجمال.",
    summaryEn: "Placement and follow-up of dental implants to restore comfort, function and aesthetics.",
    bodyFr:
      "L'implant dentaire remplace la racine d'une dent manquante. Une fois intégré à l'os, il supporte une couronne, un bridge ou une prothèse stable, au rendu naturel.\n\nChaque cas est étudié avec soin : examen clinique, imagerie, plan de traitement et calendrier détaillé vous sont présentés avant toute intervention.",
    bodyAr:
      "تعوّض الزرعة السنية جذر السن المفقود. بعد اندماجها مع العظم، تحمل تاجاً أو جسراً أو طقماً ثابتاً بمظهر طبيعي.\n\nتُدرس كل حالة بعناية: فحص سريري، تصوير، خطة علاج وجدول زمني مفصل يُعرض عليك قبل أي تدخل.",
    bodyEn:
      "A dental implant replaces the root of a missing tooth. Once integrated into the bone, it supports a stable crown, bridge or denture with a natural look.\n\nEvery case is studied carefully: clinical exam, imaging, a treatment plan and a detailed timeline are presented to you before any procedure.",
  },
  {
    slug: "orthodontie",
    icon: "smile",
    durationMin: 30,
    featured: true,
    nameFr: "Orthodontie",
    nameAr: "تقويم الأسنان",
    nameEn: "Orthodontics",
    summaryFr: "Suivi des alignements dentaires et corrections adaptées au patient.",
    summaryAr: "متابعة اصطفاف الأسنان وتصحيحات ملائمة لكل مريض.",
    summaryEn: "Tooth alignment follow-up and corrections tailored to each patient.",
    bodyFr:
      "L'orthodontie corrige la position des dents et l'équilibre des mâchoires, chez l'enfant comme chez l'adulte. Des dents bien alignées sont plus faciles à entretenir et améliorent l'esthétique du sourire.\n\nAprès un bilan complet, le praticien vous propose l'appareil le plus adapté et assure un suivi régulier jusqu'à la stabilisation du résultat.",
    bodyAr:
      "يصحح تقويم الأسنان وضعية الأسنان وتوازن الفكين، لدى الأطفال والبالغين. الأسنان المصطفة جيداً أسهل في العناية وتحسن جمالية الابتسامة.\n\nبعد فحص شامل، يقترح عليك الطبيب الجهاز الأنسب ويضمن متابعة منتظمة حتى استقرار النتيجة.",
    bodyEn:
      "Orthodontics corrects the position of the teeth and the balance of the jaws, for children and adults alike. Well-aligned teeth are easier to clean and enhance your smile.\n\nAfter a full assessment, the dentist recommends the most suitable appliance and provides regular follow-up until the result is stable.",
  },
  {
    slug: "facettes",
    icon: "gem",
    durationMin: 45,
    featured: true,
    nameFr: "Facettes",
    nameAr: "القشور التجميلية",
    nameEn: "Veneers",
    summaryFr: "Solutions esthétiques fines pour harmoniser la forme et l'éclat du sourire.",
    summaryAr: "حلول تجميلية دقيقة لتنسيق شكل الابتسامة وإشراقها.",
    summaryEn: "Thin aesthetic solutions to harmonise the shape and brightness of your smile.",
    bodyFr:
      "Les facettes sont de fines pellicules collées sur la face visible des dents. Elles corrigent la teinte, la forme, les petits espacements ou les dents abîmées pour un sourire harmonieux.\n\nLe projet esthétique est préparé avec vous afin que le résultat corresponde à votre visage et à vos attentes.",
    bodyAr:
      "القشور طبقات رقيقة تُلصق على الواجهة الظاهرة للأسنان. تصحح اللون والشكل والفراغات الصغيرة أو الأسنان المتضررة لابتسامة متناسقة.\n\nيُحضَّر المشروع التجميلي معك حتى تتوافق النتيجة مع ملامح وجهك وتطلعاتك.",
    bodyEn:
      "Veneers are thin shells bonded to the visible surface of the teeth. They correct shade, shape, small gaps or damaged teeth for a harmonious smile.\n\nYour smile design is prepared with you so the result suits your face and your expectations.",
  },
  {
    slug: "blanchiment",
    icon: "sparkles",
    durationMin: 60,
    featured: false,
    nameFr: "Blanchiment",
    nameAr: "تبييض الأسنان",
    nameEn: "Teeth whitening",
    summaryFr: "Éclaircissement dentaire encadré pour améliorer l'éclat du sourire.",
    summaryAr: "تفتيح الأسنان بإشراف طبي لتحسين إشراق الابتسامة.",
    summaryEn: "Supervised teeth whitening to brighten your smile.",
    bodyFr:
      "Le blanchiment dentaire éclaircit la teinte naturelle des dents de façon contrôlée et sécurisée. Un examen préalable vérifie que vos dents et vos gencives sont en bonne santé.\n\nLe praticien vous conseille sur la méthode la plus adaptée et sur les gestes pour conserver le résultat dans le temps.",
    bodyAr:
      "يفتّح تبييض الأسنان لونها الطبيعي بطريقة مضبوطة وآمنة. يتحقق فحص مسبق من سلامة أسنانك ولثتك.\n\nينصحك الطبيب بالطريقة الأنسب وبالعادات التي تحافظ على النتيجة مع مرور الوقت.",
    bodyEn:
      "Teeth whitening lightens the natural shade of your teeth in a controlled, safe way. A prior exam checks that your teeth and gums are healthy.\n\nThe dentist advises you on the most suitable method and on how to maintain the result over time.",
  },
  {
    slug: "chirurgie",
    icon: "syringe",
    durationMin: 45,
    featured: false,
    nameFr: "Chirurgie orale",
    nameAr: "الجراحة الفموية",
    nameEn: "Oral surgery",
    summaryFr: "Extractions, soins chirurgicaux et accompagnement après intervention.",
    summaryAr: "قلع الأسنان، العلاجات الجراحية والمرافقة بعد التدخل.",
    summaryEn: "Extractions, surgical care and support after the procedure.",
    bodyFr:
      "La chirurgie orale regroupe les extractions (dont les dents de sagesse), les interventions sur l'os et les gencives et la préparation à la pose d'implants.\n\nChaque intervention est réalisée sous anesthésie locale, avec des consignes claires et un suivi post-opératoire pour une récupération sereine.",
    bodyAr:
      "تشمل الجراحة الفموية قلع الأسنان (ومنها أضراس العقل)، التدخلات على العظم واللثة، والتحضير لزرع الأسنان.\n\nيُنجز كل تدخل تحت التخدير الموضعي، مع تعليمات واضحة ومتابعة بعد العملية لتعافٍ مريح.",
    bodyEn:
      "Oral surgery covers extractions (including wisdom teeth), bone and gum procedures, and preparation for implants.\n\nEvery procedure is performed under local anaesthesia, with clear instructions and post-operative follow-up for a smooth recovery.",
  },
  {
    slug: "parodontologie",
    icon: "heart-pulse",
    durationMin: 45,
    featured: false,
    nameFr: "Parodontologie",
    nameAr: "علاج اللثة",
    nameEn: "Periodontics",
    summaryFr: "Soins des gencives, prévention et traitement des maladies parodontales.",
    summaryAr: "العناية باللثة، الوقاية وعلاج أمراض دواعم السن.",
    summaryEn: "Gum care, prevention and treatment of periodontal disease.",
    bodyFr:
      "Saignements, gencives gonflées ou dents qui bougent peuvent signaler une maladie parodontale. Traitée tôt, elle se stabilise et protège vos dents sur le long terme.\n\nLe traitement associe nettoyage en profondeur, conseils d'hygiène personnalisés et contrôles réguliers.",
    bodyAr:
      "نزيف أو انتفاخ اللثة أو تحرك الأسنان قد يشير إلى مرض في دواعم السن. عند علاجه مبكراً، يستقر ويحمي أسنانك على المدى الطويل.\n\nيجمع العلاج بين تنظيف عميق ونصائح نظافة شخصية ومراقبة منتظمة.",
    bodyEn:
      "Bleeding or swollen gums, or loose teeth, can signal gum disease. Treated early, it stabilises and protects your teeth in the long term.\n\nTreatment combines deep cleaning, personalised hygiene advice and regular check-ups.",
  },
  {
    slug: "urgences",
    icon: "siren",
    durationMin: 30,
    featured: false,
    nameFr: "Urgences dentaires",
    nameAr: "الحالات المستعجلة",
    nameEn: "Dental emergencies",
    summaryFr: "Accueil des douleurs, infections et situations nécessitant une prise en charge rapide.",
    summaryAr: "استقبال حالات الألم والالتهابات والحالات التي تتطلب تدخلاً سريعاً.",
    summaryEn: "Care for pain, infections and situations that need prompt treatment.",
    bodyFr:
      "Rage de dent, abcès, dent cassée ou traumatisme : le cabinet s'organise pour vous recevoir rapidement et soulager la douleur.\n\nEn cas d'urgence, appelez directement le cabinet afin que nous puissions vous proposer le premier créneau possible.",
    bodyAr:
      "ألم حاد، خراج، سن مكسورة أو صدمة: تنظم العيادة استقبالك بسرعة لتخفيف الألم.\n\nفي حالة الاستعجال، اتصل مباشرة بالعيادة حتى نقترح عليك أقرب موعد ممكن.",
    bodyEn:
      "Toothache, abscess, broken tooth or trauma: the clinic will see you quickly to relieve the pain.\n\nIn an emergency, call the clinic directly so we can offer you the earliest possible slot.",
  },
  {
    slug: "radiologie",
    icon: "scan-line",
    durationMin: 15,
    featured: false,
    nameFr: "Radiologie dentaire",
    nameAr: "الأشعة السنية",
    nameEn: "Dental radiology",
    summaryFr: "Examens radiologiques dentaires pour affiner le diagnostic et planifier les soins.",
    summaryAr: "فحوصات بالأشعة لتدقيق التشخيص والتخطيط للعلاج.",
    summaryEn: "Dental X-ray examinations to refine diagnosis and plan treatment.",
    bodyFr:
      "Les examens radiologiques réalisés au cabinet permettent de voir ce qui n'est pas visible à l'œil nu : caries cachées, état des racines, niveau osseux.\n\nIls sont indispensables pour planifier précisément les soins, notamment en implantologie, en chirurgie et en orthodontie.",
    bodyAr:
      "تتيح الفحوصات بالأشعة المنجزة في العيادة رؤية ما لا يظهر بالعين المجردة: تسوسات خفية، حالة الجذور، مستوى العظم.\n\nوهي ضرورية للتخطيط الدقيق للعلاج، خاصة في زراعة الأسنان والجراحة والتقويم.",
    bodyEn:
      "X-rays taken at the clinic reveal what the eye cannot see: hidden decay, root condition and bone level.\n\nThey are essential for planning treatment precisely, especially for implants, surgery and orthodontics.",
  },
  {
    slug: "soins-preventifs",
    icon: "shield-check",
    durationMin: 30,
    featured: false,
    nameFr: "Soins préventifs",
    nameAr: "العلاجات الوقائية",
    nameEn: "Preventive care",
    summaryFr: "Consultations, détartrage et suivi régulier de votre santé bucco-dentaire.",
    summaryAr: "استشارات، إزالة الجير ومتابعة منتظمة لصحة الفم والأسنان.",
    summaryEn: "Check-ups, scaling and regular monitoring of your oral health.",
    bodyFr:
      "Prévenir vaut mieux que guérir : des contrôles réguliers permettent de détecter tôt les caries et les problèmes de gencives, avant qu'ils ne deviennent douloureux ou coûteux.\n\nSoins des caries, scellements, conseils d'hygiène adaptés aux enfants comme aux adultes.",
    bodyAr:
      "الوقاية خير من العلاج: تتيح الفحوصات المنتظمة الكشف المبكر عن التسوس ومشاكل اللثة قبل أن تصبح مؤلمة أو مكلفة.\n\nعلاج التسوس، سد الشقوق، ونصائح نظافة ملائمة للأطفال والبالغين.",
    bodyEn:
      "Prevention is better than cure: regular check-ups catch decay and gum problems early, before they become painful or costly.\n\nCavity treatment, sealants and hygiene advice adapted for children and adults.",
  },
];

const gallery = [
  { image: "/images/cases/case-01.jpg", service: "facettes", titleFr: "Réhabilitation esthétique complète", titleAr: "إعادة تأهيل تجميلي شامل", titleEn: "Full aesthetic rehabilitation" },
  { image: "/images/cases/case-02.jpg", service: "orthodontie", titleFr: "Traitement orthodontique", titleAr: "علاج تقويمي", titleEn: "Orthodontic treatment" },
  { image: "/images/cases/case-03.jpg", service: "implantologie", titleFr: "Restauration du sourire", titleAr: "استعادة الابتسامة", titleEn: "Smile restoration" },
  { image: "/images/cases/case-04.jpg", service: "implantologie", titleFr: "Remplacement de dents manquantes", titleAr: "تعويض الأسنان المفقودة", titleEn: "Replacing missing teeth" },
  { image: "/images/cases/case-05.jpg", service: "facettes", titleFr: "Sourire harmonisé", titleAr: "ابتسامة متناسقة", titleEn: "Harmonised smile" },
  { image: "/images/cases/case-06.jpg", service: "facettes", titleFr: "Prothèse céramique", titleAr: "تركيبة خزفية", titleEn: "Ceramic prosthesis" },
  { image: "/images/cases/case-07.jpg", service: "blanchiment", titleFr: "Sourire éclatant", titleAr: "ابتسامة مشرقة", titleEn: "Radiant smile" },
];

const reviews = [
  { author: "Layla M.", body: "Cabinet très propre, équipe très professionnelle et agréable. Nous avons été très bien reçus, les soins sont de très bonne qualité. Je recommande vivement ce dentiste et je reviendrai sûrement." },
  { author: "Montasser H.", body: "Franchement, super cabinet dentaire ! Toute l'équipe est accueillante, à l'écoute et vraiment rassurante. Le dentiste prend le temps d'expliquer, d'écouter et ça fait toute la différence." },
  { author: "Mohamed B.", body: "Dr. Akram Lefrarni est un chirurgien-dentiste exceptionnel ! Son professionnalisme et son attention aux détails m'ont vraiment impressionné. Je recommande fortement." },
  { author: "Ernest R.", body: "Accueil chaleureux, cabinet bien équipé et service professionnel. Les explications sont claires et les soins se passent dans de très bonnes conditions." },
  { author: "Saad A.", body: "Une équipe à l'écoute, rassurante et très professionnelle. Le cabinet inspire confiance et le suivi après les soins est appréciable." },
  { author: "Ayoub Y.", body: "Expérience très positive, prise en charge sérieuse et résultat satisfaisant. Je recommande ce cabinet pour la qualité de l'accueil et des soins." },
];

async function upsertUser(email: string, name: string, role: Role, password: string, color: string, mustChange = false) {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { user: existing, created: false };
  const user = await db.user.create({
    data: { email, name, role, color, passwordHash: await bcrypt.hash(password, 12), mustChangePassword: mustChange },
  });
  return { user, created: true };
}

function randomPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (const b of crypto.getRandomValues(new Uint8Array(12))) s += chars[b % chars.length];
  return s + "!7a";
}

async function main() {
  console.log("→ Settings & opening hours");
  await db.settings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      addressFr: "Boulevard Abdelkhalek Torres, Immeuble N° 264, 1er étage, Oujda 60000",
      addressAr: "شارع عبد الخالق الطريس، عمارة رقم 264، الطابق الأول، وجدة 60000",
      addressEn: "Boulevard Abdelkhalek Torres, Building No. 264, 1st floor, Oujda 60000",
      mapsUrl:
        "https://www.google.com/maps/place/Cabinet+Dentaire+Sp%C3%A9cialis%C3%A9+Dr.+Akram+Lefrarni+Chirurgien+Dentiste/@34.6883309,-1.9096537,17z",
      latitude: 34.6883309,
      longitude: -1.9070788,
    },
  });
  for (let d = 0; d <= 6; d++) {
    await db.openingHour.upsert({
      where: { dayOfWeek: d },
      update: {},
      create: { dayOfWeek: d, isOpen: d !== 0, openTime: "09:00", closeTime: d === 6 ? "14:00" : "18:30" },
    });
  }

  console.log("→ Services");
  for (const [i, s] of services.entries()) {
    await db.service.upsert({ where: { slug: s.slug }, update: {}, create: { ...s, position: i } });
  }

  console.log("→ Gallery");
  if ((await db.galleryCase.count()) === 0) {
    for (const [i, g] of gallery.entries()) {
      const service = await db.service.findUnique({ where: { slug: g.service } });
      await db.galleryCase.create({
        data: { image: g.image, titleFr: g.titleFr, titleAr: g.titleAr, titleEn: g.titleEn, serviceId: service?.id, position: i },
      });
    }
  }

  console.log("→ Reviews");
  if ((await db.review.count()) === 0) {
    for (const [i, r] of reviews.entries()) {
      await db.review.create({ data: { ...r, rating: 5, source: "GOOGLE", position: i } });
    }
  }

  console.log("→ Owner account");
  const ownerEmail = (process.env.SEED_OWNER_EMAIL || "owner@drakramlefrarni.com").toLowerCase();
  const ownerPassword = process.env.SEED_OWNER_PASSWORD || randomPassword();
  const owner = await upsertUser(
    ownerEmail,
    process.env.SEED_OWNER_NAME || "Dr. Akram Lefrarni",
    "OWNER",
    ownerPassword,
    "#E5322B",
    !process.env.SEED_OWNER_PASSWORD,
  );
  if (owner.created) {
    console.log("\n  ┌───────────────────────────────────────────────");
    console.log(`  │ Compte propriétaire créé`);
    console.log(`  │ E-mail       : ${ownerEmail}`);
    if (process.env.SEED_OWNER_PASSWORD) {
      console.log("  │ Mot de passe : celui défini dans SEED_OWNER_PASSWORD");
    } else {
      console.log(`  │ Mot de passe : ${ownerPassword}`);
      console.log("  │ (temporaire — à changer à la première connexion)");
    }
    console.log("  └───────────────────────────────────────────────\n");
  } else {
    console.log(`  Compte propriétaire déjà existant : ${ownerEmail}`);
  }

  if (DEMO) await seedDemo(owner.user.id);
  console.log("✓ Seed terminé");
}

async function seedDemo(ownerId: string) {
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
