import { pool } from "../config/db.js";

//Normalize text helper
const normalizeText = (text = "") =>
  text.toLowerCase().replace(/\s+/g, " ").trim();

const detectStatus = (text) => {
  const t = normalizeText(text);

  // FINAL SELECTION (only real offer mails)
  if (
    t.includes("final offer") ||
    t.includes("offer letter") ||
    t.includes("we are pleased to offer") ||
    t.includes("you are selected")
  ) {
    return "selected";
  }

  // REJECTION
  if (
    t.includes("unfortunately") ||
    t.includes("regret to inform") ||
    t.includes("not moving forward") ||
    t.includes("not shortlisted") ||
    t.includes("not selected") ||
    t.includes("rejected")
  ) {
    return "rejected";
  }

  // INTERVIEW SCHEDULED
  if (
    t.includes("interview scheduled") ||
    t.includes("schedule interview") ||
    t.includes("meeting invite")
  ) {
    return "scheduled";
  }

  // ROUND CLEARED
  if (
    t.includes("cleared round") ||
    (t.includes("cleared") && t.includes("round")) ||
    (t.includes("passed") && t.includes("round"))
  ) {
    return "round_cleared";
  }

  return "unknown";
};

const detectRoundNumber = (text) => {
  const t = normalizeText(text);

  const match = t.match(/round\s*(\d+)/);
  if (match) return parseInt(match[1], 10);

  if (t.includes("first round")) return 1;
  if (t.includes("second round")) return 2;
  if (t.includes("third round")) return 3;

  return null;
};

const detectCompanyName = (text) => {
  const bracketMatch = text.match(/\[([^\]]+)\]/);
  if (bracketMatch) return bracketMatch[1].trim();

  const atMatch = text.match(/\bat\s+([A-Z][A-Za-z0-9& ]+)/);
  if (atMatch) return atMatch[1].trim();

  return "Unknown Company";
};

const detectRoleTitle = (text) => {
  const match = text.match(/for\s+([A-Za-z0-9 \-]+?)\s+role/i);
  if (match) return match[1].trim();
  return "Unknown Role";
};

export const ingestEmail = async (req, res) => {
  const { to, from, subject, body } = req.body;

  if (!to || !subject || !body) {
    return res
      .status(400)
      .json({ message: "to, subject and body fields are required" });
  }

  try {
    // 1. Find user by email
    const userResult = await pool.query(
      "SELECT id, email FROM users WHERE email = $1",
      [to]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        message: "No user found for this 'to' email",
      });
    }

    const user = userResult.rows[0];
    const fullText = `${subject}\n${body}`;

    // 2. Extract info
    const statusDetected = detectStatus(fullText);
    const roundNumber = detectRoundNumber(fullText);
    const companyName = detectCompanyName(fullText);
    const roleTitle = detectRoleTitle(body);

    console.log("EMAIL DEBUG:", {
      statusDetected,
      roundNumber,
      companyName,
      roleTitle,
    });

    // 3. Log email (optional)
    try {
      await pool.query(
        `INSERT INTO email_events (user_id, email_from, email_to, subject, body, processed)
         VALUES ($1, $2, $3, $4, $5, true)`,
        [user.id, from || null, to, subject, body]
      );
    } catch (_) {}

    // 4. Get interview
    const existingInterview = await pool.query(
      `SELECT * FROM interviews
       WHERE user_id = $1 AND company_name = $2
       ORDER BY created_at DESC
       LIMIT 1`,
      [user.id, companyName]
    );

    let interview = existingInterview.rows[0];

    // 5. Determine new status
    let newStatus = interview?.current_status || "applied";

    if (statusDetected === "selected") {
      newStatus = "selected";
    } else if (statusDetected === "rejected") {
      newStatus = "rejected";
    } else if (statusDetected === "scheduled") {
      newStatus = "in_progress";
    } else if (statusDetected === "round_cleared" && roundNumber !== null) {
      newStatus = `round${roundNumber}`;
    }

    // 6. Create or update interview
    if (!interview) {
      const insertRes = await pool.query(
        `INSERT INTO interviews
         (user_id, company_name, role_title, interview_type, job_type, current_status)
         VALUES ($1, $2, $3, 'real', 'fulltime', $4)
         RETURNING *`,
        [user.id, companyName, roleTitle, newStatus]
      );
      interview = insertRes.rows[0];
    } else if (newStatus !== interview.current_status) {
      const updateRes = await pool.query(
        `UPDATE interviews SET current_status = $1, updated_at = NOW()
         WHERE id = $2 RETURNING *`,
        [newStatus, interview.id]
      );
      interview = updateRes.rows[0];
    }

    // 7. Add round entry
    let round = null;

    if (roundNumber !== null) {
      let verdict = "pending";

      if (statusDetected === "rejected") verdict = "fail";
      if (statusDetected === "round_cleared" || statusDetected === "selected")
        verdict = "pass";

      const roundRes = await pool.query(
        `INSERT INTO interview_rounds
         (interview_id, round_number, round_type, verdict, feedback)
         VALUES ($1, $2, NULL, $3, $4) RETURNING *`,
        [
          interview.id,
          roundNumber,
          verdict,
          `Auto-created from email: "${subject}"`,
        ]
      );
      round = roundRes.rows[0];
    }

    res.status(201).json({
      message: "Email processed",
      parsed: { statusDetected, roundNumber, companyName, roleTitle },
      interview,
      round,
    });
  } catch (err) {
    console.error("ingestEmail error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
