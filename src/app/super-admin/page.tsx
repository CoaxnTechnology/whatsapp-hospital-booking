import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPlatformMetrics } from "@/lib/services/hospital.service";

export default async function SuperAdminOverviewPage() {
  const metrics = await getPlatformMetrics();

  const cards = [
    { label: "Total hospitals", value: metrics.totalHospitals },
    { label: "Active hospitals", value: metrics.activeHospitals },
    { label: "Suspended hospitals", value: metrics.suspendedHospitals },
    { label: "Total appointments (all time)", value: metrics.totalAppointments },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Platform Overview</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{c.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
