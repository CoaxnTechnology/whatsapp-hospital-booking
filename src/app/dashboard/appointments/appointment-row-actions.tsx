"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { updateAppointmentStatusAction, cancelAppointmentAction } from "./actions";
import { RescheduleDialog } from "./reschedule-dialog";

const STATUS_OPTIONS: { status: AppointmentStatus; label: string }[] = [
  { status: "ARRIVED", label: "Mark Arrived" },
  { status: "COMPLETED", label: "Mark Completed" },
  { status: "NO_SHOW", label: "Mark No-show" },
];

export function AppointmentRowActions({
  appointmentId,
  doctorId,
  status,
  currentDate,
  currentStartTime,
}: {
  appointmentId: string;
  doctorId: string;
  status: AppointmentStatus;
  currentDate: string;
  currentStartTime: string;
}) {
  const [pending, startTransition] = useTransition();
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const isFinal = status === "CANCELLED" || status === "COMPLETED";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" disabled={pending}>
              <MoreHorizontal className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          {!isFinal &&
            STATUS_OPTIONS.filter((o) => o.status !== status).map((o) => (
              <DropdownMenuItem
                key={o.status}
                onClick={() =>
                  startTransition(async () => {
                    await updateAppointmentStatusAction(appointmentId, o.status);
                    toast.success(o.label);
                  })
                }
              >
                {o.label}
              </DropdownMenuItem>
            ))}
          {!isFinal && <DropdownMenuItem onClick={() => setRescheduleOpen(true)}>Reschedule</DropdownMenuItem>}
          {!isFinal && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setCancelOpen(true)}>
                Cancel appointment
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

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
                  await cancelAppointmentAction(appointmentId);
                  toast.success("Appointment cancelled");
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
