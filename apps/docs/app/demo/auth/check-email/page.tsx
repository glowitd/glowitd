"use client"

import { AuthLayout, CheckEmail } from "@glowitd/ui"

import { Wordmark } from "../shared"

export default function CheckEmailPage() {
  return (
    <AuthLayout logo={<Wordmark />}>
      <CheckEmail
        email="alex@company.com"
        kind="magic-link"
        onResend={async () => {
          await new Promise((resolve) => setTimeout(resolve, 700))
        }}
        changeEmailHref="/demo/auth/sign-in"
      />
    </AuthLayout>
  )
}
