import {
  Activity,
  FileText,
  LayoutDashboard,
  Library,
  MessageSquare,
  Settings,
  Shapes,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** 이 화면을 채우는 커리큘럼 주제 번호 */
  topics: string;
};

export const NAV_MAIN: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, topics: "18" },
  { href: "/assistant", label: "AI Assistant", icon: MessageSquare, topics: "01–10" },
  { href: "/documents", label: "Documents", icon: FileText, topics: "02, 03, 11" },
  { href: "/knowledge", label: "Knowledge Base", icon: Library, topics: "12–14" },
  { href: "/automation", label: "Automation", icon: Workflow, topics: "15–17" },
  { href: "/monitoring", label: "Monitoring", icon: Activity, topics: "18" },
];

export const NAV_SYSTEM: NavItem[] = [
  { href: "/settings", label: "Settings", icon: Settings, topics: "06, 08, 10, 19" },
  { href: "/ui", label: "UI Components", icon: Shapes, topics: "-" },
];

export const ALL_NAV = [...NAV_MAIN, ...NAV_SYSTEM];
