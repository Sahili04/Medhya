import { redirect } from "next/navigation";

/** Public self-registration is disabled. Only Super Admin can issue access. */
export default function Register() {
  redirect("/login");
}
