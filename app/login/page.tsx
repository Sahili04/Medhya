import { RoleAuth } from "@/components/role-auth";

export default function Login() {
  const showDemo =
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN === "true";
  return <RoleAuth showDemoLogin={showDemo} />;
}
