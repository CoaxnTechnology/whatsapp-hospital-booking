import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listWhatsappConnections } from "@/lib/services/hospital.service";

export default async function WhatsappMonitoringPage() {
  const connections = await listWhatsappConnections();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">WhatsApp Monitoring</h1>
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
            <TableHead>Messages processed</TableHead>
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
                <Badge variant={c.whatsappAccount?.status === "CONNECTED" ? "default" : "secondary"}>
                  {c.whatsappAccount?.status ?? "NOT_CONNECTED"}
                </Badge>
              </TableCell>
              <TableCell>{c.whatsappAccount?.phoneNumber ?? "—"}</TableCell>
              <TableCell>
                {c.whatsappAccount?.lastConnectedAt
                  ? new Date(c.whatsappAccount.lastConnectedAt).toLocaleString()
                  : "—"}
              </TableCell>
              <TableCell>{c.messageCount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
