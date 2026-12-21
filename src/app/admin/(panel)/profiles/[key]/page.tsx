import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordForm } from "@/components/admin/record-form";
import { AdminPageHeader, Card, adminButton } from "@/components/admin/ui";
import { toFormValues } from "@/lib/admin/form-data";
import { PROFILE_FIELDS } from "@/lib/admin/profile-fields";
import { requireUser } from "@/lib/auth";
import { PROFILE_KEYS } from "@/lib/constants";
import { db } from "@/lib/db";
import { saveProfile } from "../../../actions/site";

const LABELS: Record<string, { title: string; page: string }> = {
  harjot: { title: "Harjot Singh Bains", page: "/harjot-singh-bains" },
  property1313: { title: "Property1313", page: "/property1313" },
  pacewalk: { title: "PACEWALK", page: "/pacewalk" },
};

export default async function ProfileEditPage({ params }: PageProps<"/admin/profiles/[key]">) {
  await requireUser("content");
  const { key } = await params;
  if (!(PROFILE_KEYS as readonly string[]).includes(key)) notFound();

  const [profile, statCount] = await Promise.all([db.profile.findUnique({ where: { key } }), db.statistic.count({ where: { profileKey: key } })]);
  const fields = key === "pacewalk" ? PROFILE_FIELDS : PROFILE_FIELDS.filter((f) => f.name !== "capabilities");

  return (
    <>
      <AdminPageHeader
        title={`${LABELS[key].title} profile`}
        description="Approved copy and photography only. Statistics are managed separately with verification dates."
        actions={
          <>
            <Link href="/admin/statistics" className={adminButton.secondary}>
              Statistics ({statCount})
            </Link>
            <a href={LABELS[key].page} target="_blank" className={adminButton.secondary}>
              View page ↗
            </a>
          </>
        }
      />
      <Card>
        <RecordForm fields={fields} values={toFormValues(profile as Record<string, unknown> | null, fields)} action={saveProfile.bind(null, key)} submitLabel="Save profile" />
      </Card>
    </>
  );
}
