import { Badge } from "@/components/ui/badge";
import { ToneBadge } from "@/components/dashboard/tone-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { getWhatsappAccount } from "@/lib/services/whatsapp-account.service";
import { ConnectWhatsappForm } from "./connect-whatsapp-form";

export default async function WhatsappSettingsPage() {
  const admin = await requireHospitalAdmin();
  const account = await getWhatsappAccount(admin.hospitalId);
  const provider = process.env.WHATSAPP_PROVIDER === "meta" ? "meta" : "mock";

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">WhatsApp Connection</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p className="flex items-center gap-2">
            Platform mode: <Badge variant="secondary">{provider === "meta" ? "Live Meta Cloud API" : "Mock / Simulator"}</Badge>
          </p>
          <p className="flex items-center gap-2">
            Connection: <ToneBadge tone={account?.status === "CONNECTED" ? "green" : "slate"}>{account?.status ?? "NOT_CONNECTED"}</ToneBadge>
          </p>
          {account?.phoneNumber && <p className="text-muted-foreground">Number: {account.phoneNumber}</p>}
          {provider === "mock" && (
            <p className="text-muted-foreground">
              The platform is running in simulator mode — test the full booking flow at{" "}
              <a href="/dev/whatsapp-simulator" className="underline">
                /dev/whatsapp-simulator
              </a>{" "}
              without any Meta account. Connect real credentials below once you have a Meta test or
              production WhatsApp number, then set WHATSAPP_PROVIDER=meta to go live.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Connect Meta WhatsApp Cloud API credentials</CardTitle>
        </CardHeader>
        <CardContent>
          <ConnectWhatsappForm account={account} />
        </CardContent>
      </Card>
    </div>
  );
}
