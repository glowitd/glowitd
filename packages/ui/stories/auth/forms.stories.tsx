import type { Meta, StoryObj } from "@storybook/react"

import { AuthHeader } from "../../src/auth/auth-layout"
import { createBetterAuthHandlers } from "../../src/auth/better-auth"
import { AUTH_ERROR_MESSAGES } from "../../src/auth/errors"
import { AUTH_HANDLER_KEYS } from "../../src/auth/handler-keys"
import { SignInForm } from "../../src/auth/sign-in-form"
import { SignUpForm } from "../../src/auth/sign-up-form"
import { ForgotPasswordForm, ResetPasswordForm } from "../../src/auth/password-reset"
import { SocialButtons } from "../../src/auth/social-buttons"
import { PasswordField } from "../../src/auth/password-field"
import { TwoFactorForm } from "../../src/auth/two-factor-form"
import { TwoFactorSettings } from "../../src/auth/two-factor-settings"
import { VerifyCodeForm } from "../../src/auth/verify-code-form"
import { Label } from "../../src/components/label"
import { fakeHandler, happyHandlers } from "./_fixtures"
import { expectSocialFailure } from "./_play"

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

/** Rejects as the adapter does: an `Error` carrying Better Auth's code and message. */
function failingSocial(code: string, message = code) {
  return async () => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    throw Object.assign(new Error(message), { code })
  }
}

export const SocialFailure: Story = {
  name: "Sign in — social provider fails",
  render: () => (
    <Frame>
      <AuthHeader title="Sign in" description="Press a provider to see the error state." />
      <SignInForm
        {...happyHandlers}
        onSocial={failingSocial("PROVIDER_NOT_FOUND", "Provider not found")}
        providers={["google", "microsoft", "github"]}
        forgotPasswordHref="#"
        signUpHref="#"
      />
    </Frame>
  ),
  play: ({ canvasElement }) =>
    expectSocialFailure(canvasElement, "github", AUTH_ERROR_MESSAGES.PROVIDER_NOT_FOUND),
}

export const SignUpSocialFailure: Story = {
  name: "Sign up — social provider fails",
  render: () => (
    <Frame>
      <AuthHeader title="Create an account" description="Press a provider to see the error state." />
      <SignUpForm
        {...happyHandlers}
        onSocial={failingSocial("OAUTH_LINK_ERROR", "signup disabled")}
        providers={["google", "microsoft", "github", "facebook", "bitbucket"]}
        signInHref="#"
      />
    </Frame>
  ),
  play: ({ canvasElement }) =>
    expectSocialFailure(canvasElement, "bitbucket", AUTH_ERROR_MESSAGES.SIGNUP_DISABLED),
}

export const SocialButtonsFailure: Story = {
  name: "Social buttons on their own — provider fails",
  render: () => (
    <Frame>
      <SocialButtons
        providers={["google", "microsoft"]}
        onSocial={async () => {
          await new Promise((resolve) => setTimeout(resolve, 600))
          // What `fetch` rejects with in Chromium when the network is down.
          throw new TypeError("Failed to fetch")
        }}
      />
    </Frame>
  ),
  play: ({ canvasElement }) =>
    expectSocialFailure(canvasElement, "google", AUTH_ERROR_MESSAGES.NETWORK_ERROR),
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
        <Label htmlFor="pieces-password">Password field, with strength meter</Label>
        <PasswordField id="pieces-password" strength defaultValue="correct-horse" />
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

/**
 * The documented pattern: spread the adapter's *whole* handler set onto every
 * form. Each form must drop the handlers it does not use rather than pass them
 * to its root `<div>`, where React warns "Unknown event handler property".
 *
 * The play function fails the story if React logged that warning while
 * rendering (development builds only — production React does not warn), or if
 * the adapter returns a handler the forms do not know to drop.
 */
const resolved = async () => ({ data: null, error: null })
const fullHandlerSet = createBetterAuthHandlers(
  {
    signIn: {
      email: resolved,
      social: resolved,
      magicLink: resolved,
      emailOtp: resolved,
    },
    signUp: { email: resolved },
    requestPasswordReset: resolved,
    resetPassword: resolved,
    sendVerificationEmail: resolved,
    twoFactor: {
      enable: resolved,
      disable: resolved,
      verifyTotp: resolved,
      sendOtp: resolved,
      verifyOtp: resolved,
      verifyBackupCode: resolved,
      generateBackupCodes: resolved,
    },
    emailOtp: {
      sendVerificationOtp: resolved,
      verifyEmail: resolved,
      requestPasswordReset: resolved,
      resetPassword: resolved,
    },
  },
  { token: "story-token" }
)
const unknownPropWarnings: string[] = []

export const FullHandlerSet: Story = {
  name: "Full handler set on every form",
  beforeEach: () => {
    unknownPropWarnings.length = 0
    const original = console.error
    console.error = (...args: unknown[]) => {
      if (args.map(String).join(" ").includes("Unknown event handler property")) {
        unknownPropWarnings.push(args.map(String).join(" "))
      }
      original(...args)
    }
    return () => {
      console.error = original
    }
  },
  render: () => (
    <Frame>
      <SignInForm {...fullHandlerSet} methods={["password", "magic-link"]} />
      <SignUpForm {...fullHandlerSet} />
      <ForgotPasswordForm {...fullHandlerSet} />
      <ResetPasswordForm {...fullHandlerSet} />
      <TwoFactorForm {...fullHandlerSet} />
      <VerifyCodeForm {...fullHandlerSet} email="sam@acme.dev" />
      <TwoFactorSettings {...fullHandlerSet} enabled={false} />
    </Frame>
  ),
  play: async () => {
    const unlisted = Object.keys(fullHandlerSet).filter(
      (key) => !(AUTH_HANDLER_KEYS as readonly string[]).includes(key)
    )
    if (unlisted.length > 0) {
      throw new Error(`Auth handlers the forms would leak to the DOM: ${unlisted.join(", ")}`)
    }
    if (unknownPropWarnings.length > 0) {
      throw new Error(`React warned about unknown props:\n${unknownPropWarnings.join("\n")}`)
    }
  },
}
