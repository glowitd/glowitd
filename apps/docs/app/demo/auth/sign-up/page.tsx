"use client"

import { AuthAside, AuthHeader, AuthLayout, Eyebrow, SignUpForm } from "@glowitd/ui"

import { demoHandlers } from "../demo-handlers"
import { Wordmark } from "../shared"

export default function SignUpPage() {
  return (
    <AuthLayout
      variant="split"
      asidePosition="start"
      logo={<Wordmark />}
      aside={
        <AuthAside
          header={<Eyebrow>Get started</Eyebrow>}
          quote="Connect a repository and you are deploying in under a minute."
          author="The Acme team"
        />
      }
    >
      <AuthHeader title="Create an account" description="Free while you evaluate." />
      <SignUpForm
        {...demoHandlers}
        providers={["google", "microsoft", "github"]}
        terms={
          <>
            I agree to the <a href="#">terms of service</a> and <a href="#">privacy policy</a>.
          </>
        }
        signInHref="/demo/auth/sign-in"
      />
    </AuthLayout>
  )
}
