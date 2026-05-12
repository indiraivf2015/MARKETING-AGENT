import "../src/config/bootstrap-database-url";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CENTRES = [
  { name: "Andheri", city: "Mumbai", state: "Maharashtra", address: "Andheri West, Mumbai" },
  { name: "Bandra", city: "Mumbai", state: "Maharashtra", address: "Bandra West, Mumbai" },
  { name: "Koramangala", city: "Bangalore", state: "Karnataka", address: "Koramangala, Bangalore" },
  { name: "Indiranagar", city: "Bangalore", state: "Karnataka", address: "Indiranagar, Bangalore" },
  { name: "South Ex", city: "Delhi", state: "Delhi", address: "South Extension, New Delhi" },
  { name: "Dwarka", city: "Delhi", state: "Delhi", address: "Sector 10 Dwarka, New Delhi" },
  { name: "Banjara Hills", city: "Hyderabad", state: "Telangana", address: "Banjara Hills, Hyderabad" },
  { name: "Madhapur", city: "Hyderabad", state: "Telangana", address: "Madhapur, Hyderabad" },
  { name: "Nungambakkam", city: "Chennai", state: "Tamil Nadu", address: "Nungambakkam, Chennai" },
  { name: "Aundh", city: "Pune", state: "Maharashtra", address: "Aundh, Pune" },
  { name: "Salt Lake", city: "Kolkata", state: "West Bengal", address: "Salt Lake Sector V, Kolkata" },
  { name: "Vastrapur", city: "Ahmedabad", state: "Gujarat", address: "Vastrapur, Ahmedabad" },
];

const DOCTORS = [
  { name: "Dr. Priya Selvaraj", specialties: ["pcos", "endometriosis"], languages: ["english", "tamil"] },
  { name: "Dr. Aarti Sharma", specialties: ["male_factor", "icsi"], languages: ["hindi", "english"] },
  { name: "Dr. Nisha Mehta", specialties: ["recurrent_loss"], languages: ["hindi", "english", "marathi"] },
  { name: "Dr. Rajesh Iyer", specialties: ["male_factor"], languages: ["english", "tamil"] },
  { name: "Dr. Sunita Verma", specialties: ["pcos", "fertility_preservation"], languages: ["hindi", "english"] },
  { name: "Dr. Karan Kapoor", specialties: ["ivf", "iui"], languages: ["hindi", "english", "punjabi"] },
];

const FIRST_NAMES = ["Priya", "Anjali", "Pooja", "Meera", "Aarti", "Kavya", "Riya", "Sneha", "Divya", "Tanya", "Neha", "Shruti", "Aditi", "Anushka", "Kritika"];
const LAST_NAMES = ["Sharma", "Patel", "Singh", "Kumar", "Gupta", "Reddy", "Iyer", "Mehta", "Joshi", "Nair", "Desai", "Kapoor", "Verma"];

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

