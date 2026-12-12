import { redirect } from "next/navigation";

// Google-only login: signup happens automatically via Google sign-in.
export default function SignupPage() {
  redirect("/login");
}
