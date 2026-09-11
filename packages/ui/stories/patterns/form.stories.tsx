import type { Meta, StoryObj } from "@storybook/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "../../src/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../src/components/card"
import { Checkbox } from "../../src/components/checkbox"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../src/components/form"
import { Input } from "../../src/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/select"
import { Textarea } from "../../src/components/textarea"

const meta: Meta = { title: "Patterns/Form", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const schema = z.object({
  reference: z.string().min(3, "At least 3 characters."),
  carrier: z.string().min(1, "Choose a carrier."),
  postcode: z
    .string()
    .regex(/^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i, "Enter a valid UK postcode."),
  instructions: z.string().max(200, "Keep it under 200 characters.").optional(),
  // Not `.default(false)`: under zod 4 a default makes the *input* type optional
  // while the output stays required, and the resolver then disagrees with
  // `useForm<z.infer<...>>`. The initial value belongs in `defaultValues`.
  signature: z.boolean(),
})

type Values = z.infer<typeof schema>

function BookingForm() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { reference: "", carrier: "", postcode: "", instructions: "", signature: false },
  })

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Book a collection</CardTitle>
        <CardDescription>
          Validation is driven by a zod schema — the canonical Glow form pattern.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => {
              toast.success("Booking submitted", { description: values.reference })
            })}
            className="grid gap-5"
          >
            <FormField
              control={form.control}
              name="reference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reference</FormLabel>
                  <FormControl>
                    <Input placeholder="GFS-000000" {...field} />
                  </FormControl>
                  <FormDescription>Printed on the carrier label.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="carrier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Carrier</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a carrier" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="dpd">DPD</SelectItem>
                      <SelectItem value="evri">Evri</SelectItem>
                      <SelectItem value="royal-mail">Royal Mail</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="postcode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Collection postcode</FormLabel>
                  <FormControl>
                    <Input placeholder="LS1 4AP" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="instructions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Driver instructions</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="Gate code 4821…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="signature"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="font-normal">Require a signature</FormLabel>
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => form.reset()}>
                Reset
              </Button>
              <Button type="submit">Book collection</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export const ValidatedForm: Story = { render: () => <BookingForm /> }
