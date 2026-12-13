import {
  Radar, Hammer, TrendingUp, Users, ScrollText, Settings, Archive,
  Layers, Boxes, Rocket, Eye, ShieldCheck, FileText, Factory, LayoutTemplate,
  BookOpen, Sparkles, Copy, Wand2, Monitor, Box, Search, Target, ClipboardCheck,
  Globe, MapPin, Plus, Crosshair, BarChart3, Activity, Dna, Network, Bot,
  BookMarked, LayoutDashboard, Megaphone, UserPlus, Package, Tag, Plug,
  ShieldAlert, CheckCircle, Database, FlaskConical, Brain, Lightbulb, Palette,
  Building2, ClipboardList,
} from "lucide-react";
import { UNIFIED_BUILD_STEPS } from "@/lib/unifiedSteps";

// ─────────────────────────────────────────────────────────────────────────
// ADMIN NAVIGATION
// The sidebar shows only the handful of surfaces used every day, then a
// short row of grouped buttons. Each group opens a dropdown containing the
// pages for that job. Anything legacy, internal or rarely touched lives in
// the last group (Advanced).
// Every entry points at a real route registered in src/App.jsx.
// ─────────────────────────────────────────────────────────────────────────

export const PRIMARY_NAV = [
  { to: "/autonomous-system", label: "Pipeline Overview", icon: Bot, end: true },
  { to: "/lead-engine", label: "Lead Engine", icon: Radar, end: true },
  { to: "/product-catalog", label: "Product Catalog", icon: Package, end: true },
  { to: "/build-studio", label: "Build Studio", icon: LayoutTemplate, end: true },
  { to: "/council-chamber", label: "Council Chamber", icon: Brain, end: true },
  { to: "/employee-portal", label: "Employee Portal", icon: Users, end: true },
];

const AUTO_BUILDER_STEP_ITEMS = UNIFIED_BUILD_STEPS.map((step) => ({
  to: step.to,
  label: `${step.number}. ${step.label}`,
  icon: step.icon,
}));

