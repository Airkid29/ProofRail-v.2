use anchor_lang::prelude::*;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum TaskStatus {
    Open,
    InProgress,
    Submitted,
    Validated,
    Rejected,
    NeedsRevision,
    Refunded,
}

impl Default for TaskStatus {
    fn default() -> Self { TaskStatus::Open }
}

#[account]
#[derive(Default)]
pub struct Task {
    pub task_id:         u64,           // 8
    pub sponsor:         Pubkey,        // 32
    pub contributor:     Pubkey,        // 32
    pub title:           String,        // 4 + 100
    pub description:     String,        // 4 + 500
    pub criteria:        String,        // 4 + 500
    pub reward_lamports: u64,           // 8
    pub deadline:        i64,           // 8
    pub status:          TaskStatus,    // 1
    pub submission_hash: String,        // 4 + 200
    pub ai_score:        u8,            // 1
    pub created_at:      i64,           // 8
    pub completed_at:    i64,           // 8
    pub bump:            u8,            // 1
    pub vault_bump:      u8,            // 1
}

impl Task {
    // discriminator(8) + task_id(8) + sponsor(32) + contributor(32)
    // + title(4+100) + description(4+500) + criteria(4+500)
    // + reward(8) + deadline(8) + status(1) + submission_hash(4+200)
    // + ai_score(1) + created_at(8) + completed_at(8) + bump(1) + vault_bump(1)
    pub const LEN: usize = 8 + 8 + 32 + 32
        + (4 + 100) + (4 + 500) + (4 + 500)
        + 8 + 8 + 1 + (4 + 200)
        + 1 + 8 + 8 + 1 + 1;
}