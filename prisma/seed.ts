import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_COST_CENTERS = [
  "Administrativo",
  "Projetos",
  "Saúde",
  "Educação",
  "Pessoal",
  "Operacional",
  "Outros",
];

const DEFAULT_REVENUE_CATEGORIES = [
  { name: "Doações", icon: "Heart", color: "#22c55e" },
  { name: "Mensalidades", icon: "Wallet", color: "#3b82f6" },
  { name: "Convênios", icon: "Handshake", color: "#a855f7" },
  { name: "Eventos", icon: "PartyPopper", color: "#f59e0b" },
  { name: "Outras Receitas", icon: "PlusCircle", color: "#64748b" },
];

const DEFAULT_EXPENSE_CATEGORIES = [
  { name: "Folha de Pagamento", icon: "Users", color: "#ef4444" },
  { name: "Fornecedores", icon: "Truck", color: "#f97316" },
  { name: "Aluguel", icon: "Building2", color: "#eab308" },
  { name: "Utilidades", icon: "Zap", color: "#06b6d4" },
  { name: "Manutenção", icon: "Wrench", color: "#8b5cf6" },
  { name: "Impostos e Taxas", icon: "Receipt", color: "#ec4899" },
  { name: "Outras Despesas", icon: "MinusCircle", color: "#64748b" },
];

async function main() {
  const institutionsData = [
    {
      name: "Instituição 01",
      cnpj: "11.111.111/0001-11",
      address: "Rua Principal, 100 - Centro",
      responsavel: "Responsável 01",
    },
    {
      name: "Instituição 02",
      cnpj: "22.222.222/0001-22",
      address: "Av. Secundária, 200 - Centro",
      responsavel: "Responsável 02",
    },
    {
      name: "Instituição 03",
      cnpj: "33.333.333/0001-33",
      address: "Rua Terciária, 300 - Centro",
      responsavel: "Responsável 03",
    },
  ];

  const institutions = [];
  for (const data of institutionsData) {
    const institution = await prisma.institution.upsert({
      where: { cnpj: data.cnpj },
      update: {},
      create: data,
    });
    institutions.push(institution);
  }

  for (const institution of institutions) {
    const existingCostCenters = await prisma.costCenter.count({
      where: { institutionId: institution.id },
    });
    if (existingCostCenters === 0) {
      await prisma.costCenter.createMany({
        data: DEFAULT_COST_CENTERS.map((name) => ({
          name,
          institutionId: institution.id,
        })),
      });
    }

    const existingCategories = await prisma.category.count({
      where: { institutionId: institution.id },
    });
    if (existingCategories === 0) {
      await prisma.category.createMany({
        data: [
          ...DEFAULT_REVENUE_CATEGORIES.map((c) => ({
            ...c,
            type: "RECEITA" as const,
            institutionId: institution.id,
          })),
          ...DEFAULT_EXPENSE_CATEGORIES.map((c) => ({
            ...c,
            type: "DESPESA" as const,
            institutionId: institution.id,
          })),
        ],
      });
    }

    const existingAccounts = await prisma.bankAccount.count({
      where: { institutionId: institution.id },
    });
    if (existingAccounts === 0) {
      await prisma.bankAccount.create({
        data: {
          institutionId: institution.id,
          bank: "Banco do Brasil",
          agencia: "0001",
          conta: "12345-6",
          pix: data_pix(institution.name),
          saldoInicial: 10000,
          saldoAtual: 10000,
        },
      });
    }
  }

  function data_pix(name: string) {
    return `${name.toLowerCase().replace(/\s+/g, "-")}@pix.org`;
  }

  const adminEmail = "acllima441@gmail.com";
  const adminPassword = "Admin@123";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Administrador",
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
      institutionId: null,
    },
  });

  console.log("Seed concluído.");
  console.log(`Login admin: ${adminEmail} / senha: ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
