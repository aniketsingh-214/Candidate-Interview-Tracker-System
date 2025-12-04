import { Router } from "express";
import {
  getInterviews,
} from "../controllers/interviewController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", getInterviews);

export default router;
