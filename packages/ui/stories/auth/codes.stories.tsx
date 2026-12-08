import type { Meta, StoryObj } from "@storybook/react"

import { AuthHeader } from "../../src/auth/auth-layout"
import { BackupCodes } from "../../src/auth/backup-codes"
import { ForgotPasswordForm, ResetPasswordForm } from "../../src/auth/password-reset"
import { SignInForm } from "../../src/auth/sign-in-form"
import { TwoFactorForm } from "../../src/auth/two-factor-form"
import { TwoFactorSettings } from "../../src/auth/two-factor-settings"
import { VerifyCodeForm } from "../../src/auth/verify-code-form"
import { fakeHandler, happyHandlers } from "./_fixtures"
import { press, typeCode, typePassword } from "./_play"

const meta: Meta = { title: "Auth/Codes", parameters: { layout: "centered" } }
export default meta
type Story = StoryObj

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="flex w-full max-w-sm flex-col gap-8">{children}</div>
}

function Wide({ children }: { children: React.ReactNode }) {
  return <div className="w-full max-w-4xl">{children}</div>
}

const BACKUP_CODES = [
  "k3Fq9-x2PaL",
  "Ab7Kd-9QmZt",
  "pW4rT-n8YcE",
  "Zx2Lm-Q7vBs",
  "h6Jd3-RtK9w",
  "Ue8Np-4sGfA",
  "c5Vq1-LmX7z",
  "Ty9Bw-3HdKe",
  "m2Rg8-PzQ4n",
  "Fs7Yc-6WaJu",
]
const TOTP_URI =
  "otpauth://totp/Acme:sam%40acme.dev?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP&issuer=Acme&digits=6&period=30"

/* ------------------------------------------------------------ TwoFactorForm */

const twoFactorHandlers = {
  onVerifyTotp: fakeHandler(),
  onSendTwoFactorOtp: fakeHandler({ ms: 400 }),
  onVerifyTwoFactorOtp: fakeHandler(),
  onVerifyBackupCode: fakeHandler(),
}

export const TwoFactorAuthenticatorApp: Story = {
  name: "TwoFactorForm — authenticator app",
  render: () => (
    <Frame>
      <AuthHeader title="Two-factor authentication" description="One more step to sign in." />
      <TwoFactorForm {...twoFactorHandlers} methods={["totp", "otp", "backup"]} signInHref="#" />
    </Frame>
  ),
}

export const TwoFactorEmailedCode: Story = {
  name: "TwoFactorForm — emailed code",
  render: () => (
    <Frame>
      <AuthHeader title="Two-factor authentication" description="One more step to sign in." />
      <TwoFactorForm {...twoFactorHandlers} methods={["otp", "totp", "backup"]} signInHref="#" />
    </Frame>
  ),
}

export const TwoFactorBackupCode: Story = {
  name: "TwoFactorForm — backup code",
  render: () => (
    <Frame>
      <AuthHeader title="Two-factor authentication" description="One more step to sign in." />
      <TwoFactorForm {...twoFactorHandlers} methods={["backup", "totp"]} signInHref="#" />
    </Frame>
  ),
}

export const TwoFactorSwitch: Story = {
  name: "TwoFactorForm — switching method",
  render: () => (
    <Frame>
      <AuthHeader title="Two-factor authentication" description="One more step to sign in." />
      <TwoFactorForm {...twoFactorHandlers} methods={["totp", "otp", "backup"]} signInHref="#" />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await press(canvasElement, "Email me a code instead")
  },
}

export const TwoFactorRefused: Story = {
  name: "TwoFactorForm — refused code",
  render: () => (
    <Frame>
      <AuthHeader title="Two-factor authentication" description="One more step to sign in." />
      <TwoFactorForm
        {...twoFactorHandlers}
        onVerifyTotp={fakeHandler({ fails: "INVALID_CODE", ms: 300 })}
        methods={["totp", "backup"]}
        signInHref="#"
      />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await typeCode(canvasElement, "123456")
  },
}

/* -------------------------------------------------------- TwoFactorSettings */

