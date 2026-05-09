const express = require("express");
const { verifySubmission } = require("../services/aiVerifier");

const router = express.Router();

/**
 * POST /api/verify
 * Valide une soumission de preuve à l'aide de l'IA
 * 
 * Body:
 *   - taskTitle: string
 *   - taskDesc: string
 *   - taskCriteria: string
 *   - submission: string
 */
router.post("/", async (req, res) => {
  try {
    const { taskTitle, taskDesc, taskCriteria, submission } = req.body;

    if (!submission) {
      return res.status(400).json({ error: "submission is required", success: false });
    }

    console.log(`[/api/verify] Evaluating submission of ${submission.length} chars for task: ${taskTitle}`);

    const result = await verifySubmission({
      taskTitle, taskDesc, taskCriteria, submission
    });

    res.json({
      success: true,
      score: result.score,
      decision: result.decision,
      explanation: result.explanation,
      suggestions: result.suggestions,
      criteria_check: result.criteria_check,
      is_demo: result._demo || false
    });
  } catch (err) {
    console.error("[/api/verify] Error:", err.message);
    res.status(500).json({ error: err.message, success: false });
  }
});

module.exports = router;
