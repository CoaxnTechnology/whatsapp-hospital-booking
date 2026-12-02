"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { MoreHorizontal, UserCheck, CheckCircle2, UserX, CalendarClock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { AppointmentStatus } from "@/generated/prisma/enums";
import { zonedTimeToUtc } from "@/lib/timezone";
import { updateAppointmentStatusAction, cancelAppointmentAction } from "./actions";
import { RescheduleDialog } from "./reschedule-dialog";

function IconAction({
  label,
  onClick,
  disabled,
  children,
  destructive,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  destructive?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className={destructive ? "text-destructive hover:bg-destructive/10 hover:text-destructive" : ""}
            disabled={disabled}
            onClick={onClick}
            aria-label={label}
          >
            {children}
          </Button>
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function AppointmentRowActions({
  appointmentId,
  doctorId,
  status,
  currentDate,
  currentStartTime,
  hospitalTimezone,
}: {
  appointmentId: string;
  doctorId: string;
  status: AppointmentStatus;
  currentDate: string;
  currentStartTime: string;
  hospitalTimezone: string;
}) {
  const [pending, startTransition] = useTransition();
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const isFinal = status === "CANCELLED" || status === "COMPLETED";

  // Mirrors the server-side slotStartDateTime() check in appointment.service.ts:
  // Arrived/Completed/No-show only make sense once the slot has actually
  // begun, evaluated in the hospital's own timezone (not the browser's).
  const startsAt = zonedTimeToUtc(currentDate, currentStartTime, hospitalTimezone);
  const hasStarted = new Date() >= startsAt;
  const notDueLabel = `Available from ${startsAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZone: hospitalTimezone })}`;

  function setStatus(next: AppointmentStatus, label: string) {
    startTransition(async () => {
      try {
        await updateAppointmentStatusAction(appointmentId, next);
        toast.success(label);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not update status");
      }
    });
  }

  if (isFinal) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  return (
    <>
      <div className="flex items-center justify-end gap-0.5">
        {status !== "ARRIVED" && (
          <IconAction
            label={hasStarted ? "Mark arrived" : notDueLabel}
            disabled={pending || !hasStarted}
            onClick={() => setStatus("ARRIVED", "Marked arrived")}
          >
            <UserCheck className="size-4" />
          </IconAction>
        )}
        <IconAction
          label={hasStarted ? "Mark completed" : notDueLabel}
          disabled={pending || !hasStarted}
          onClick={() => setStatus("COMPLETED", "Marked completed")}
        >
          <CheckCircle2 className="size-4" />
        </IconAction>
        <IconAction label="Reschedule" disabled={pending} onClick={() => setRescheduleOpen(true)}>
          <CalendarClock className="size-4" />
        </IconAction>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" disabled={pending} aria-label="More actions">
                <MoreHorizontal className="size-4" />
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              disabled={!hasStarted}
              onClick={() => setStatus("NO_SHOW", "Marked no-show")}
            >
              <UserX className="size-4" />
              Mark No-show{!hasStarted ? ` (${notDueLabel})` : ""}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => setCancelOpen(true)}>
              <XCircle className="size-4" />
              Cancel appointment
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <RescheduleDialog
        open={rescheduleOpen}
        onOpenChange={setRescheduleOpen}
        appointmentId={appointmentId}
        doctorId={doctorId}
        currentDate={currentDate}
        currentStartTime={currentStartTime}
      />

      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this appointment?</AlertDialogTitle>
            <AlertDialogDescription>
              This frees the slot for other patients. This can&apos;t be undone from here.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                startTransition(async () => {
                  try {
                    await cancelAppointmentAction(appointmentId);
                    toast.success("Appointment cancelled");
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Could not cancel appointment");
                  }
                })
              }
            >
              Yes, cancel
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
