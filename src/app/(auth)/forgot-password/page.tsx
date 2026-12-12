import { redirect } from "next/navigation";

// Google-only login: there is no password to reset.
export default function ForgotPasswordPage() {
  redirect("/login");
}
