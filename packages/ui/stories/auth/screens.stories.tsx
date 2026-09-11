import type { Meta, StoryObj } from "@storybook/react"

import { AuthAside, AuthHeader, AuthLayout } from "../../src/auth/auth-layout"
import { SignInForm } from "../../src/auth/sign-in-form"
import { SignUpForm } from "../../src/auth/sign-up-form"
import { ForgotPasswordForm } from "../../src/auth/password-reset"
import { CheckEmail, VerifyEmailNotice } from "../../src/auth/auth-notice"
import { Eyebrow } from "../../src/components/eyebrow"
import { fakeHandler, happyHandlers, Wordmark } from "./_fixtures"

const meta: Meta = { title: "Auth/Screens", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const legal = (
  <>
    By continuing you agree to our <a href="#">terms</a> and <a href="#">privacy policy</a>.
  </>
)

export const SignInCentred: Story = {
  name: "Sign in — centred",
  render: () => (
    <AuthLayout logo={<Wordmark />} footer={legal}>
      <AuthHeader align="center" title="Sign in" description="Welcome back." />
      <SignInForm
        {...happyHandlers}
        methods={["password", "magic-link"]}
        providers={["google", "microsoft", "github"]}
        forgotPasswordHref="#"
        signUpHref="#"
      />
    </AuthLayout>
  ),
}

export const SignInSplit: Story = {
  name: "Sign in — split",
  render: () => (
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
        {...happyHandlers}
        methods={["password", "magic-link"]}
        providers={["google", "microsoft", "github", "facebook", "bitbucket"]}
        forgotPasswordHref="#"
        signUpHref="#"
      />
    </AuthLayout>
  ),
}

export const SignUpSplit: Story = {
  name: "Sign up — split",
  render: () => (
    <AuthLayout
      variant="split"
      asidePosition="start"
      logo={<Wordmark />}
      aside={
        <AuthAside
          header={<Eyebrow>Get started</Eyebrow>}
          quote="One stylesheet, one provider, one import path."
          author="The Glow design system"
        />
      }
    >
      <AuthHeader title="Create an account" description="Free while you evaluate." />
      <SignUpForm
        {...happyHandlers}
        providers={["google", "microsoft"]}
        terms={
          <>
            I agree to the <a href="#">terms of service</a> and <a href="#">privacy policy</a>.
          </>
        }
        signInHref="#"
      />
    </AuthLayout>
  ),
}

export const ForgotPasswordScreen: Story = {
  name: "Forgot password",
  render: () => (
    <AuthLayout logo={<Wordmark />}>
      <AuthHeader
        align="center"
        title="Reset your password"
        description="Enter your email and we'll send you a link."
      />
      <ForgotPasswordForm {...happyHandlers} signInHref="#" />
    </AuthLayout>
  ),
}

export const CheckEmailMagicLink: Story = {
  name: "Check email — magic link",
  render: () => (
    <AuthLayout logo={<Wordmark />}>
      <CheckEmail
        email="alex@company.com"
        kind="magic-link"
        onResend={fakeHandler()}
        changeEmailHref="#"
      />
    </AuthLayout>
  ),
}

export const CheckEmailVerification: Story = {
  name: "Check email — verification",
  render: () => (
    <AuthLayout logo={<Wordmark />}>
      <CheckEmail email="alex@company.com" kind="verification" onResend={fakeHandler()} />
    </AuthLayout>
  ),
}

export const VerifyPending: Story = {
  name: "Verify email — checking",
  render: () => (
    <AuthLayout logo={<Wordmark />}>
      <VerifyEmailNotice status="pending" />
    </AuthLayout>
  ),
}

export const VerifySuccess: Story = {
  name: "Verify email — verified",
  render: () => (
    <AuthLayout logo={<Wordmark />}>
      <VerifyEmailNotice status="success" email="alex@company.com" continueHref="#" />
    </AuthLayout>
  ),
}

export const VerifyFailed: Story = {
  name: "Verify email — link expired",
  render: () => (
    <AuthLayout logo={<Wordmark />}>
      <VerifyEmailNotice status="error" onResend={fakeHandler()} />
    </AuthLayout>
  ),
}
