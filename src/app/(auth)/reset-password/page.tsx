import { redirect } from "next/navigation";

// Google-only login: there is no password to reset.
export default function ResetPasswordPage() {
  redirect("/login");
}
