import type { Role } from "@prisma/client";
import {
  LayoutDashboard,
  ArrowDownCircle,
  ArrowUpCircle,
  Landmark,
  Waves,
  CalendarClock,
  CalendarCheck,
  Boxes,
  Tags,
  FileBarChart,
  Users,
  Settings,
  Building2,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  roles?: Role[];
};

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Receitas", url: "/receitas", icon: ArrowDownCircle },
  { title: "Despesas", url: "/despesas", icon: ArrowUpCircle },
  { title: "Contas Bancárias", url: "/contas-bancarias", icon: Landmark },
  { title: "Fluxo de Caixa", url: "/fluxo-caixa", icon: Waves },
  { title: "Contas a Pagar", url: "/contas-pagar", icon: CalendarClock },
  { title: "Contas a Receber", url: "/contas-receber", icon: CalendarCheck },
  { title: "Centros de Custo", url: "/centros-custo", icon: Boxes },
  { title: "Categorias", url: "/categorias", icon: Tags },
  { title: "Relatórios", url: "/relatorios", icon: FileBarChart },
  {
    title: "Instituições",
    url: "/instituicoes",
    icon: Building2,
    roles: ["ADMIN"],
  },
  { title: "Usuários", url: "/usuarios", icon: Users, roles: ["ADMIN"] },
  { title: "Configurações", url: "/configuracoes", icon: Settings },
];
