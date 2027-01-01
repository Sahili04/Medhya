import { RoleAuth } from "@/components/role-auth";
import { getLang } from "@/lib/i18n-server";

export default async function Login() {
  const lang = await getLang();
  const showDemo =
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN === "true";
  return <RoleAuth lang={lang} showDemoLogin={showDemo} />;
}
