import { pool } from "../config/db.js";

export const getDashboard = async (req, res) => {
  const userId = req.user.id;

  try {
    // Total interviews, by type, by status
    const interviewsStats = await pool.query(
      `SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE interview_type = 'mock') AS mock_count,
        COUNT(*) FILTER (WHERE interview_type = 'real') AS real_count,
        COUNT(*) FILTER (WHERE current_status = 'applied') AS applied_count,
        COUNT(*) FILTER (WHERE current_status LIKE 'round%') AS in_progress_count,
        COUNT(*) FILTER (WHERE current_status = 'rejected') AS rejected_count,
        COUNT(*) FILTER (WHERE current_status = 'selected') AS selected_count
       FROM interviews
       WHERE user_id = $1`,
      [userId]
    );

    const interviewRow = interviewsStats.rows[0];

    // Rounds stats
    const roundsStats = await pool.query(
      `SELECT 
         COUNT(*) AS total_rounds,
         AVG(rounds_per_interview) AS avg_rounds
       FROM (
         SELECT i.id, COUNT(r.id) AS rounds_per_interview
         FROM interviews i
         LEFT JOIN interview_rounds r ON i.id = r.interview_id
         WHERE i.user_id = $1
         GROUP BY i.id
       ) sub`,
      [userId]
    );

    const roundRow = roundsStats.rows[0];

    res.json({
      totalInterviews: Number(interviewRow.total || 0),
      mockCount: Number(interviewRow.mock_count || 0),
      realCount: Number(interviewRow.real_count || 0),
      statusCount: {
        applied: Number(interviewRow.applied_count || 0),
        inProgress: Number(interviewRow.in_progress_count || 0),
        rejected: Number(interviewRow.rejected_count || 0),
        selected: Number(interviewRow.selected_count || 0),
      },
      totalRounds: Number(roundRow.total_rounds || 0),
      avgRoundsPerInterview: roundRow.avg_rounds
        ? Number(roundRow.avg_rounds).toFixed(2)
        : "0.00",
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
