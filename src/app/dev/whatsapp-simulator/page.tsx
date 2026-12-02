import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { listHospitals } from "@/lib/services/hospital.service";
import { WhatsAppSimulator } from "./whatsapp-simulator";

export default async function WhatsAppSimulatorPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const hospitals =
    session.user.role === "SUPER_ADMIN"
      ? (await listHospitals()).map((h) => ({ id: h.id, name: h.name }))
      : [{ id: session.user.hospitalId!, name: session.user.hospitalName ?? "Your hospital" }];

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h1 className="mb-1 text-xl font-semibold">WhatsApp Simulator</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        Test the full booking conversation without a Meta WhatsApp account — this runs through the exact
        same conversation engine and appointment logic the real webhook uses.
      </p>
      <WhatsAppSimulator hospitals={hospitals} canChooseHospital={session.user.role === "SUPER_ADMIN"} />
    </div>
  );
}
