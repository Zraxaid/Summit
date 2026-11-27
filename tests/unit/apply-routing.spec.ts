import { expect, test } from "@playwright/test";

import { resolveNotificationRouting } from "@/lib/lead/routing";

test("application emails reach recruiting@ when sending from the verified Summit domain", () => {
  const r = resolveNotificationRouting({ LEAD_NOTIFICATION_FROM: "Summit Impact Group <leads@summitimpactgroup.co>", LEAD_NOTIFICATION_EMAIL: "recruiting@summitimpactgroup.co" });
  expect(r.recipients).toEqual(["recruiting@summitimpactgroup.co"]);
  expect(r.recipientOverridden).toBe(false);
});
