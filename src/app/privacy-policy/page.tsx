export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 p-8 text-sm leading-relaxed">
      <h1 className="text-2xl font-semibold">Privacy Policy</h1>
      <p className="text-muted-foreground">Last updated: {new Date().toISOString().slice(0, 10)}</p>

      <p>
        This WhatsApp-based appointment booking platform lets patients book, reschedule, and
        cancel hospital appointments by messaging a hospital&apos;s WhatsApp number.
      </p>

      <h2 className="text-lg font-medium">What we collect</h2>
      <p>
        When a patient messages the platform, we collect their WhatsApp mobile number, the name
        they provide for the appointment, and optionally age and gender, along with the doctor,
        date, and time they select. We do not collect or store medical records, diagnoses, or
        prescriptions.
      </p>

      <h2 className="text-lg font-medium">How we use it</h2>
      <p>
        This information is used solely to create, manage, and communicate about appointment
        bookings with the relevant hospital. Each hospital&apos;s data is kept isolated from other
        hospitals on the platform.
      </p>

      <h2 className="text-lg font-medium">Development status</h2>
      <p>
        This application is currently under active development and testing using the WhatsApp
        Business Platform (Cloud API) test environment. It is not yet in general production use.
      </p>

      <h2 className="text-lg font-medium">Contact</h2>
      <p>For questions about this policy, contact the hospital through which you booked.</p>
    </div>
  );
}
