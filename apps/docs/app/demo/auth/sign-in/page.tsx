"use client"

import { AuthAside, AuthHeader, AuthLayout, Eyebrow, SignInForm } from "@glowitd/ui"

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
          header={<Eyebrow>Acme platform</Eyebrow>}
          quote="We went from a release checklist to a merge button. Nobody has asked to go back."
          author="Sam Rivera"
          role="Staff engineer, Globex"
        />
      }
    >
      <AuthHeader title="Sign in" description="Welcome back." />
      <SignInForm
        {...demoHandlers}
        methods={["password", "magic-link"]}
        providers={["google", "microsoft", "github", "facebook", "bitbucket"]}
        forgotPasswordHref="/demo/auth/forgot-password"
        signUpHref="/demo/auth/sign-up"
      />
    </AuthLayout>
  )
}
