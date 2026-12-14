import {
  Radar, Hammer, TrendingUp, Users, Settings, Search, Target, ClipboardCheck,
  Globe, MapPin, Plus, Layers, Boxes, Rocket, Eye, ShieldCheck, FileText,
  Factory, LayoutTemplate, BookOpen, Sparkles, Box, Copy, Wand2, Crosshair,
  Activity, ClipboardList, BarChart3, Network, LayoutDashboard, Megaphone,
  Building2, ShieldAlert, Database, FlaskConical, Brain, Lightbulb, Palette,
  Monitor, BookMarked, Dna, Plug, Package, Tag, UserPlus, CheckCircle,
  ScrollText, Bot, Mic, Map,
} from "lucide-react";
import { UNIFIED_BUILD_STEPS } from "@/lib/unifiedSteps";

// ─────────────────────────────────────────────────────────────────────────
// ADMIN NAVIGATION
// The sidebar is the six jobs the business actually does, plus one overview.
// Each job is a single button; its pages open grouped in a dropdown. Anything
// that is setup, health, lab or legacy lives inside System.
// Every entry points at a real route registered in src/App.jsx.
// ─────────────────────────────────────────────────────────────────────────

export const PRIMARY_NAV = [
  { to: "/operator", label: "Dashboard", icon: Activity, end: true },
];

const BUILD_TIMELINE = UNIFIED_BUILD_STEPS.map((step) => ({
  to: step.to,
  label: `${step.number}. ${step.label}`,
  icon: step.icon,
}));

