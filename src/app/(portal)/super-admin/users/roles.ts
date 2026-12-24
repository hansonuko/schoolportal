import type { Database } from "@/types/database.types";

export type AppRole = Database["public"]["Enums"]["app_role"];

export const ROLE_OPTIONS: { value: AppRole; label: string }[] = [
  { value: "super_admin", label: "Super Admin" },
  { value: "principal", label: "Principal" },
  { value: "teacher", label: "Teacher" },
  { value: "bursar", label: "Bursar" },
  { value: "parent", label: "Parent" },
  { value: "student", label: "Student" },
];

// Matches the division_required_for_staff check constraint on user_roles —
// only these two roles carry division_id = null.
export function roleRequiresDivision(role: string): boolean {
  return role !== "super_admin" && role !== "parent";
}
