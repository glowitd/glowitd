import type { Meta, StoryObj } from "@storybook/react"

import { QRCode } from "../../src/components/qr-code"

const meta: Meta = { title: "Components/QRCode", parameters: { layout: "padded" } }
export default meta
type Story = StoryObj

const URI =
  "otpauth://totp/Acme:sam%40acme.dev?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP&issuer=Acme&digits=6&period=30"

/** Dark modules on a light ground in both themes: switch the theme to compare. */
export const Default: Story = {
  render: () => <QRCode value={URI} aria-label="QR code to add Acme to your authenticator app" />,
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-end gap-6">
      <QRCode value={URI} size={128} aria-label="QR code, 128 pixels" />
      <QRCode value={URI} aria-label="QR code, 192 pixels" />
      <QRCode value="https://glowitd.dev" size={96} aria-label="QR code for glowitd.dev" />
    </div>
  ),
}

/** On a card and on the sunken surface, where an inverted code would be tempting. */
export const OnSurfaces: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6">
      <div className="bg-card rounded-xl border p-6">
        <QRCode value={URI} size={160} aria-label="QR code on a card" />
      </div>
      <div className="bg-surface-sunken rounded-xl p-6">
        <QRCode value={URI} size={160} aria-label="QR code on the sunken surface" />
      </div>
    </div>
  ),
}
