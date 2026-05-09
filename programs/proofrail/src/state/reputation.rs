use anchor_lang::prelude::*;

#[account]
#[derive(Default)]
pub struct Reputation {
    pub contributor:      Pubkey,   // 32
    pub tasks_completed:  u64,      // 8
    pub tasks_rejected:   u64,      // 8
    pub total_earned:     u64,      // 8  (lamports)
    pub reputation_score: u64,      // 8
    pub last_updated:     i64,      // 8
    pub bump:             u8,       // 1
}

impl Reputation {
    pub const LEN: usize = 8 + 32 + 8 + 8 + 8 + 8 + 8 + 1;

    pub fn compute_score(&self) -> u64 {
        let raw     = self.tasks_completed.saturating_mul(100);
        let penalty = self.tasks_rejected.saturating_mul(30);
        raw.saturating_sub(penalty).min(1000)
    }
}