import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToneBadge, type Tone } from "@/components/dashboard/tone-badge";
import { getHospitalById } from "@/lib/services/hospital.service";
import { EditHospitalForm } from "./edit-hospital-form";
import { HospitalStatusActions } from "../hospital-status-actions";

const statusTone: Record<string, Tone> = {
  ACTIVE: "green",
  SUSPENDED: "amber",
  DEACTIVATED: "rose",
};

export default async function HospitalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hospital = await getHospitalById(id);
  if (!hospital) notFound();

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{hospital.name}</h1>
          <ToneBadge tone={statusTone[hospital.status]} className="mt-1.5">
            {hospital.status}
          </ToneBadge>
        </div>
        <HospitalStatusActions hospitalId={hospital.id} currentStatus={hospital.status} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hospital profile</CardTitle>
        </CardHeader>
        <CardContent>
          <EditHospitalForm hospital={hospital} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">WhatsApp connection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p className="flex items-center gap-2">
            Status:{" "}
            <ToneBadge tone={hospital.whatsappAccount?.status === "CONNECTED" ? "green" : "slate"}>
              {hospital.whatsappAccount?.status ?? "NOT_CONNECTED"}
            </ToneBadge>
          </p>
          <p className="text-muted-foreground">
            {hospital.whatsappAccount?.phoneNumber
              ? `Number: ${hospital.whatsappAccount.phoneNumber}`
              : "This hospital hasn't connected a WhatsApp number yet. For now, test the booking flow via the WhatsApp Simulator."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
