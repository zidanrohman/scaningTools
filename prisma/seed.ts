import { hash } from "@node-rs/argon2";
import {
  PrismaClient,
  type Employee,
  type Tool,
  type ToolCondition,
} from "@prisma/client";
import { randomCode } from "../src/lib/code-generator";

// TYPE type Employee, type Tool, type ToolCondition

const prisma = new PrismaClient();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000);

async function main(): Promise<void> {
  const adminPass = process.env.SEED_ADMIN_PASSWORD ?? "GantiPasswordIni123!";
  const admin = await prisma.user.upsert({
    where: { username: process.env.SEED_ADMIN_USERNAME ?? "admin" },
    update: {},
    create: {
      name: "Administrator",
      username: process.env.SEED_ADMIN_USERNAME ?? "admin",
      passwordHash: await hash(adminPass),
      role: "ADMIN",
    },
  });
  const staff = await prisma.user.upsert({
    where: { username: "petugas" },
    update: {},
    create: {
      name: "Petugas Gudang",
      username: "petugas",
      passwordHash: await hash("Petugas123!"),
      role: "STAFF",
    },
  });

  if ((await prisma.employee.count()) > 0) {
    console.log("Data contoh sudah ada, seed data contoh dilewati.");
    return;
  }

  const empData = [
    ["Budi Santoso", "Produksi", "Operator"],
    ["Siti Rahma", "Produksi", "Operator"],
    ["Agus Wijaya", "Maintenance", "Teknisi"],
    ["Dewi Lestari", "Maintenance", "Teknisi"],
    ["Rizky Pratama", "Gudang", "Staf Gudang"],
    ["Yuni Kartika", "Gudang", "Staf Gudang"],
    ["Andi Firmansyah", "QC", "Inspektur"],
    ["Rina Marlina", "QC", "Inspektur"],
    ["Hendra Gunawan", "Produksi", "Supervisor"],
    ["Fitri Handayani", "Engineering", "Engineer"],
  ];
  const used = new Set<string>();
  const uniq = (k: "EMPLOYEE" | "TOOL") => {
    let c = randomCode(k);
    while (used.has(c)) c = randomCode(k);
    used.add(c);
    return c;
  };

  const employees: Employee[] = [];
  for (const [name, department, position] of empData) {
    employees.push(
      await prisma.employee.create({
        data: { code: uniq("EMPLOYEE"), name, department, position },
      }),
    );
  }
  // 1 karyawan nonaktif untuk uji
  await prisma.employee.create({
    data: {
      code: uniq("EMPLOYEE"),
      name: "Eko Nonaktif",
      department: "Produksi",
      position: "Operator",
      isActive: false,
    },
  });

  const toolData: [string, string, string, string, string, ToolCondition][] = [
    ["Bor Listrik", "Bor", "Bosch", "GSB 550", "Rak A1", "GOOD"],
    ["Bor Listrik", "Bor", "Makita", "HP1630", "Rak A1", "GOOD"],
    ["Gerinda Tangan", "Gerinda", "Makita", "9553B", "Rak A2", "GOOD"],
    ["Gerinda Tangan", "Gerinda", "Bosch", "GWS 060", "Rak A2", "GOOD"],
    ["Kunci Torsi", "Kunci", "Tekiro", "AU-TW", "Rak B1", "GOOD"],
    ["Set Kunci Pas", "Kunci", "Krisbow", "KW0102", "Rak B1", "GOOD"],
    ["Multimeter Digital", "Ukur", "Fluke", "117", "Lemari C1", "GOOD"],
    ["Jangka Sorong", "Ukur", "Mitutoyo", "500-196", "Lemari C1", "GOOD"],
    ["Obeng Set", "Obeng", "Tekiro", "SD-12", "Rak B2", "GOOD"],
    ["Tang Kombinasi", "Tang", "Krisbow", "KW0100", "Rak B2", "GOOD"],
    ["Mesin Las Inverter", "Las", "Lakoni", "Base 200", "Rak D1", "GOOD"],
    ["Heat Gun", "Pemanas", "Bosch", "GHG 500", "Rak D2", "GOOD"],
    ["Bor Impact", "Bor", "DeWalt", "DCD796", "Rak A1", "MAINTENANCE"],
    ["Gerinda Meja", "Gerinda", "Krisbow", "KW1500", "Rak A3", "DAMAGED"],
    [
      "Kompresor Mini",
      "Pneumatik",
      "Ingco",
      "AC25",
      "Rak D3",
      "AWAITING_REPLACEMENT",
    ],
  ];
  const tools: Tool[] = [];
  for (const [name, category, brand, model, location, condition] of toolData) {
    const t = await prisma.tool.create({
      data: {
        code: uniq("TOOL"),
        name,
        category,
        brand,
        model,
        location,
        condition,
      },
    });
    tools.push(t);
    if (condition !== "GOOD") {
      await prisma.toolConditionLog.create({
        data: {
          toolId: t.id,
          toCondition: condition,
          note: "Data awal (seed)",
          source: "SYSTEM",
          changedById: admin.id,
        },
      });
    }
  }

  // Loan aktif: satu melewati 24 jam, satu baru
  const loan = (toolIdx: number, empIdx: number, h: number) =>
    prisma.$transaction([
      prisma.toolLoan.create({
        data: {
          toolId: tools[toolIdx].id,
          employeeId: employees[empIdx].id,
          processedById: staff.id,
          borrowedAt: hoursAgo(h),
        },
      }),
      prisma.tool.update({
        where: { id: tools[toolIdx].id },
        data: { status: "BORROWED" },
      }),
    ]);
  await loan(0, 0, 30); // > 24 jam -> merah
  await loan(2, 2, 3);
  await loan(6, 6, 26); // > 24 jam -> merah

  // Loan selesai: dipinjam Siti, dikembalikan Budi (returnedByOther)
  await prisma.toolLoan.create({
    data: {
      toolId: tools[4].id,
      employeeId: employees[1].id,
      processedById: staff.id,
      borrowedAt: hoursAgo(50),
      returnedAt: hoursAgo(48),
      returnedByEmployeeId: employees[0].id,
      returnedProcessedById: staff.id,
      returnedByOther: true,
      conditionOnReturn: "GOOD",
    },
  });

  console.log(
    `Seed selesai. Admin: ${admin.username} / (SEED_ADMIN_PASSWORD). Petugas: petugas / Petugas123!`,
  );
}

main().finally(() => prisma.$disconnect());
