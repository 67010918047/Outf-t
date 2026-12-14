import { redirect } from "next/navigation";
import UploadForm from "@/components/UploadForm";
import { currentUser } from "@/lib/auth";
import { CATS } from "@/lib/db";
import { requireVerify } from "@/lib/flags";
import "./upload.css";

export default async function Upload({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await currentUser();
  if (!me) redirect("/login");
  if (requireVerify && !me.verified) redirect("/account?need=1");
  const { error } = await searchParams;
  return <UploadForm cats={CATS} serverError={!!error} />;
}
