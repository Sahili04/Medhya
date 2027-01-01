import { RoleAuth } from "@/components/role-auth";

export default function Login() {
  return <RoleAuth showDevQuickLogin={process.env.NODE_ENV === "development"} />;
}
