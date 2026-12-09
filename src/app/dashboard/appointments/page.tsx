import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Plus, CalendarRange, MessageCircle, UserPen, Stethoscope, CalendarX2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { requireHospitalStaff } from "@/lib/auth/rbac";
import { listAppointmentsPaginated } from "@/lib/services/appointment.service";
import { listDoctors } from "@/lib/services/doctor.service";
import { getHospitalById } from "@/lib/services/hospital.service";
import { AppointmentStatusBadge } from "@/components/dashboard/appointment-status-badge";
import { AutoRefresh } from "@/components/dashboard/auto-refresh";
import { Pagination } from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import { AppointmentRowActions } from "./appointment-row-actions";
import { AppointmentFilters } from "./appointment-filters";

const PAGE_SIZE = 20;

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function formatDateTime(date: Date, startTime: string) {
  // `date` only carries a date (time lives in `startTime`); format it as the
  // UTC date-key it represents, not the server's local timezone, to match
  // the rest of the app's date handling.
  return `${format(parseISO(date.toISOString().slice(0, 10)), "EEE, dd MMM")} · ${startTime}`;
}

const SOURCE_META = {
  WHATSAPP: { label: "WhatsApp", icon: MessageCircle, tone: "text-emerald-600 dark:text-emerald-400" },
  MANUAL: { label: "Manual", icon: UserPen, tone: "text-blue-600 dark:text-blue-400" },
} as const;

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const staff = await requireHospitalStaff();
  const sp = await searchParams;

  const range = sp.range ?? "last7";
  let date: string | undefined;
  let dateFrom: string | undefined;
  let dateTo: string | undefined;

  if (range === "today") date = todayKey();
  else if (range === "tomorrow") {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    date = d.toISOString().slice(0, 10);
  } else if (range === "last7") {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 6);
    dateFrom = start.toISOString().slice(0, 10);
    dateTo = end.toISOString().slice(0, 10);
  } else if (range === "custom") {
    dateFrom = sp.from;
    dateTo = sp.to;
  }
  // range === "all" leaves date/dateFrom/dateTo all undefined

  const page = Math.max(1, Number(sp.page) || 1);

  const [{ items: appointments, total }, doctors, hospital] = await Promise.all([
    listAppointmentsPaginated(
      staff.hospitalId,
      {
        date,
        dateFrom,
        dateTo,
        doctorId: sp.doctorId || undefined,
        status: (sp.status as never) || undefined,
        search: sp.search || undefined,
      },
      { page, pageSize: PAGE_SIZE },
    ),
    listDoctors(staff.hospitalId),
    getHospitalById(staff.hospitalId),
  ]);
  const hospitalTimezone = hospital?.timezone ?? "UTC";

  return (
    <div className="space-y-6">
      <AutoRefresh intervalMs={8000} />
      <div className="flex flex-col items-stretch gap-4 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <CalendarRange className="size-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Appointments</h1>
            <p className="text-sm text-muted-foreground">
              {total} appointment{total === 1 ? "" : "s"} matching these filters
            </p>
          </div>
        </div>
        <Button
          size="lg"
          className="w-full sm:w-auto"
          render={
            <Link href="/dashboard/appointments/new">
              <Plus className="size-4" />
              New Appointment
            </Link>
          }
        />
      </div>

      <div className="rounded-xl border bg-card p-3">
        <AppointmentFilters doctors={doctors.map((d) => ({ id: d.id, name: d.name }))} />
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Booking</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Date &amp; time</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.map((a) => {
              const source = SOURCE_META[a.source];
              const SourceIcon = source.icon;
              return (
                <TableRow key={a.id}>
                  <TableCell>
                    <span className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
                      {a.bookingReference}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div>
                        <Link href={`/dashboard/patients/${a.patientId}`} className="font-medium hover:underline">
                          {a.patient.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">{a.patient.mobileNumber}</p>
                      </div>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <a
                              href={`https://wa.me/${a.patient.mobileNumber.replace(/\D/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Message on WhatsApp"
                              className="flex size-7 shrink-0 items-center justify-center rounded-md text-emerald-600 transition-colors hover:bg-emerald-500/10 dark:text-emerald-400"
                            >
                              <MessageCircle className="size-4" />
                            </a>
                          }
                        />
                        <TooltipContent>Message on WhatsApp</TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1.5">
                      <Stethoscope className="size-3.5 shrink-0 text-muted-foreground" />
                      {a.doctor.name}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDateTime(a.date, a.startTime)}</TableCell>
                  <TableCell>
                    <span className={cn("flex items-center gap-1.5 text-sm", source.tone)}>
                      <SourceIcon className="size-3.5 shrink-0" />
                      {source.label}
                    </span>
                  </TableCell>
                  <TableCell>
                    <AppointmentStatusBadge status={a.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <AppointmentRowActions
                      appointmentId={a.id}
                      doctorId={a.doctorId}
                      status={a.status}
                      currentDate={a.date.toISOString().slice(0, 10)}
                      currentStartTime={a.startTime}
                      hospitalTimezone={hospitalTimezone}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
            {appointments.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="h-40 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <CalendarX2 className="size-8 opacity-50" />
                    <p className="text-sm">No appointments match these filters.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} />
    </div>
  );
}
