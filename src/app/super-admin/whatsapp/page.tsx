import { Badge } from "@/components/ui/badge";
import { ToneBadge } from "@/components/dashboard/tone-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listWhatsappConnections } from "@/lib/services/hospital.service";

export default async function WhatsappMonitoringPage() {
  const connections = await listWhatsappConnections();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">WhatsApp Monitoring</h1>
        <p className="text-sm text-muted-foreground">
          Connection status and message volume across every hospital on the platform.
        </p>
      </div>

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
                <Badge variant="secondary">{c.subscriptionStatus}</Badge>
              </TableCell>
              <TableCell>
                <ToneBadge tone={c.whatsappAccount?.status === "CONNECTED" ? "green" : "slate"}>
                  {c.whatsappAccount?.status ?? "NOT_CONNECTED"}
                </ToneBadge>
              </TableCell>
              <TableCell className="text-muted-foreground">{c.whatsappAccount?.phoneNumber ?? "—"}</TableCell>
              <TableCell className="text-muted-foreground">
                {c.whatsappAccount?.lastConnectedAt
                  ? new Date(c.whatsappAccount.lastConnectedAt).toLocaleString()
                  : "—"}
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
  );
}
