/**
 * @glowitd/ui — the Glow design system.
 *
 * Everything is exported from this one entry point; there are no per-component
 * sub-paths. `import { Button, Card, useTheme } from "@glowitd/ui"` always works.
 *
 * The stylesheet is separate and must be imported once, from the app's
 * `app/globals.css` (it brings Tailwind with it):
 *   @import "@glowitd/ui/styles.css";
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
export {
  DATE_PICKER_LABELS,
  DATE_RANGE_PRESETS,
  formatDate,
  formatDateRange,
  isDateRangePresetId,
  isISODate,
  resolveDateRangePreset,
  todayISO,
  type DatePickerLabels,
  type DatePickerLabelsInput,
  type DateRangePreset,
  type DateRangePresetId,
  type DateRangeValue,
  type DayOfWeek,
  type FormatDateOptions,
  type ISODate,
  type ResolveDateRangePresetOptions,
} from "./lib/dates"

/* ----------------------------------------------------------------- hooks */
export { useMediaQuery, useIsMobile } from "./hooks/use-media-query"
export { useCopyToClipboard } from "./hooks/use-copy-to-clipboard"
export {
  useDataTableUrlState,
  useFilterState,
  type DataTableUrlState,
  type FilterState,
  type UseDataTableUrlStateOptions,
} from "./hooks/use-data-table-url-state"
export { useLocalStorageViews, type LocalStorageViews } from "./hooks/use-local-storage-views"
export {
  useWizardUrlState,
  type UseWizardUrlStateOptions,
  type WizardUrlState,
} from "./hooks/use-wizard-url-state"

