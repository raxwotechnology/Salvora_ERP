import { Router } from "express";
import { getPublicContent } from "../lib/content.js";
import { publicRouter as portfolio } from "./portfolio.js";
import { publicRouter as bookings } from "./bookings.js";

const router = Router();
router.use(portfolio);
router.use(bookings);

// Everything the public page needs, in one call: published media only, in display order.
router.get("/content", async (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(await getPublicContent());
});
router.get("/media", async (req, res) => res.json({ media: (await getPublicContent()).media }));
router.get("/categories", async (req, res) =>
  res.json({ categories: (await getPublicContent()).categories }),
);
router.get("/projects/salvora", async (req, res) => {
  const { project, settings } = await getPublicContent();
  res.json({ project, settings });
});

export default router;
