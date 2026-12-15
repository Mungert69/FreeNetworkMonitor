import { test, expect } from "vitest";
import {
  collectionForGroup,
  findLibraryGuide,
  libraryGroups,
  libraryGuides,
  libraryPath,
} from "./catalog.mjs";

test("library guides have unique slugs and known groups", () => {
  const slugs = libraryGuides.map((guide) => guide.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  const groups = new Set(libraryGroups.map((group) => group.id));
  for (const guide of libraryGuides) {
    expect(groups.has(guide.group)).toBe(true);
    expect(guide.title.length).toBeLessThanOrEqual(80);
    expect(guide.summary.length).toBeGreaterThan(80);
    expect(guide.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
});

test("library paths are canonical main-domain paths", () => {
  for (const guide of libraryGuides) {
    expect(libraryPath(guide.slug)).toBe(
      `/library/${collectionForGroup(guide.group)}/${guide.slug}/`,
    );
    expect(findLibraryGuide(guide.slug)).toBe(guide);
  }
});

test("related guides exist and do not point at themselves", () => {
  for (const guide of libraryGuides) {
    for (const related of guide.related || []) {
      expect(related).not.toBe(guide.slug);
      expect(findLibraryGuide(related), `${guide.slug} -> ${related}`).toBeTruthy();
    }
  }
});
