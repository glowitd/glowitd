import { redirect } from "next/navigation"

/** The app demo opens on the sidebar layout, at its one populated page. */
export default function AppDemoIndex() {
  redirect("/demo/app/sidebar/deployments")
}
