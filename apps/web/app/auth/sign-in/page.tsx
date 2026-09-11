"use client"

import { AuthAside, AuthHeader, AuthLayout, Eyebrow, SignInForm } from "@glow/ui"

import { demoHandlers } from "../demo-handlers"
import { Wordmark, legal } from "../shared"

export default function SignInPage() {
  return (
    <AuthLayout
      variant="split"
      logo={<Wordmark />}
      footer={legal}
      aside={
        <AuthAside
          header={<Eyebrow>Carrier proxy host</Eyebrow>}
          quote="Three proxies, two days, one part-time developer. The consolidation paid for itself before the sprint ended."
          author="John Clarke"
          role="Engineering, GFS"
        />
      }
    >
      <AuthHeader title="Sign in" description="Welcome back." />
      <SignInForm
        {...demoHandlers}
        methods={["password", "magic-link"]}
        providers={["google", "microsoft", "github", "facebook", "bitbucket"]}
        forgotPasswordHref="/auth/forgot-password"
        signUpHref="/auth/sign-up"
      />
    </AuthLayout>
  )
}
