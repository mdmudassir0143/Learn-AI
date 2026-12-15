import { expect, test } from "vitest";
import { LIBRARY, PROJECTS } from "@/lib/course";
import { projectWeeks, TOPIC_ORDER, TOPICS } from "@/lib/shelf";

test("every library resource has a topic", () => {
  expect(LIBRARY.filter((r) => !TOPIC_ORDER.includes(TOPICS[r.name])).map((r) => r.name)).toEqual([]);
});

test("project weeks come from the plan's wording", () => {
  expect(projectWeeks("Weeks 1 to 4")).toEqual([1, 4]);
  expect(projectWeeks("User talks from week 3, build in weeks 24 and 25")).toEqual([24, 25]);
  for (const p of PROJECTS) { const [a, b] = projectWeeks(p.when); expect(a).toBeLessThanOrEqual(b); }
});
