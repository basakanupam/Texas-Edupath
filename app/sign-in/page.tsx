import React from "react";
import type { Metadata } from "next";
import { SignInClient } from "@/components/dashboard/sign-in-client";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your private Texas EduPath Student Dashboard to save universities, track applications, and manage your college shortlist.",
};

export default function SignInPage() {
  return <SignInClient />;
}
