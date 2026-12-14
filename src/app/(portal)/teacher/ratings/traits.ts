import type { Database } from "@/types/database.types";

type TraitCategory = Database["public"]["Enums"]["trait_category"];

export const TRAITS: { category: TraitCategory; name: string }[] = [
  { category: "affective", name: "Punctuality" },
  { category: "affective", name: "Attendance" },
  { category: "affective", name: "Neatness" },
  { category: "affective", name: "Politeness" },
  { category: "affective", name: "Honesty" },
  { category: "affective", name: "Relationship with others" },
  { category: "affective", name: "Self-control" },
  { category: "affective", name: "Attentiveness" },
  { category: "psychomotor", name: "Handwriting" },
  { category: "psychomotor", name: "Verbal fluency" },
  { category: "psychomotor", name: "Musical skill" },
  { category: "psychomotor", name: "Craft/handiwork" },
  { category: "psychomotor", name: "Games/sports" },
  { category: "psychomotor", name: "Drawing/painting" },
];

export function traitFieldName(category: TraitCategory, name: string) {
  return `rating__${category}__${name}`;
}