export const NAV_GROUPS = [
  {
    key: "leads",
    label: "Leads",
    icon: Radar,
    sections: [
      {
        title: "Today",
        items: [
          { to: "/lead-engine", label: "Lead Engine", icon: Radar },
          { to: "/discovery", label: "Business Discovery", icon: Search },
          { to: "/audits", label: "Audits", icon: ClipboardCheck },
          { to: "/prospects", label: "Prospects", icon: Users },
        ],
      },
      {
        title: "Opportunity",
        items: [
          { to: "/opportunities", label: "Search Opportunities", icon: Target },
          { to: "/idea-discovery", label: "Autonomous Discovery", icon: Radar },
          { to: "/markets", label: "Markets", icon: MapPin },
          { to: "/markets/new", label: "New Market", icon: Plus },
        ],
      },
      {
        title: "Domains",
        items: [
          { to: "/domains", label: "Domains", icon: Globe },
          { to: "/domain-portfolio", label: "Domain Portfolio", icon: Globe },
          { to: "/domain-acquisition", label: "Domain Acquisition AI", icon: Crosshair },
        ],
      },
    ],
  },
  {
    key: "build",
    label: "Build",
    icon: Hammer,
    sections: [
      {
        title: "Production",
        items: [
          { to: "/build-studio", label: "Build Studio", icon: LayoutTemplate },
          { to: "/auto-builder", label: "Auto Builder", icon: Rocket },
          { to: "/build-queue", label: "Queue System", icon: Boxes },
          { to: "/pipeline-catalog", label: "Pipeline Catalog", icon: Layers },
          { to: "/preview-factory", label: "Preview Factory", icon: Eye },
          { to: "/qa-repair", label: "QA & Repair", icon: ShieldCheck },
          { to: "/proposals", label: "Proposal Factory", icon: FileText },
        ],
      },
      {
        title: "Assets",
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
      {
        title: "Timeline",
        items: BUILD_TIMELINE,
      },
    ],
  },
  {
    key: "grow",
    label: "Grow",
    icon: TrendingUp,
    sections: [
      {
        title: "Rank",
        items: [
          { to: "/rank-engine", label: "Rank Engine", icon: TrendingUp },
          { to: "/ranking-monitor", label: "Ranking Monitor", icon: Activity },
          { to: "/race-to-rank", label: "Race To Rank", icon: Rocket },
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
    key: "sell",
    label: "Sell",
    icon: Users,
    sections: [
      {
        title: "Pipeline",
        items: [
          { to: "/business-suite", label: "Suite Dashboard", icon: LayoutDashboard },
          { to: "/pipeline", label: "Sales Pipeline", icon: TrendingUp },
          { to: "/crm/deals", label: "Deals", icon: TrendingUp },
          { to: "/crm/quotes", label: "Quotes", icon: FileText },
        ],
      },
      {
        title: "Records",
        items: [
          { to: "/crm/contacts", label: "Contacts", icon: Users },
          { to: "/crm/accounts", label: "Accounts", icon: Building2 },
          { to: "/crm/activities", label: "Activities", icon: ClipboardCheck },
          { to: "/crm/campaigns", label: "Campaigns", icon: Megaphone },
        ],
      },
      {
        title: "Documents",
        items: [
          { to: "/esign/documents", label: "E-Sign Documents", icon: ShieldCheck },
          { to: "/approvals", label: "Approvals", icon: CheckCircle },
        ],
      },
      {
        title: "Money",
        items: [
          { to: "/billing/invoices", label: "Invoices", icon: ScrollText },
          { to: "/billing/expenses", label: "Expenses", icon: ScrollText },
          { to: "/receipts", label: "Receipts", icon: ScrollText },
        ],
      },
    ],
  },
  {
    key: "agents",
    label: "Agents",
    icon: Brain,
    sections: [
      {
        title: "AI Team",
        items: [
          { to: "/voice-console", label: "Voice Console", icon: Mic },
          { to: "/knowledge", label: "Company Knowledge", icon: BookOpen },
          { to: "/roadmap", label: "System Roadmap", icon: Map },
          { to: "/council-chamber", label: "Council Chamber", icon: Brain },
          { to: "/architect", label: "AI Chief Architect", icon: Brain },
          { to: "/vision-cortex", label: "Vision Cortex", icon: Eye },
        ],
      },
      {
        title: "Team",
        items: [
          { to: "/employee-portal", label: "Employee Portal", icon: Users },
          { to: "/employee-management", label: "Employee Management", icon: UserPlus },
        ],
      },
    ],
  },
  {
    key: "system",
    label: "System",
    icon: Settings,
    sections: [
      {
        title: "Setup",
        items: [
          { to: "/settings", label: "Settings", icon: Settings },
          { to: "/connectors", label: "Connectors", icon: Plug },
          { to: "/admin-packages", label: "Package Gallery", icon: Package },
          { to: "/admin-promo-codes", label: "Promo Codes", icon: Tag },
          { to: "/admin-domain-purchase", label: "Domain Purchaser", icon: Globe },
        ],
      },
      {
        title: "Health",
        items: [
          { to: "/system-alerts", label: "System Alerts", icon: ShieldAlert },
          { to: "/system-optimization", label: "System Optimization", icon: Sparkles },
          { to: "/system-review", label: "System Review", icon: ClipboardCheck },
          { to: "/test-lab", label: "Test Lab", icon: FlaskConical },
        ],
      },
      {
        title: "Workspaces",
        items: [
          { to: "/client-portal", label: "Command Center", icon: LayoutDashboard },
          { to: "/business-generator", label: "Client Pipeline", icon: UserPlus },
          { to: "/portal-studio", label: "Xtreme AI Studio", icon: Hammer },
          { to: "/projects", label: "Projects", icon: Layers },
          { to: "/assistant", label: "Assistant", icon: Bot },
        ],
      },
      {
        title: "Labs",
        items: [
          { to: "/experiments", label: "Experiments", icon: FlaskConical },
          { to: "/brand-lab", label: "Brand Lab", icon: Palette },
          { to: "/website-lab", label: "Website Lab", icon: Monitor },
          { to: "/marketing-lab", label: "Marketing Lab", icon: Megaphone },
          { to: "/concepts", label: "Concepts", icon: Lightbulb },
          { to: "/throw-the-book", label: "Throw The Book", icon: BookOpen },
        ],
      },
      {
        title: "Registries",
        items: [
          { to: "/capabilities", label: "Capability Registry", icon: Boxes },
          { to: "/generators", label: "Generator Registry", icon: Factory },
          { to: "/sources", label: "Source Registry", icon: Database },
          { to: "/industry-dna", label: "Industry DNA", icon: Dna },
          { to: "/playbooks", label: "Playbooks", icon: BookMarked },
        ],
      },
      {
        title: "Archive",
        items: [
          { to: "/client-setup", label: "Client Setup", icon: UserPlus },
          { to: "/signatures", label: "Signatures", icon: ClipboardList },
        ],
      },
    ],
  },
];