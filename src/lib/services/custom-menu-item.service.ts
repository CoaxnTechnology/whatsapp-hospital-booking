import { withTenant } from "@/lib/db/tenant";

export const MAX_CUSTOM_MENU_ITEMS = 6;

export class CustomMenuItemLimitError extends Error {
  constructor() {
    super(`Maximum of ${MAX_CUSTOM_MENU_ITEMS} custom menu items reached`);
    this.name = "CustomMenuItemLimitError";
  }
}

/** All of a hospital's custom menu items, in creation order — used both by
 *  the settings UI and (via the conversation engine) to build the live
 *  WhatsApp menu. */
export async function listCustomMenuItems(hospitalId: string) {
  return withTenant(hospitalId, (tx) =>
    tx.customMenuItem.findMany({ where: { hospitalId }, orderBy: { createdAt: "asc" } }),
  );
}

export async function createCustomMenuItem(
  hospitalId: string,
  input: { title: string; replyMessage: string },
) {
  return withTenant(hospitalId, async (tx) => {
    const count = await tx.customMenuItem.count({ where: { hospitalId } });
    if (count >= MAX_CUSTOM_MENU_ITEMS) throw new CustomMenuItemLimitError();
    return tx.customMenuItem.create({ data: { hospitalId, ...input } });
  });
}

export async function updateCustomMenuItem(
  hospitalId: string,
  id: string,
  input: { title: string; replyMessage: string },
) {
  // RLS (keyed off the session's app.hospital_id, set by withTenant) is what
  // actually prevents cross-tenant access here, same as every other
  // tenant-scoped service in this codebase — not an explicit hospitalId
  // filter in the Prisma `where`.
  return withTenant(hospitalId, (tx) => tx.customMenuItem.update({ where: { id }, data: input }));
}

export async function deleteCustomMenuItem(hospitalId: string, id: string) {
  return withTenant(hospitalId, (tx) => tx.customMenuItem.delete({ where: { id } }));
}
