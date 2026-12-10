import { NextRequest, NextResponse } from "next/server";
import { requireMobileHospitalStaff } from "@/lib/auth/mobile";
import { errorResponse } from "@/app/api/mobile/_lib/respond";
import { getDashboardSummary, listAppointments, getAppointmentTrend } from "@/lib/services/appointment.service";
import { listActiveDoctors } from "@/lib/services/doctor.service";
import { listPatients } from "@/lib/services/patient.service";
import { getHospitalById } from "@/lib/services/hospital.service";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysKey(key: string, days: number) {
  const d = new Date(`${key}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  try {
    const staff = await requireMobileHospitalStaff(req);
    const today = todayKey();
    const weekEnd = addDaysKey(today, 6);

    const [summary, todaysAppointments, thisWeek, activeDoctors, patients, trend, hospital] = await Promise.all([
      getDashboardSummary(staff.hospitalId, today),
      listAppointments(staff.hospitalId, { date: today }),
      listAppointments(staff.hospitalId, { dateFrom: today, dateTo: weekEnd }),
      listActiveDoctors(staff.hospitalId),
      listPatients(staff.hospitalId),
      getAppointmentTrend(staff.hospitalId, 14),
      getHospitalById(staff.hospitalId),
    ]);

    return NextResponse.json({
      summary,
      todaysAppointments,
      thisWeekCount: thisWeek.length,
      activeDoctorsCount: activeDoctors.length,
      totalPatientsCount: patients.length,
      trend,
      hospitalName: hospital?.name ?? staff.hospitalName,
      logoUrl: hospital?.logoUrl ?? null,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
