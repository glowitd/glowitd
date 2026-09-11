"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { AuthHeader, AuthLayout, ResetPasswordForm, Spinner } from "@glow/ui"

import { demoHandlers } from "../demo-handlers"
import { Wordmark } from "../shared"

function ResetPassword() {
  // Better Auth puts the one-time token in the query string.
  const token = useSearchParams().get("token")

  return (
    <>
      <AuthHeader align="center" title="Choose a new password" />
      <ResetPasswordForm
        {...demoHandlers}
        invalidToken={!token}
        requestNewLinkHref="/auth/forgot-password"
        signInHref="/auth/sign-in"
      />
    </>
  )
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout logo={<Wordmark />}>
      <Suspense fallback={<Spinner size="lg" className="mx-auto" />}>
        <ResetPassword />
      </Suspense>
    </AuthLayout>
  )
}
