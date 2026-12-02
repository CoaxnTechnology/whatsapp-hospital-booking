import { Building2, ShieldCheck, ShieldAlert, CalendarCheck2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getPlatformMetrics } from "@/lib/services/hospital.service";

export default async function SuperAdminOverviewPage() {
  const metrics = await getPlatformMetrics();

  const cards = [
    { label: "Total hospitals", value: metrics.totalHospitals, icon: Building2, tone: "text-primary bg-primary/10" },
    { label: "Active hospitals", value: metrics.activeHospitals, icon: ShieldCheck, tone: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400" },
    { label: "Suspended hospitals", value: metrics.suspendedHospitals, icon: ShieldAlert, tone: "text-amber-600 bg-amber-500/10 dark:text-amber-400" },
    { label: "Total appointments (all time)", value: metrics.totalAppointments, icon: CalendarCheck2, tone: "text-blue-600 bg-blue-500/10 dark:text-blue-400" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform Overview</h1>
        <p className="text-sm text-muted-foreground">A snapshot of every hospital on the platform.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="gap-2">
            <CardContent className="flex items-start justify-between px-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{c.label}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums">{c.value}</p>
              </div>
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${c.tone}`}>
                <c.icon className="size-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
