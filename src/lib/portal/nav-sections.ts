import {
  ArrowUpRight,
  CalendarCheck,
  ClipboardList,
  FileQuestionMark,
  FileText,
  FolderOpen,
  GraduationCap,
  IdCard,
  LayoutDashboard,
  Users,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { brandingConfig } from "@/lib/branding.config";
import type { CurrentUser } from "@/lib/auth/current-user";

export interface NavLeaf {
  href: string;
  label: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  icon: LucideIcon;
  children: NavLeaf[];
}

export type NavSection = NavLeaf | NavGroup;

export function isNavGroup(section: NavSection): section is NavGroup {
  return "children" in section;
}

// The authoritative, role-gated nav tree for the sidebar — every top-level
// section a role can reach lives here, so it's the one place to check or
// extend when a new page needs a nav entry (rather than each page/layout
// hand-rolling its own sub-nav row, as classes/subjects/etc. used to).
export function getNavSections(user: CurrentUser): NavSection[] {
  const canManageAcademics =
    user.isSuperAdmin || user.roles.some((r) => r.role === "principal");
  const isTeacher = user.roles.some((r) => r.role === "teacher");
  const isBursar = user.isSuperAdmin || user.roles.some((r) => r.role === "bursar");
  const isStudent = user.roles.some((r) => r.role === "student");
  const { cbtModule, admissionsModule } = brandingConfig.featureFlags;

  const sections: NavSection[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  ];

  if (canManageAcademics) {
    sections.push({
      label: "Academics",
      icon: GraduationCap,
      children: [
        { href: "/principal/classes", label: "Classes", icon: GraduationCap },
        { href: "/principal/subjects", label: "Subjects", icon: GraduationCap },
        { href: "/principal/staff-assignments", label: "Staff Assignments", icon: GraduationCap },
        { href: "/principal/timetable", label: "Timetable", icon: GraduationCap },
      ],
    });
  }

  if (canManageAcademics && admissionsModule) {
    sections.push({ href: "/principal/admissions", label: "Admissions", icon: ClipboardList });
  }

  if (user.isSuperAdmin) {
    sections.push({ href: "/promotions", label: "Promotions", icon: ArrowUpRight });
    sections.push({ href: "/super-admin/users", label: "Manage Users", icon: Users });
  }

  if (cbtModule) {
    if (canManageAcademics || isTeacher) {
      sections.push({
        label: "CBT",
        icon: FileQuestionMark,
        children: [
          { href: "/cbt/questions", label: "Question Bank", icon: FileQuestionMark },
          { href: "/cbt/exams", label: "Exams", icon: FileQuestionMark },
          { href: "/cbt/grading", label: "Grading", icon: FileQuestionMark },
        ],
      });
    }
    if (isStudent) {
      sections.push({ href: "/cbt", label: "CBT Practice", icon: FileQuestionMark });
    }
  }

  if (isTeacher) {
    sections.push({ href: "/teacher", label: "My Classes", icon: Users });
  }

  if (isBursar) {
    const children: NavLeaf[] = [
      { href: "/bursar", label: "Bursar Dashboard", icon: Wallet },
      { href: "/bursar/fee-structures", label: "Fee Structures", icon: Wallet },
    ];
    if (user.isSuperAdmin) {
      children.push({ href: "/payment-settings", label: "Payment Settings", icon: Wallet });
    }
    sections.push({ label: "Fees & Payments", icon: Wallet, children });
  }

  if (isStudent) {
    sections.push({ href: "/fees", label: "My Fees", icon: Wallet });
    sections.push({ href: "/report-card", label: "My Report Cards", icon: FileText });
    sections.push({ href: "/attendance", label: "My Attendance", icon: CalendarCheck });
    sections.push({ href: "/id-card", label: "My ID Card", icon: IdCard });
    sections.push({ href: "/my-admission", label: "My Admission Documents", icon: FolderOpen });
  }

  return sections;
}

export function isSectionActive(section: NavSection, pathname: string): boolean {
  if (isNavGroup(section)) {
    return section.children.some((child) => isSectionActive(child, pathname));
  }
  return pathname === section.href || pathname.startsWith(`${section.href}/`);
}
