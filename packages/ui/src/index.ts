/**
 * @glow/ui — the Glow design system.
 *
 * Everything is exported from this one entry point. There are no sub-paths to
 * remember; `import { Button, Card, useTheme } from "@glow/ui"` always works.
 *
 * The stylesheet is separate and must be imported once, in the root layout:
 *   import "@glow/ui/styles.css"
 */

/* ---------------------------------------------------------------- theming */
export { GlowProvider, useTheme, type GlowProviderProps } from "./theme/theme-provider"
export { ThemeToggle, type ThemeToggleProps } from "./theme/theme-toggle"

/* ------------------------------------------------------------- utilities */
export { cn } from "./lib/utils"
export {
  palette,
  getToken,
  chartColors,
  tokenVar,
  type GlowToken,
} from "./lib/tokens"

/* ----------------------------------------------------------------- hooks */
export { useMediaQuery, useIsMobile } from "./hooks/use-media-query"
export { useCopyToClipboard } from "./hooks/use-copy-to-clipboard"

/* ------------------------------------------------------------ primitives */
export {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./components/accordion"
export { Alert, AlertDescription, AlertTitle } from "./components/alert"
export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./components/alert-dialog"
export { Avatar, AvatarFallback, AvatarImage } from "./components/avatar"
export { Badge, badgeVariants } from "./components/badge"
export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./components/breadcrumb"
export { Button, buttonVariants } from "./components/button"
export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./components/card"
export { Checkbox } from "./components/checkbox"
export { Code, CodeBlock } from "./components/code"
export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "./components/command"
export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./components/dialog"
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./components/dropdown-menu"
export { EmptyState } from "./components/empty-state"
export { Eyebrow } from "./components/eyebrow"
export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "./components/form"
export { Input } from "./components/input"
export { Kbd } from "./components/kbd"
export { Label } from "./components/label"
export { PageHeader } from "./components/page-header"
export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./components/pagination"
export { Popover, PopoverContent, PopoverTrigger } from "./components/popover"
export { Progress } from "./components/progress"
export { RadioGroup, RadioGroupItem } from "./components/radio-group"
export { ScrollArea, ScrollBar } from "./components/scroll-area"
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./components/select"
export { Separator } from "./components/separator"
export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./components/sheet"
export { Skeleton } from "./components/skeleton"
export { Slider } from "./components/slider"
export { Spinner, spinnerVariants } from "./components/spinner"
export { Stat } from "./components/stat"
export { Switch } from "./components/switch"
export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/table"
export { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/tabs"
export { Textarea } from "./components/textarea"
export { Toaster } from "./components/sonner"
export { Toggle, toggleVariants } from "./components/toggle"
export { ToggleGroup, ToggleGroupItem } from "./components/toggle-group"
export { Tooltip, TooltipContent, TooltipTrigger } from "./components/tooltip"

/* Re-exported so apps never install `sonner` themselves. */
export { toast } from "sonner"
