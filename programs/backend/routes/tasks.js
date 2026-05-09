const express = require("express");
const router  = express.Router();
const { query, queryOne, run }          = require("../db");
const { verifySubmission }              = require("../services/aiVerifier");
const { validateAndPay, rejectTask, requestRevision } = require("../services/solanaService");

router.get("/", (req, res) => {
  const { status, category, sponsor } = req.query;
  let sql = "SELECT * FROM tasks WHERE 1=1";
  const params = [];
  if (status)   { sql += " AND status = ?";          params.push(status); }
  if (category) { sql += " AND category = ?";        params.push(category); }
  if (sponsor)  { sql += " AND sponsor_address = ?"; params.push(sponsor.toLowerCase()); }
  sql += " ORDER BY created_at DESC LIMIT 100";
  res.json({ success: true, data: query(sql, params) });
});

router.get("/:id", (req, res) => {
  const task = queryOne("SELECT * FROM tasks WHERE id = ?", [req.params.id]);
  if (!task) return res.status(404).json({ error: "Not found" });
  const submissions = query(
    "SELECT * FROM submissions WHERE task_id = ? ORDER BY submitted_at DESC",
    [task.id]
  );
  res.json({ success: true, data: { ...task, submissions } });
});

router.post("/", (req, res) => {
  const { sponsor_address, title, description, criteria, reward_lamports, deadline, category, chain_task_id } = req.body;
  if (!sponsor_address || !title || !description || !criteria || !reward_lamports || !deadline)
    return res.status(400).json({ error: "Missing required fields" });

  const result = run(
    `INSERT INTO tasks (sponsor_address,title,description,criteria,reward_wei,deadline,category,chain_task_id,status)
     VALUES (?,?,?,?,?,?,?,?,'open')`,
    [sponsor_address, title, description, criteria,
     reward_lamports.toString(), Number(deadline),
     category || "general", chain_task_id || null]
  );
  res.status(201).json({ success: true, data: queryOne("SELECT * FROM tasks WHERE id = ?", [result.lastInsertRowid]) });
});

router.patch("/:id/chain", (req, res) => {
  run("UPDATE tasks SET chain_task_id=?,updated_at=unixepoch() WHERE id=?",
    [req.body.chain_task_id, req.params.id]);
  res.json({ success: true });
});

router.post("/:id/submit", async (req, res) => {
  const { contributor_address, content } = req.body;
  const task = queryOne("SELECT * FROM tasks WHERE id = ?", [req.params.id]);
  if (!task) return res.status(404).json({ error: "Not found" });

  const subId = run(
    "INSERT INTO submissions (task_id,contributor_address,content,status) VALUES (?,?,?,'pending')",
    [task.id, contributor_address, content]
  ).lastInsertRowid;

  run("UPDATE tasks SET status='submitted',updated_at=unixepoch() WHERE id=?", [task.id]);
  triggerAI(task, subId, content).catch(console.error);

  res.status(201).json({ success: true, data: queryOne("SELECT * FROM submissions WHERE id=?", [subId]) });
});

router.get("/:id/verify", (req, res) => {
  const sub = queryOne(
    "SELECT * FROM submissions WHERE task_id=? ORDER BY submitted_at DESC LIMIT 1",
    [req.params.id]
  );
  if (!sub) return res.status(404).json({ error: "No submission" });
  res.json({ success: true, data: sub });
});

async function triggerAI(task, submissionId, content) {
  try {
    const result = await verifySubmission({
      taskTitle:    task.title,
      taskDesc:     task.description,
      taskCriteria: task.criteria,
      submission:   content
    });

    run(
      `UPDATE submissions SET ai_score=?,ai_decision=?,ai_explanation=?,ai_suggestions=?,status=?,verified_at=unixepoch() WHERE id=?`,
      [result.score, result.decision, result.explanation, result.suggestions || "",
       result.decision === "validated" ? "approved" : result.decision === "needs_revision" ? "revision" : "rejected",
       submissionId]
    );

    const sponsor = task.sponsor_address;
    const chainId = task.chain_task_id;

    if (result.decision === "validated") {
      if (chainId) await validateAndPay(sponsor, chainId, result.score);
      run("UPDATE tasks SET status='validated',updated_at=unixepoch() WHERE id=?", [task.id]);
    } else if (result.decision === "needs_revision") {
      if (chainId) await requestRevision(sponsor, chainId, result.explanation);
      run("UPDATE tasks SET status='needs_revision',updated_at=unixepoch() WHERE id=?", [task.id]);
    } else {
      if (chainId) await rejectTask(sponsor, chainId, result.score, result.explanation);
      run("UPDATE tasks SET status='rejected',updated_at=unixepoch() WHERE id=?", [task.id]);
    }
  } catch(e) {
    console.error("[AI]", e.message);
    run("UPDATE submissions SET status='error' WHERE id=?", [submissionId]);
  }
}

module.exports = router;