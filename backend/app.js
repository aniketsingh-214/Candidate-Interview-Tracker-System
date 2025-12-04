import express from "express";
import cors from "cors";
import authRoutes from "./src/routes/authRoutes.js";
import interviewRoutes from "./src/routes/interviewRoutes.js";
import dashboardRoutes from "./src/routes/dashboardRoutes.js";
import emailRoutes from "./src/routes/emailRoutes.js"; 

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Interview Dashboard API running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use("/api/email", emailRoutes); 

export default app;