const settingsHandlers = {
  onEnableTwoFactor: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return { totpURI: TOTP_URI, backupCodes: BACKUP_CODES }
  },
  onVerifyTotp: fakeHandler({ ms: 300 }),
  onDisableTwoFactor: fakeHandler({ ms: 300 }),
  onGenerateBackupCodes: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return { backupCodes: [...BACKUP_CODES].reverse() }
  },
}

export const SettingsOff: Story = {
  name: "TwoFactorSettings — off",
  parameters: { layout: "padded" },
  render: () => (
    <Wide>
      <TwoFactorSettings {...settingsHandlers} enabled={false} />
    </Wide>
  ),
}

export const SettingsPassword: Story = {
  name: "TwoFactorSettings — asking for the password",
  parameters: { layout: "padded" },
  render: () => (
    <Wide>
      <TwoFactorSettings {...settingsHandlers} enabled={false} />
    </Wide>
  ),
  play: async ({ canvasElement }) => {
    await press(canvasElement, "Turn on two-factor")
  },
}

export const SettingsRefusedPassword: Story = {
  name: "TwoFactorSettings — refused password",
  parameters: { layout: "padded" },
  render: () => (
    <Wide>
      <TwoFactorSettings
        {...settingsHandlers}
        onEnableTwoFactor={async () => {
          await new Promise((resolve) => setTimeout(resolve, 300))
          throw Object.assign(new Error("Invalid password"), { code: "INVALID_PASSWORD" })
        }}
        enabled={false}
      />
    </Wide>
  ),
  play: async ({ canvasElement }) => {
    await press(canvasElement, "Turn on two-factor")
    await typePassword(canvasElement, "not-my-password")
    await press(canvasElement, "Continue")
  },
}

export const SettingsScan: Story = {
  name: "TwoFactorSettings — scan the QR code",
  parameters: { layout: "padded" },
  render: () => (
    <Wide>
      <TwoFactorSettings {...settingsHandlers} enabled={false} />
    </Wide>
  ),
  play: async ({ canvasElement }) => {
    await press(canvasElement, "Turn on two-factor")
    await typePassword(canvasElement, "correct-horse")
    await press(canvasElement, "Continue")
  },
}

export const SettingsBackupCodes: Story = {
  name: "TwoFactorSettings — save the backup codes",
  parameters: { layout: "padded" },
  render: () => (
    <Wide>
      <TwoFactorSettings {...settingsHandlers} enabled={false} />
    </Wide>
  ),
  play: async ({ canvasElement }) => {
    await press(canvasElement, "Turn on two-factor")
    await typePassword(canvasElement, "correct-horse")
    await press(canvasElement, "Continue")
    await typeCode(canvasElement, "123456")
  },
}

export const SettingsOn: Story = {
  name: "TwoFactorSettings — on",
  parameters: { layout: "padded" },
  render: () => (
    <Wide>
      <TwoFactorSettings {...settingsHandlers} enabled />
    </Wide>
  ),
}

export const SettingsRegenerate: Story = {
  name: "TwoFactorSettings — regenerated codes",
  parameters: { layout: "padded" },
  render: () => (
    <Wide>
      <TwoFactorSettings {...settingsHandlers} enabled />
    </Wide>
  ),
  play: async ({ canvasElement }) => {
    await press(canvasElement, "Regenerate backup codes")
    await typePassword(canvasElement, "correct-horse")
    await press(canvasElement, "Regenerate codes")
  },
}

export const SettingsTurnOff: Story = {
  name: "TwoFactorSettings — turning off",
  parameters: { layout: "padded" },
  render: () => (
    <Wide>
      <TwoFactorSettings {...settingsHandlers} enabled />
    </Wide>
  ),
  play: async ({ canvasElement }) => {
    await press(canvasElement, "Turn off two-factor")
  },
}

/* ------------------------------------------------- BackupCodes and VerifyCodeForm */

export const BackupCodesList: Story = {
  name: "BackupCodes",
  render: () => (
    <Frame>
      <BackupCodes codes={BACKUP_CODES} />
    </Frame>
  ),
}

export const BackupCodesConfirm: Story = {
  name: "BackupCodes — with Done",
  render: () => (
    <Frame>
      <BackupCodes codes={BACKUP_CODES} onDone={() => undefined} />
    </Frame>
  ),
}

