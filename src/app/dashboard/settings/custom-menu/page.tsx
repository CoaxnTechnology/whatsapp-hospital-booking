import Link from "next/link";
import { ArrowLeft, ListPlus } from "lucide-react";
import { requireHospitalAdmin } from "@/lib/auth/rbac";
import { listCustomMenuItems, MAX_CUSTOM_MENU_ITEMS } from "@/lib/services/custom-menu-item.service";
import { CustomMenuItemCard } from "./custom-menu-item-card";
import { AddCustomMenuItemForm } from "./add-custom-menu-item-form";

export default async function CustomMenuPage() {
  const admin = await requireHospitalAdmin();
  const items = await listCustomMenuItems(admin.hospitalId);
  const atLimit = items.length >= MAX_CUSTOM_MENU_ITEMS;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/settings"
          className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Hospital Settings
        </Link>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <ListPlus className="size-5 text-primary" />
          Custom Menu Items
        </h1>
        <p className="text-sm text-muted-foreground">
          Add your own extra buttons to the WhatsApp main menu, alongside Book / Reschedule / Cancel / Contact
          Reception. Each one just sends back a fixed reply message when a patient taps it — {items.length} of{" "}
          {MAX_CUSTOM_MENU_ITEMS} used.
        </p>
      </div>

      {items.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <CustomMenuItemCard key={item.id} id={item.id} title={item.title} replyMessage={item.replyMessage} />
          ))}
        </div>
      )}

      {atLimit ? (
        <p className="rounded-xl bg-muted/40 p-4 text-sm text-muted-foreground">
          You&apos;ve reached the maximum of {MAX_CUSTOM_MENU_ITEMS} custom menu items (WhatsApp caps the whole menu
          at 10 options, and 4 are already reserved for booking). Delete one to add another.
        </p>
      ) : (
        <AddCustomMenuItemForm />
      )}
    </div>
  );
}
