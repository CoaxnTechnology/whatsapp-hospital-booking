import { withTenant, withSuperAdminBypass } from "@/lib/db/tenant";
import { encrypt } from "@/lib/crypto";

export async function getWhatsappAccount(hospitalId: string) {
  return withTenant(hospitalId, (tx) => tx.whatsappAccount.findUnique({ where: { hospitalId } }));
}

/**
 * The webhook only knows the Meta `phone_number_id` it received a message
 * on, not the hospital — this cross-hospital lookup is how it resolves
 * tenant context before anything else can run.
 */
export async function resolveHospitalIdByPhoneNumberId(phoneNumberId: string): Promise<string | null> {
  const account = await withSuperAdminBypass((tx) =>
    tx.whatsappAccount.findUnique({ where: { phoneNumberId }, select: { hospitalId: true } }),
  );
  return account?.hospitalId ?? null;
}

type ConnectInput = {
  wabaId: string;
  phoneNumberId: string;
  businessId: string;
  phoneNumber: string;
  accessToken: string;
};

/**
 * Stores Meta Cloud API credentials for a hospital's WhatsApp number. Only
 * relevant once real test/production credentials exist — until then
 * hospitals run on WHATSAPP_PROVIDER=mock and this account stays unset.
 */
export async function connectWhatsappAccount(hospitalId: string, input: ConnectInput) {
  return withTenant(hospitalId, (tx) =>
    tx.whatsappAccount.upsert({
      where: { hospitalId },
      update: {
        wabaId: input.wabaId,
        phoneNumberId: input.phoneNumberId,
        businessId: input.businessId,
        phoneNumber: input.phoneNumber,
        encryptedAccessToken: encrypt(input.accessToken),
        status: "CONNECTED",
        lastConnectedAt: new Date(),
      },
      create: {
        hospitalId,
        wabaId: input.wabaId,
        phoneNumberId: input.phoneNumberId,
        businessId: input.businessId,
        phoneNumber: input.phoneNumber,
        encryptedAccessToken: encrypt(input.accessToken),
        status: "CONNECTED",
        lastConnectedAt: new Date(),
      },
    }),
  );
}

export async function disconnectWhatsappAccount(hospitalId: string) {
  return withTenant(hospitalId, (tx) =>
    tx.whatsappAccount.update({ where: { hospitalId }, data: { status: "NOT_CONNECTED" } }),
  );
}