export const VerifySignIn: Story = {
  name: "VerifyCodeForm — sign-in",
  render: () => (
    <Frame>
      <AuthHeader title="Check your email" />
      <VerifyCodeForm
        kind="sign-in"
        email="sam@acme.dev"
        onVerify={fakeHandler()}
        onResend={fakeHandler({ ms: 400 })}
        onChangeEmail={() => undefined}
      />
    </Frame>
  ),
}

export const VerifyVerification: Story = {
  name: "VerifyCodeForm — verification",
  render: () => (
    <Frame>
      <AuthHeader title="Verify your email" />
      <VerifyCodeForm
        kind="verification"
        email="sam@acme.dev"
        onVerify={fakeHandler()}
        onResend={fakeHandler({ ms: 400 })}
        changeEmailHref="#"
      />
    </Frame>
  ),
}

export const VerifyReset: Story = {
  name: "VerifyCodeForm — reset",
  render: () => (
    <Frame>
      <AuthHeader title="Reset your password" />
      <VerifyCodeForm
        kind="reset"
        email="sam@acme.dev"
        onVerify={fakeHandler()}
        onResend={fakeHandler({ ms: 400 })}
        onChangeEmail={() => undefined}
      />
    </Frame>
  ),
}

export const VerifyRefused: Story = {
  name: "VerifyCodeForm — refused code",
  render: () => (
    <Frame>
      <AuthHeader title="Check your email" />
      <VerifyCodeForm
        kind="sign-in"
        email="sam@acme.dev"
        onVerify={fakeHandler({ fails: "INVALID_OTP", ms: 300 })}
        onResend={fakeHandler({ ms: 400 })}
        onChangeEmail={() => undefined}
      />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await typeCode(canvasElement, "123456")
  },
}

/* --------------------------------------------- the forms with an emailed code */

const codeHandlers = {
  ...happyHandlers,
  onSendSignInCode: fakeHandler({ ms: 400 }),
  onSignInWithCode: fakeHandler(),
  onRequestResetCode: fakeHandler({ ms: 400 }),
  onResetPasswordWithCode: fakeHandler(),
}

export const SignInEmailCode: Story = {
  name: "SignInForm — email-code",
  render: () => (
    <Frame>
      <AuthHeader title="Sign in" description="We'll email you a code." />
      <SignInForm {...codeHandlers} methods={["email-code"]} signUpHref="#" />
    </Frame>
  ),
}

export const SignInPasswordOrCode: Story = {
  name: "SignInForm — password or email-code",
  render: () => (
    <Frame>
      <AuthHeader title="Sign in" description="Welcome back." />
      <SignInForm
        {...codeHandlers}
        methods={["password", "email-code"]}
        forgotPasswordHref="#"
        signUpHref="#"
      />
    </Frame>
  ),
}

export const SignInCodeSent: Story = {
  name: "SignInForm — email-code, code sent",
  render: () => (
    <Frame>
      <AuthHeader title="Sign in" description="We'll email you a code." />
      <SignInForm
        {...codeHandlers}
        methods={["email-code"]}
        defaultEmail="sam@acme.dev"
        signUpHref="#"
      />
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    await press(canvasElement, "Email me a sign-in code")
  },
}

export const ForgotPasswordCode: Story = {
  name: "ForgotPasswordForm — method code",
  render: () => (
    <Frame>
      <AuthHeader title="Reset your password" description="We'll email you a code." />
      <ForgotPasswordForm {...codeHandlers} method="code" signInHref="#" />
    </Frame>
  ),
}

export const ResetPasswordCode: Story = {
  name: "ResetPasswordForm — method code",
  render: () => (
    <Frame>
      <AuthHeader title="Choose a new password" />
      <ResetPasswordForm {...codeHandlers} method="code" email="sam@acme.dev" signInHref="#" />
    </Frame>
  ),
}

export const ResetPasswordCodeRefused: Story = {
  name: "ResetPasswordForm — method code, refused code",
  render: () => (
    <Frame>
      <AuthHeader title="Choose a new password" />
      <ResetPasswordForm
        {...codeHandlers}
        onResetPasswordWithCode={fakeHandler({ fails: "INVALID_OTP", ms: 300 })}
        method="code"
        email="sam@acme.dev"
        signInHref="#"
      />
    </Frame>
  ),
}
