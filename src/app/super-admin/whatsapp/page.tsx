import { MessageCircle, Phone, Clock } from "lucide-react";
import { ToneBadge } from "@/components/dashboard/tone-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listWhatsappConnections } from "@/lib/services/hospital.service";
import { AutoRefresh } from "@/components/dashboard/auto-refresh";

const SUBSCRIPTION_TONE = {
  TRIAL: "blue",
  ACTIVE: "green",
  SUSPENDED: "rose",
} as const;

export default async function WhatsappMonitoringPage() {
  const connections = await listWhatsappConnections();

  return (
    <div className="space-y-6">
      <AutoRefresh intervalMs={20000} />
      <div className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <MessageCircle className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">WhatsApp Monitoring</h1>
          <p className="text-sm text-muted-foreground">
            Connection status and message volume across every hospital on the platform.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hospital</TableHead>
              <TableHead>Subscription</TableHead>
              <TableHead>WhatsApp status</TableHead>
              <TableHead>Phone number</TableHead>
              <TableHead>Last connected</TableHead>
              <TableHead className="text-right">Messages processed</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {connections.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell>
                  <ToneBadge tone={SUBSCRIPTION_TONE[c.subscriptionStatus as keyof typeof SUBSCRIPTION_TONE] ?? "slate"}>
                    {c.subscriptionStatus}
                  </ToneBadge>
                </TableCell>
                <TableCell>
                  <ToneBadge tone={c.whatsappAccount?.status === "CONNECTED" ? "green" : "slate"}>
                    {c.whatsappAccount?.status ?? "NOT_CONNECTED"}
                  </ToneBadge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {c.whatsappAccount?.phoneNumber ? (
                    <span className="flex items-center gap-1.5">
                      <Phone className="size-3.5 shrink-0" />
                      {c.whatsappAccount.phoneNumber}
                    </span>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {c.whatsappAccount?.lastConnectedAt ? (
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-3.5 shrink-0" />
                      {new Date(c.whatsappAccount.lastConnectedAt).toLocaleString()}
                    </span>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums">{c.messageCount}</TableCell>
              </TableRow>
            ))}
            {connections.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No hospitals yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
