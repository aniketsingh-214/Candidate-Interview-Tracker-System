import { pool } from "../config/db.js";

export const getInterviews = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `SELECT *
       FROM interviews
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Get interviews error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
