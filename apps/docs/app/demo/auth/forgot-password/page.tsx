"use client"

import { AuthHeader, AuthLayout, ForgotPasswordForm } from "@glowitd/ui"

import { demoHandlers } from "../demo-handlers"
import { Wordmark } from "../shared"

export default function ForgotPasswordPage() {
  return (
    <AuthLayout logo={<Wordmark />}>
      <AuthHeader
        align="center"
        title="Reset your password"
        description="Enter your email and we'll send you a link."
      />
      <ForgotPasswordForm {...demoHandlers} signInHref="/demo/auth/sign-in" />
    </AuthLayout>
  )
}
