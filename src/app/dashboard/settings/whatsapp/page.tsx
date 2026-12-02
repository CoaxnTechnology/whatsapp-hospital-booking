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
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">WhatsApp Connection</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Connect Meta WhatsApp Cloud API credentials</CardTitle>
          </CardHeader>
          <CardContent>
            <ConnectWhatsappForm account={account} />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="text-base">Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Platform mode</span>
              <Badge variant="secondary">{provider === "meta" ? "Live Meta Cloud API" : "Mock / Simulator"}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Connection</span>
              <ToneBadge tone={account?.status === "CONNECTED" ? "green" : "slate"}>
                {account?.status ?? "NOT_CONNECTED"}
              </ToneBadge>
            </div>
            {account?.phoneNumber && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Number</span>
                <span className="font-medium">{account.phoneNumber}</span>
              </div>
            )}
            {provider === "mock" && (
              <p className="border-t pt-3 text-muted-foreground">
                The platform is running in simulator mode — test the full booking flow at{" "}
                <a href="/dev/whatsapp-simulator" className="underline">
                  /dev/whatsapp-simulator
                </a>{" "}
                without any Meta account. Connect real credentials, then set
                WHATSAPP_PROVIDER=meta to go live.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
