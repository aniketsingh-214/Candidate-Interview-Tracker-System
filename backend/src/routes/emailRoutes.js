import { Router } from "express";
import { ingestEmail } from "../controllers/emailController.js";

const router = Router();

router.post("/ingest", ingestEmail);

export default router;
