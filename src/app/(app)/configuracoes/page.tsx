import { verifySession } from "@/lib/dal";
import { ROLE_LABELS } from "@/lib/permissions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeSettings } from "./theme-settings";

export default async function SettingsPage() {
  const session = await verifySession();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Configurações</h1>
        <p className="text-muted-foreground">Preferências da conta e do sistema.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Conta</CardTitle>
          <CardDescription>Suas informações de acesso.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p><span className="text-muted-foreground">Nome:</span> {session.name}</p>
          <p><span className="text-muted-foreground">E-mail:</span> {session.email}</p>
          <p><span className="text-muted-foreground">Perfil:</span> {ROLE_LABELS[session.role]}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Aparência</CardTitle>
          <CardDescription>Escolha o tema da interface.</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeSettings />
        </CardContent>
      </Card>
    </div>
  );
}