async function main() {
  console.log("🌱 Seeding...");

  // Admin user
  const adminPw = process.env.ADMIN_PASSWORD || "changeme";
  await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || "admin@indiraivf.in" },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || "admin@indiraivf.in",
      name: "Saurav K.",
      passwordHash: await bcrypt.hash(adminPw, 10),
      role: "ADMIN",
    },
  });
  console.log("✅ Admin user");

  // Centres
  const createdCentres = [];
  for (const c of CENTRES) {
    const centre = await prisma.centre.create({ data: c });
    createdCentres.push(centre);
  }
  console.log(`✅ ${CENTRES.length} centres`);

  // Doctors — assign each to a random centre
  for (const d of DOCTORS) {
    const centre = rand(createdCentres);
    await prisma.doctor.create({
      data: { ...d, centreId: centre.id },
    });
  }
  console.log(`✅ ${DOCTORS.length} doctors`);

  // Sample campaign
  const camp = await prisma.campaign.create({
    data: {
      name: "Mumbai Spring 2026 — IG Reels (seed)",
      channel: "META_INSTAGRAM",
      status: "ACTIVE",
      budgetInr: 75000,
      spendInr: 48230,
      impressions: 284100,
      clicks: 4892,
      leadsCount: 312,
      startDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    },
  });

  // 50 sample leads
  const states = ["NEW", "QUALIFIED", "APPOINTMENT_BOOKED", "CONFIRMED", "ATTENDED", "NURTURE"];
  const sources = ["META_INSTAGRAM", "META_FACEBOOK", "WEBSITE_FORM", "GOOGLE_SEARCH"];
  for (let i = 0; i < 50; i++) {
    const fn = rand(FIRST_NAMES);
    const ln = rand(LAST_NAMES);
    const c = rand(CENTRES);
    await prisma.lead.create({
      data: {
        fullName: `${fn} ${ln}`,
        phoneE164: `+91${7000000000 + i * 13 + Math.floor(Math.random() * 9999)}`,
        email: Math.random() > 0.4 ? `${fn.toLowerCase()}.${ln.toLowerCase()}@example.com` : null,
        city: c.city,
        state: c.state,
        preferredLanguage: Math.random() > 0.5 ? "hi" : "en",
        source: rand(sources) as any,
        campaignId: camp.id,
        state_: rand(states) as any,
        score: Math.floor(Math.random() * 60 + 30),
        consentCall: true,
        consentWhatsapp: true,
        consentSms: true,
        consentEmail: true,
        formAnswers: {
          "Trying since": rand(["1 year", "2 years", "3+ years"]),
          "Age range": rand(["25-30", "30-35", "35-40"]),
        },
      },
    });
  }
  console.log("✅ 50 sample leads");

  // Sample research report
  const report = await prisma.researchReport.create({
    data: {
      title: "Week 19 — Fertility Market Pulse (seed)",
      executiveSummary:
        "Search volume for 'IVF cost' rose 24% week-over-week in Tier-2 cities; competitor IG engagement shifting toward couple-narrative reels. Recommend reallocating ₹40K from FB static ads to IG reels production targeting Tier-2 audience.",
      marketTemp: [
        "Couple-narrative video format dominant high-engagement type this week",
        "Tier-2 city search volume up 24% — Indore, Surat, Nagpur leading",
        "Educational long-form on YouTube under-served by Indian fertility brands",
      ],
      competitorMoves: [
        { competitor: "Cloudnine", observation: "Launched 'IVF Journey' IG series — 5 reels, avg 180K views" },
        { competitor: "Apollo Fertility", observation: "Aggressive Google Search bidding on 'IVF cost' keywords" },
      ],
      audienceSignals: [
        "Cost transparency — patients explicitly asking for upfront pricing",
        "Time pressure (age 35+) recurring concern in 2-year-plus TTC segment",
      ],
      contentGaps: ["Hindi-language explainer content for Tier-2 patients"],
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });

  await prisma.opportunity.createMany({
    data: [
      {
        reportId: report.id,
        title: "Couple-narrative IG Reels — Tier-2 Hindi belt",
        audience: "Couples 28-38, Tier-2 cities, Hindi+regional",
        channels: ["META_INSTAGRAM", "META_FACEBOOK"],
        budgetMinInr: 80000,
        budgetMaxInr: 120000,
        expectedOutcome: "350-500 leads, ₹220-280 CPL",
        confidence: 0.84,
      },
      {
        reportId: report.id,
        title: "Cost transparency landing page + Google Search",
        audience: "High-intent searchers querying cost terms, Metro cities",
        channels: ["GOOGLE_SEARCH", "WEBSITE"],
        budgetMinInr: 60000,
        budgetMaxInr: 100000,
        expectedOutcome: "180-250 leads, higher qualification rate",
        confidence: 0.78,
      },
    ],
  });
  console.log("✅ 1 research report + 2 opportunities");

  // Compliance template registry
  await prisma.complianceTemplate.createMany({
    data: [
      { name: "appointment_confirmation_v3", channel: "WHATSAPP", bodyTemplate: "Hi {{name}}, your appointment at {{centre}} on {{datetime}} is confirmed.", variables: ["name", "centre", "datetime"], approved: true, approvedAt: new Date() },
      { name: "reminder_24h", channel: "WHATSAPP", bodyTemplate: "Reminder: appointment tomorrow at {{time}}, {{centre}}.", variables: ["time", "centre"], approved: true, approvedAt: new Date() },
      { name: "appointment_reminder_dlt", channel: "SMS", bodyTemplate: "Indira IVF: reminder for {{date}} {{time}} at {{centre}}", variables: ["date", "time", "centre"], dltTeId: "TEMPLATE_TE_ID_PLACEHOLDER", approved: false },
    ],
  });
  console.log("✅ 3 compliance templates");

  console.log("\n🎉 Seed complete!");
  console.log(`\n   Login: ${process.env.ADMIN_EMAIL || "admin@indiraivf.in"} / ${adminPw}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