export const NAV_GROUPS = [
  {
    key: "leads",
    label: "Leads & Prospecting",
    icon: Radar,
    sections: [
      {
        title: "Find",
        items: [
          { to: "/discovery", label: "Business Discovery", icon: Search },
          { to: "/idea-discovery", label: "Autonomous Discovery", icon: Radar },
          { to: "/opportunities", label: "Search Opportunities", icon: Target },
          { to: "/audits", label: "Audits", icon: ClipboardCheck },
          { to: "/prospects", label: "Prospects", icon: Users },
        ],
      },
      {
        title: "Domains & Markets",
        items: [
          { to: "/domains", label: "Domains", icon: Globe },
          { to: "/domain-portfolio", label: "Domain Portfolio", icon: Globe },
          { to: "/domain-acquisition", label: "Domain Acquisition AI", icon: Radar },
          { to: "/markets", label: "Markets", icon: MapPin },
          { to: "/markets/new", label: "New Market", icon: Plus },
        ],
      },
    ],
  },
  {
    key: "build",
    label: "Build & Design",
    icon: Hammer,
    sections: [
      {
        title: "Pipeline",
        items: [
          { to: "/pipeline-catalog", label: "Pipeline Catalog", icon: Layers },
          { to: "/build-queue", label: "Queue System", icon: Boxes },
          { to: "/auto-builder", label: "Auto Builder", icon: Rocket },
          { to: "/preview-factory", label: "Preview Factory", icon: Eye },
          { to: "/qa-repair", label: "QA & Repair", icon: ShieldCheck },
          { to: "/proposals", label: "Proposal Factory", icon: FileText },
        ],
      },
      {
        title: "Assets & Templates",
        items: [
          { to: "/website-factory", label: "Website Factory", icon: Factory },
          { to: "/template-library", label: "Template Library", icon: LayoutTemplate },
          { to: "/prompt-library", label: "Prompt Library", icon: BookOpen },
          { to: "/prompt-transformer", label: "Prompt Transformer", icon: Sparkles },
          { to: "/visualizer-hub", label: "Visualizer Hub", icon: Eye },
          { to: "/walkthrough-studio", label: "3D Walkthroughs", icon: Box },
        ],
      },
      {
        title: "Clone & Rebrand",
        items: [
          { to: "/clone-studio", label: "Clone Studio", icon: Copy },
          { to: "/clone-pipeline", label: "Clone Pipeline", icon: Rocket },
          { to: "/rebrand-studio", label: "Rebrand Studio", icon: Wand2 },
        ],
      },
    ],
  },
  {
    key: "timeline",
    label: "Build Timeline",
    icon: ClipboardList,
    sections: [{ title: "Build Timeline", items: AUTO_BUILDER_STEP_ITEMS }],
  },
  {
    key: "seo",
    label: "SEO & Ranking",
    icon: TrendingUp,
    sections: [
      {
        title: "Rank",
        items: [
          { to: "/rank-engine", label: "Rank Engine", icon: TrendingUp },
          { to: "/ranking-monitor", label: "Ranking Monitor", icon: Activity },
          { to: "/race-to-rank", label: "Race to Rank", icon: Rocket },
          { to: "/seo-accelerator", label: "Page 1 Accelerator", icon: Crosshair },
          { to: "/seo-launch-pad", label: "SEO Launch Pad", icon: Rocket },
        ],
      },
      {
        title: "Optimize",
        items: [
          { to: "/seo-standard", label: "SEO Standard Checklist", icon: ClipboardCheck },
          { to: "/seo-agent", label: "SEO AI Agent", icon: Bot },
          { to: "/serp-blueprint", label: "SERP Competitor Cloner", icon: Crosshair },
          { to: "/gsc-traffic", label: "GSC Traffic", icon: BarChart3 },
          { to: "/website-genomes", label: "Website Genome", icon: Network },
          { to: "/pipeline-dashboard", label: "Growth Pipeline", icon: Activity },
        ],
      },
    ],
  },
  {
    key: "crm",
    label: "Sales & CRM",
    icon: Users,
    sections: [
      {
        title: "Overview",
        items: [
          { to: "/business-suite", label: "Suite Dashboard", icon: LayoutDashboard, end: true },
          { to: "/pipeline", label: "Sales Pipeline", icon: TrendingUp },
        ],
      },
      {
        title: "Records",
        items: [
          { to: "/crm/contacts", label: "Contacts", icon: Users },
          { to: "/crm/accounts", label: "Accounts", icon: Building2 },
          { to: "/crm/deals", label: "Deals", icon: TrendingUp },
          { to: "/crm/activities", label: "Activities", icon: ClipboardCheck },
          { to: "/crm/campaigns", label: "Campaigns", icon: Megaphone },
          { to: "/crm/quotes", label: "Quotes", icon: FileText },
        ],
      },
      {
        title: "Documents",
        items: [
          { to: "/esign/documents", label: "E-Sign Documents", icon: ShieldCheck },
        ],
      },
    ],
  },
  {
    key: "billing",
    label: "Billing",
    icon: ScrollText,
    sections: [
      {
        title: "Billing",
        items: [
          { to: "/billing/invoices", label: "Invoices", icon: ScrollText },
          { to: "/billing/expenses", label: "Expenses", icon: ScrollText },
          { to: "/receipts", label: "Receipts", icon: ScrollText },
          { to: "/approvals", label: "Approvals", icon: CheckCircle },
        ],
      },
    ],
  },
  {
    key: "system",
    label: "System & Admin",
    icon: Settings,
    sections: [
      {
        title: "Setup",
        items: [
          { to: "/client-setup", label: "Client Setup", icon: UserPlus },
          { to: "/employee-management", label: "Employee Management", icon: Users },
          { to: "/admin-packages", label: "Package Gallery", icon: Package },
          { to: "/admin-promo-codes", label: "Promo Codes", icon: Tag },
          { to: "/admin-domain-purchase", label: "Domain Purchaser", icon: Globe },
        ],
      },
      {
        title: "System",
        items: [
          { to: "/connectors", label: "Connectors", icon: Plug },
          { to: "/system-alerts", label: "System Alerts", icon: ShieldAlert },
          { to: "/system-optimization", label: "System Optimization", icon: Sparkles },
          { to: "/settings", label: "Settings", icon: Settings },
        ],
      },
    ],
  },
  {
    key: "advanced",
    label: "Advanced",
    icon: Archive,
    sections: [
      {
        title: "Labs",
        items: [
          { to: "/experiments", label: "Experiments", icon: FlaskConical },
          { to: "/test-lab", label: "Test Lab", icon: FlaskConical },
          { to: "/throw-the-book", label: "Throw The Book", icon: BookOpen },
          { to: "/concepts", label: "Concepts", icon: Lightbulb },
          { to: "/brand-lab", label: "Brand Lab", icon: Palette },
          { to: "/website-lab", label: "Website Lab", icon: Monitor },
          { to: "/marketing-lab", label: "Marketing Lab", icon: Megaphone },
        ],
      },
      {
        title: "Registries",
        items: [
          { to: "/capabilities", label: "Capability Registry", icon: Boxes },
          { to: "/generators", label: "Generator Registry", icon: Factory },
          { to: "/sources", label: "Source Registry", icon: Database },
        ],
      },
      {
        title: "Intelligence",
        items: [
          { to: "/industry-dna", label: "Industry DNA", icon: Dna },
          { to: "/playbooks", label: "Playbooks", icon: BookMarked },
          { to: "/vision-cortex", label: "Vision Cortex (legacy)", icon: Eye },
          { to: "/architect", label: "AI Chief Architect (legacy)", icon: Brain },
        ],
      },
      {
        title: "Workspaces",
        items: [
          { to: "/client-portal", label: "Command Center", icon: LayoutDashboard, end: true },
          { to: "/portal-studio", label: "Xtreme AI Studio", icon: Hammer, end: true },
        ],
      },
    ],
  },
];