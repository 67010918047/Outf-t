import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";

export default async function Profile() {
  const user = await currentUser();
  redirect(user ? `/u/${user.username}` : "/login");
}