/* ------------------------------------------------------------ primitives */
export {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./components/accordion"
/* Not a client module, so a Server Component can render a feed. */
export {
  ActivityFeed,
  ACTIVITY_FEED_LABELS,
  type ActivityFeedLabels,
  type ActivityFeedProps,
  type ActivityItem,
  type ActivityVariant,
} from "./components/activity-feed"
export { Alert, AlertDescription, AlertTitle } from "./components/alert"
export { Banner, type BannerProps, type BannerVariant } from "./components/banner"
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
export {
  AppShell,
  useAppShell,
  type AppNavGroup,
  type AppNavItem,
  type AppShellLayout,
  type AppShellPlacement,
  type AppShellProps,
} from "./components/app-shell"
export {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "./components/avatar"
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
  Calendar,
  type CalendarOptions,
  type CalendarProps,
  type CalendarRangeProps,
  type CalendarSingleProps,
} from "./components/calendar"
export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./components/card"
export {
  AreaChart,
  BarChart,
  DonutChart,
  LineChart,
  type AreaChartProps,
  type BarChartProps,
  type CartesianChartProps,
  type ChartBaseProps,
  type DonutChartProps,
  type LineChartProps,
} from "./components/chart"
export {
  CHART_LABELS,
  type ChartColor,
  type ChartLabels,
  type ChartLabelsInput,
  type ChartSeries,
  type ChartValueFormat,
  type ChartValueType,
  type ChartXType,
} from "./lib/chart-model"
export { Checkbox } from "./components/checkbox"
export { Code } from "./components/code"
export {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./components/collapsible"
export {
  Combobox,
  type ComboboxMultipleProps,
  type ComboboxOption,
  type ComboboxProps,
  type ComboboxSingleProps,
} from "./components/combobox"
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
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./components/context-menu"
export { CopyButton, type CopyButtonProps } from "./components/copy-button"
export {
  DatePicker,
  DateRangePicker,
  DateRangePickerPanel,
  type DateFieldProps,
  type DatePickerProps,
  type DateRangeChangeDetails,
  type DateRangePickerPanelProps,
  type DateRangePickerProps,
} from "./components/date-picker"
export { DataTable, type DataTableProps } from "./components/data-table"
/* Not a client module, so a Server Component can import the defaults. */
export {
  DATA_TABLE_LABELS,
  DEFAULT_DATA_TABLE_STATE,
  type DataTableAggregate,
  type DataTableColumn,
  type DataTableColumnFilter,
  type DataTableColumnType,
  type DataTableEditor,
  type DataTableEditorProps,
  type DataTableEditorType,
  type DataTableFilter,
  type DataTableFilterField,
  type DataTableFilterOperator,
  type DataTableFilterType,
  type DataTableLabels,
  type DataTableLabelsInput,
  type DataTableOption,
  type DataTableRowAction,
  type DataTableSelection,
  type DataTableSort,
  type DataTableState,
  type DataTableStatusVariant,
  type DataTableUser,
} from "./lib/data-table-model"
/* Not a client module: a saved layout is plain data. */
export {
  DATA_TABLE_ROW_HEIGHTS,
  DEFAULT_DATA_TABLE_LAYOUT,
  type DataTableDensity,
  type DataTableLayout,
} from "./lib/data-table-layout"
/* Not a client module either: a Server Component page parses its searchParams with it. */
export {
  defineDataTable,
  filterFieldsFor,
  parseDataTableSearchParams,
  toDataTableSearchParams,
  type DataTableConfig,
  type DataTableConfigInput,
  type DataTableSearchParams,
  type ParseDataTableOptions,
} from "./lib/data-table-config"
/* Not client modules: a view is plain data, and a server builds the same CSV with `toDataTableCsv`. */
export { type DataTableView, type DataTableViewState } from "./lib/data-table-view"
export {
  downloadCsv,
  toDataTableCsv,
  type DataTableCsvOptions,
  type DataTableExportOptions,
} from "./lib/data-table-csv"
export {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "./components/description-list"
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
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  type DrawerCloseProps,
  type DrawerContentProps,
  type DrawerDescriptionProps,
  type DrawerFooterProps,
  type DrawerHeaderProps,
  type DrawerProps,
  type DrawerTitleProps,
  type DrawerTriggerProps,
} from "./components/drawer"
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
export { ErrorState } from "./components/error-state"
export { Eyebrow } from "./components/eyebrow"
export {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  type FieldProps,
} from "./components/field"
export { FileUpload, type FileUploadProps } from "./components/file-upload"
export {
  FILE_UPLOAD_LABELS,
  type FileUploadLabels,
  type FileUploadLabelsInput,
  type UploadContext,
  type UploadedFile,
  type UploadResult,
} from "./lib/file-upload-model"
export {
  UploadError,
  uploadWithProgress,
  type UploadResponse,
  type UploadWithProgressOptions,
} from "./lib/upload"
export { FilterBar, type FilterBarProps } from "./components/filter-bar"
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
export { HoverCard, HoverCardContent, HoverCardTrigger } from "./components/hover-card"
export { Input } from "./components/input"
export { InputOTP, type InputOTPProps } from "./components/input-otp"
export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  type InputGroupAddonProps,
} from "./components/input-group"
export { Kbd } from "./components/kbd"
export { Label } from "./components/label"
export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "./components/navigation-menu"
/* Not a client module, so a Server Component can call it. */
export { navigationMenuTriggerStyle } from "./lib/navigation-menu-style"
export { NumberInput, type NumberInputProps } from "./components/number-input"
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
/* Not a client module, so a Server Component can draw a code. */
export { QRCode, type QRCodeProps } from "./components/qr-code"
export { RadioGroup, RadioGroupItem } from "./components/radio-group"
export { ScrollArea, ScrollBar } from "./components/scroll-area"
export { SearchInput, type SearchInputProps } from "./components/search-input"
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
export { SettingsRow, SettingsSection } from "./components/settings-section"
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
export { Sparkline, type SparklineProps } from "./components/sparkline"
export { Spinner, spinnerVariants } from "./components/spinner"
export { Stat } from "./components/stat"
/* Not a client module, so a Server Component can render a stepper. */
export { Stepper, type StepperProps } from "./components/stepper"
export { StatusDot, type StatusDotProps } from "./components/status-dot"
export {
  StatusScreen,
  type StatusScreenProps,
  type StatusScreenTone,
  type StatusScreenVariant,
} from "./components/status-screen"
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
export { TagInput, type TagInputProps } from "./components/tag-input"
export {
  TAG_INPUT_LABELS,
  type TagInputLabels,
  type TagInputLabelsInput,
} from "./lib/tag-input-model"
export { Textarea } from "./components/textarea"
export { Toaster } from "./components/sonner"
export { Toggle, toggleVariants } from "./components/toggle"
export { ToggleGroup, ToggleGroupItem } from "./components/toggle-group"
export { Tooltip, TooltipContent, TooltipTrigger } from "./components/tooltip"
export { UserMenu, type UserMenuProps } from "./components/user-menu"
export {
  WorkspaceSwitcher,
  type Workspace,
  type WorkspaceSwitcherProps,
} from "./components/workspace-switcher"
export {
  Wizard,
  WizardFooter,
  WizardStep,
  useWizard,
  type WizardFooterProps,
  type WizardProps,
  type WizardState,
  type WizardStepProps,
} from "./components/wizard"
/* Not a client module, so a Server Component page can call `parseWizardStep`. */
export {
  WIZARD_LABELS,
  parseWizardStep,
  type ParseWizardStepOptions,
  type ResolveWizardStepOptions,
  type StepperStep,
  type StepperStepState,
  type WizardLabels,
  type WizardLabelsInput,
  type WizardSearchParams,
  type WizardStepConfig,
} from "./lib/wizard-model"

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./components/carousel"

/* ------------------------------------------------------------- marketing */
/* Larger, composed blocks for marketing pages. Each one is a whole band of a
   page: give it content, drop it in a stack, done. */

export {
  Container,
  INVERTED_PANEL,
  Section,
  SectionHeading,
  containerVariants,
  sectionVariants,
} from "./marketing/section"
export { Reveal, Stagger, StaggerItem, type MotionTag, type RevealProps } from "./marketing/motion"
export {
  GridBackdrop,
  GlowBackdrop,
  HairlineBackdrop,
  type GridBackdropProps,
  type GlowBackdropProps,
} from "./marketing/backdrop"
export { Hero, type HeroProps } from "./marketing/hero"
export { CtaSection, type CtaSectionProps } from "./marketing/cta"
export { LogoCloud, type LogoCloudProps } from "./marketing/logo-cloud"
export {
  FeatureCard,
  FeatureGrid,
  type FeatureCardProps,
  type FeatureGridProps,
} from "./marketing/feature"
export {
  Testimonial,
  TestimonialCard,
  type Quote,
  type TestimonialProps,
} from "./marketing/testimonial"
export { Metric, StatsBand, type MetricProps, type StatsBandProps } from "./marketing/stats-band"
export { Faq, type FaqItem, type FaqProps } from "./marketing/faq"
export { SiteNav, type NavLink, type SiteNavProps } from "./marketing/site-nav"
export { AnnouncementBar, type AnnouncementBarProps } from "./marketing/announcement-bar"
export { SiteFooter, type FooterColumn, type SiteFooterProps } from "./marketing/site-footer"
export {
  BillingToggle,
  ComparisonTable,
  PricingCard,
  PricingTable,
  type ComparisonGroup,
  type ComparisonRow,
  type ComparisonTableProps,
  type PricingPeriod,
  type PricingTier,
  type PricingTableProps,
} from "./marketing/pricing"
export {
  BlogCard,
  CaseStudyCard,
  ContentGrid,
  type BlogCardProps,
  type CaseStudyCardProps,
  type ContentGridProps,
} from "./marketing/content-cards"
export {
  ProcessSteps,
  Timeline,
  type ProcessStep,
  type ProcessStepsProps,
  type TimelineEntry,
  type TimelineProps,
} from "./marketing/process"
export { TeamCard, TeamGrid, type TeamMember, type TeamGridProps } from "./marketing/team"
export {
  IntegrationGrid,
  type Integration,
  type IntegrationGridProps,
} from "./marketing/integrations"
export {
  NewsletterForm,
  NewsletterSection,
  type NewsletterFormProps,
  type NewsletterSectionProps,
} from "./marketing/newsletter"
export {
  BentoCard,
  BentoGrid,
  type BentoCardProps,
  type BentoGridProps,
  type BentoSpan,
} from "./marketing/bento"
export {
  BrowserFrame,
  DeviceFrame,
  SplitSection,
  type BrowserFrameProps,
  type SplitSectionProps,
} from "./marketing/media"

/* ------------------------------------------------------------------ auth */
/* Presentational auth screens. They know nothing about Better Auth — they take
   plain callbacks and own validation, pending and error state. Wire them with
   `createBetterAuthHandlers`, or your own handlers, or neither (Storybook). */

export {
  AuthAside,
  AuthFooterLink,
  AuthHeader,
  AuthLayout,
  type AuthAsideProps,
  type AuthHeaderProps,
  type AuthLayoutProps,
} from "./auth/auth-layout"
export {
  AuthDivider,
  SocialButton,
  SocialButtons,
  type SocialButtonProps,
  type SocialButtonsProps,
  type SocialErrorHandler,
  type SocialSignInHandler,
} from "./auth/social-buttons"
export {
  NATIVE_PROVIDERS,
  SOCIAL_PROVIDERS,
  type SocialProvider,
  type SocialProviderId,
} from "./auth/providers"
export {
  PasswordField,
  PasswordStrength,
  scorePassword,
  type PasswordFieldProps,
} from "./auth/password-field"
export { SignInForm, type SignInFormProps, type SignInMethod } from "./auth/sign-in-form"
export {
  VerifyCodeForm,
  type VerifyCodeFormProps,
  type VerifyCodeKind,
} from "./auth/verify-code-form"
export {
  TwoFactorForm,
  type TwoFactorFormProps,
  type TwoFactorMethod,
  type TwoFactorVerifyValues,
} from "./auth/two-factor-form"
export {
  TwoFactorSettings,
  type BackupCodesResult,
  type TwoFactorSettingsProps,
  type TwoFactorSetup,
} from "./auth/two-factor-settings"
export { BackupCodes, type BackupCodesProps } from "./auth/backup-codes"
export { SignUpForm, type SignUpFormProps, type SignUpMethod } from "./auth/sign-up-form"
export {
  ForgotPasswordForm,
  ResetPasswordForm,
  type ForgotPasswordFormProps,
  type PasswordResetMethod,
  type ResetPasswordFormProps,
} from "./auth/password-reset"
export {
  AuthNotice,
  CheckEmail,
  VerifyEmailNotice,
  type AuthNoticeProps,
  type CheckEmailProps,
  type VerifyEmailNoticeProps,
} from "./auth/auth-notice"
export { AUTH_ERROR_MESSAGES, errorMessage } from "./auth/errors"
export {
  createBetterAuthHandlers,
  type BetterAuthClientLike,
  type BetterAuthHandlerOptions,
  type BetterAuthHandlers,
} from "./auth/better-auth"

/* ------------------------------------------------------------------ docs */
/* Documentation, blog and release-note components. Fumadocs-independent — the
   search palette takes a search function, so it works with Fumadocs, Algolia or
   anything else. The Fumadocs theme bridge is a stylesheet: @glowitd/ui/fumadocs.css */

export { Prose, type ProseProps } from "./docs/prose"
export { CodeBlock, type CodeBlockProps } from "./docs/code-block"
export {
  InstallCommand,
  MANAGERS,
  type InstallCommandProps,
  type PackageManager,
} from "./docs/install-command"
export { Callout, calloutVariants, type CalloutProps } from "./docs/callout"
export { Step, Steps, type StepProps } from "./docs/steps"
export { DocCard, DocCards, type DocCardProps, type DocCardsProps } from "./docs/doc-cards"
export { File, FileTree, Folder, type FileProps, type FolderProps } from "./docs/file-tree"
export { TableOfContents, type TableOfContentsProps, type TocItem } from "./docs/toc"
export {
  DocFooter,
  DocHeader,
  DocPager,
  type DocHeaderProps,
  type DocPagerLink,
  type DocPagerProps,
} from "./docs/doc-page"
export { PropsTable, type PropDefinition, type PropsTableProps } from "./docs/props-table"
export {
  Endpoint,
  ParamTable,
  ResponseTable,
  type EndpointProps,
  type HttpMethod,
  type ParamDefinition,
  type ResponseDefinition,
} from "./docs/endpoint"
export { ComponentPreview, type ComponentPreviewProps } from "./docs/component-preview"
export { DocSearch, type DocSearchProps, type SearchResult } from "./docs/doc-search"
export {
  VersionSwitcher,
  type SwitcherOption,
  type VersionSwitcherProps,
} from "./docs/version-switcher"
export {
  PostHeader,
  PostListItem,
  PostMeta,
  type Author,
  type PostHeaderProps,
  type PostListItemProps,
} from "./docs/blog"
export {
  Changelog,
  Release,
  ReleaseSection,
  type ReleaseHeadingLevel,
  type ReleaseKind,
  type ReleaseProps,
  type ReleaseSectionType,
} from "./docs/changelog"
export { glowMdxComponents, type GlowMdxComponents } from "./docs/mdx-components"

/* Re-exported so apps never install `sonner` themselves. */
export { toast } from "sonner"
