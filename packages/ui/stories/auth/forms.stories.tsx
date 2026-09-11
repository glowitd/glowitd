import type { Meta, StoryObj } from "@storybook/react"

import { AuthHeader } from "../../src/auth/auth-layout"
import { SignInForm } from "../../src/auth/sign-in-form"
import { SignUpForm } from "../../src/auth/sign-up-form"
import { ForgotPasswordForm, ResetPasswordForm } from "../../src/auth/password-reset"
import { SocialButtons } from "../../src/auth/social-buttons"
import { PasswordField } from "../../src/auth/password-field"
import { Label } from "../../src/components/label"
import { fakeHandler, happyHandlers } from "./_fixtures"

const meta: Meta = { title: "Auth/Forms", parameters: { layout: "centered" } }
export default meta
type Story = StoryObj

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="flex w-full max-w-sm flex-col gap-8">{children}</div>
}

export const EmailAndPassword: Story = {
  render: () => (
    <Frame>
      <AuthHeader title="Sign in" description="Welcome back." />
      <SignInForm
        {...happyHandlers}
        forgotPasswordHref="#"
        signUpHref="#"
      />
    </Frame>
  ),
}

export const MagicLinkOnly: Story = {
  render: () => (
    <Frame>
      <AuthHeader
        title="Sign in"
        description="No password needed — we'll email you a link."
      />
      <SignInForm {...happyHandlers} methods={["magic-link"]} signUpHref="#" />
    </Frame>
  ),
}

export const BothMethods: Story = {
  render: () => (
    <Frame>
      <AuthHeader title="Sign in" description="Use a password, or have a link emailed to you." />
      <SignInForm
        {...happyHandlers}
        methods={["password", "magic-link"]}
        forgotPasswordHref="#"
        signUpHref="#"
      />
    </Frame>
  ),
}

export const WithSocial: Story = {
  render: () => (
    <Frame>
      <AuthHeader title="Sign in" description="Welcome back." />
      <SignInForm
        {...happyHandlers}
        methods={["password", "magic-link"]}
        providers={["google", "microsoft", "github"]}
        forgotPasswordHref="#"
        signUpHref="#"
      />
    </Frame>
  ),
}

export const AllProviders: Story = {
  render: () => (
    <Frame>
      <AuthHeader title="Sign in" description="Five providers, so the buttons collapse to marks." />
      <SignInForm
        {...happyHandlers}
        providers={["google", "microsoft", "github", "facebook", "bitbucket"]}
        forgotPasswordHref="#"
        signUpHref="#"
      />
    </Frame>
  ),
}

export const SignInFailure: Story = {
  name: "Sign in — bad credentials",
  render: () => (
    <Frame>
      <AuthHeader title="Sign in" description="Submit to see the error state." />
      <SignInForm
        {...happyHandlers}
        onSignIn={fakeHandler({ fails: "INVALID_EMAIL_OR_PASSWORD" })}
        providers={["google", "microsoft"]}
        forgotPasswordHref="#"
        signUpHref="#"
      />
    </Frame>
  ),
}

export const SignUp: Story = {
  render: () => (
    <Frame>
      <AuthHeader title="Create an account" description="Free while you evaluate." />
      <SignUpForm
        {...happyHandlers}
        providers={["google", "microsoft", "github"]}
        terms={
          <>
            I agree to the <a href="#">terms of service</a> and <a href="#">privacy policy</a>.
          </>
        }
        signInHref="#"
      />
    </Frame>
  ),
}

export const SignUpPasswordless: Story = {
  name: "Sign up — magic link only",
  render: () => (
    <Frame>
      <AuthHeader title="Create an account" description="We'll email you a link to finish." />
      <SignUpForm {...happyHandlers} methods={["magic-link"]} signInHref="#" />
    </Frame>
  ),
}

export const SignUpTaken: Story = {
  name: "Sign up — email already registered",
  render: () => (
    <Frame>
      <AuthHeader title="Create an account" />
      <SignUpForm
        {...happyHandlers}
        onSignUp={fakeHandler({ fails: "USER_ALREADY_EXISTS" })}
        signInHref="#"
      />
    </Frame>
  ),
}

export const ForgotPassword: Story = {
  render: () => (
    <Frame>
      <AuthHeader
        title="Reset your password"
        description="Enter your email and we'll send you a link."
      />
      <ForgotPasswordForm {...happyHandlers} signInHref="#" />
    </Frame>
  ),
}

export const ResetPassword: Story = {
  render: () => (
    <Frame>
      <AuthHeader title="Choose a new password" />
      <ResetPasswordForm {...happyHandlers} signInHref="#" />
    </Frame>
  ),
}

export const ResetPasswordExpired: Story = {
  name: "Reset password — expired link",
  render: () => (
    <Frame>
      <AuthHeader title="Choose a new password" />
      <ResetPasswordForm invalidToken requestNewLinkHref="#" />
    </Frame>
  ),
}

export const Pieces: Story = {
  name: "Parts on their own",
  render: () => (
    <Frame>
      <div className="grid gap-2">
        <Label>Password field, with strength meter</Label>
        <PasswordField strength defaultValue="correct-horse" />
      </div>
      <div className="grid gap-2">
        <Label>Social buttons — stacked</Label>
        <SocialButtons providers={["google", "microsoft"]} onSocial={happyHandlers.onSocial} />
      </div>
      <div className="grid gap-2">
        <Label>Social buttons — grid</Label>
        <SocialButtons
          layout="grid"
          providers={["google", "microsoft", "github", "facebook"]}
          onSocial={happyHandlers.onSocial}
        />
      </div>
    </Frame>
  ),
}
