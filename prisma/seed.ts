import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin User",
      hashedPassword: adminPassword,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      name: "Regular User",
      hashedPassword: userPassword,
      role: "USER",
    },
  });

  console.log("Created users");

  // Clear existing data
  await prisma.relationship.deleteMany();
  await prisma.entity.deleteMany();

  const entities = await Promise.all([
    prisma.entity.create({ data: { name: "Sequoia Capital", type: "investor", description: "Leading venture capital firm" } }),
    prisma.entity.create({ data: { name: "Andreessen Horowitz", type: "investor", description: "Technology-focused VC firm" } }),
    prisma.entity.create({ data: { name: "Accel Partners", type: "investor", description: "Global venture capital firm" } }),
    prisma.entity.create({ data: { name: "TechCorp", type: "company", description: "AI-powered analytics platform" } }),
    prisma.entity.create({ data: { name: "DataFlow Inc", type: "company", description: "Data infrastructure company" } }),
    prisma.entity.create({ data: { name: "CloudNative Labs", type: "company", description: "Cloud-native software development" } }),
    prisma.entity.create({ data: { name: "GreenEnergy Co", type: "company", description: "Renewable energy solutions" } }),
    prisma.entity.create({ data: { name: "Growth Fund I", type: "fund", description: "Early-stage growth fund" } }),
    prisma.entity.create({ data: { name: "Tech Ventures II", type: "fund", description: "Technology-focused venture fund" } }),
    prisma.entity.create({ data: { name: "Sarah Chen", type: "person", description: "Serial entrepreneur and angel investor" } }),
  ]);

  const [sequoia, a16z, accel, techcorp, dataflow, cloudnative, greenenergy, growthFund, techVentures, sarah] = entities;
  console.log("Created", entities.length, "entities");

  const rels = await Promise.all([
    prisma.relationship.create({ data: { fromEntityId: sequoia.id, toEntityId: techcorp.id, type: "invested_in", properties: JSON.stringify({ round: "Series A", amount: "$15M" }) } }),
    prisma.relationship.create({ data: { fromEntityId: sequoia.id, toEntityId: dataflow.id, type: "invested_in", properties: JSON.stringify({ round: "Series B", amount: "$30M" }) } }),
    prisma.relationship.create({ data: { fromEntityId: a16z.id, toEntityId: cloudnative.id, type: "invested_in", properties: JSON.stringify({ round: "Series A", amount: "$20M" }) } }),
    prisma.relationship.create({ data: { fromEntityId: a16z.id, toEntityId: techcorp.id, type: "invested_in", properties: JSON.stringify({ round: "Series B", amount: "$45M" }) } }),
    prisma.relationship.create({ data: { fromEntityId: accel.id, toEntityId: greenenergy.id, type: "invested_in", properties: JSON.stringify({ round: "Seed", amount: "$5M" }) } }),
    prisma.relationship.create({ data: { fromEntityId: accel.id, toEntityId: dataflow.id, type: "invested_in", properties: JSON.stringify({ round: "Series A", amount: "$12M" }) } }),
    prisma.relationship.create({ data: { fromEntityId: growthFund.id, toEntityId: techcorp.id, type: "funded_by" } }),
    prisma.relationship.create({ data: { fromEntityId: techVentures.id, toEntityId: cloudnative.id, type: "funded_by" } }),
    prisma.relationship.create({ data: { fromEntityId: techcorp.id, toEntityId: dataflow.id, type: "partner_of" } }),
    prisma.relationship.create({ data: { fromEntityId: sarah.id, toEntityId: techcorp.id, type: "board_member" } }),
    prisma.relationship.create({ data: { fromEntityId: sarah.id, toEntityId: greenenergy.id, type: "advisor_to" } }),
    prisma.relationship.create({ data: { fromEntityId: sarah.id, toEntityId: growthFund.id, type: "partner_of" } }),
    prisma.relationship.create({ data: { fromEntityId: sequoia.id, toEntityId: growthFund.id, type: "partner_of" } }),
    prisma.relationship.create({ data: { fromEntityId: cloudnative.id, toEntityId: greenenergy.id, type: "partner_of" } }),
    prisma.relationship.create({ data: { fromEntityId: a16z.id, toEntityId: techVentures.id, type: "partner_of" } }),
  ]);

  console.log("Created", rels.length, "relationships");
  console.log("Seed completed!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
