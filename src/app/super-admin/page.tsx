import { format, parseISO } from "date-fns";
import {
  Building2,
  ShieldCheck,
  ShieldAlert,
  CalendarCheck2,
  Stethoscope,
  Users,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getPlatformMetrics,
  getPlatformAppointmentTrend,
  getTopHospitalsByAppointments,
} from "@/lib/services/hospital.service";
import { StatCard } from "@/components/dashboard/stat-card";
import { TrendChart, RankedBarChart } from "@/components/dashboard/charts";

export default async function SuperAdminOverviewPage() {
  const [metrics, trend, topHospitals] = await Promise.all([
    getPlatformMetrics(),
    getPlatformAppointmentTrend(14),
    getTopHospitalsByAppointments(5),
  ]);

  const trendChartData = trend.map((t) => ({ label: format(parseISO(t.date), "d MMM"), count: t.count }));
  const topHospitalsData = topHospitals.map((h) => ({ name: h.name, count: h.count }));

  const cards = [
    { label: "Total hospitals", value: metrics.totalHospitals, icon: <Building2 className="size-5" />, tone: "primary" as const },
    { label: "Active hospitals", value: metrics.activeHospitals, icon: <ShieldCheck className="size-5" />, tone: "green" as const },
    { label: "Suspended hospitals", value: metrics.suspendedHospitals, icon: <ShieldAlert className="size-5" />, tone: "amber" as const },
    { label: "New this month", value: metrics.hospitalsThisMonth, icon: <Sparkles className="size-5" />, tone: "violet" as const },
    { label: "Total doctors", value: metrics.totalDoctors, icon: <Stethoscope className="size-5" />, tone: "cyan" as const },
    { label: "Total patients", value: metrics.totalPatients, icon: <Users className="size-5" />, tone: "rose" as const },
    { label: "Appointments (all time)", value: metrics.totalAppointments, icon: <CalendarCheck2 className="size-5" />, tone: "blue" as const },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-gradient-to-br from-primary/[0.06] to-transparent px-4 py-4 ring-1 ring-foreground/5 sm:px-5 dark:from-primary/[0.12]">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Platform Overview</h1>
        <p className="text-sm text-muted-foreground">A snapshot of every hospital on the platform.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {cards.map((c, i) => (
          <StatCard key={c.label} label={c.label} value={c.value} icon={c.icon} tone={c.tone} index={i} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Platform appointments — last 14 days</CardTitle>
          </CardHeader>
          <CardContent>
            <TrendChart data={trendChartData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top hospitals by appointment volume</CardTitle>
          </CardHeader>
          <CardContent>
            {topHospitalsData.length > 0 ? (
              <RankedBarChart data={topHospitalsData} />
            ) : (
              <p className="py-10 text-center text-sm text-muted-foreground">No appointment data yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
