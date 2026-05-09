use anchor_lang::prelude::*;

pub mod errors;
pub mod instructions;
pub mod state;

use instructions::*;

declare_id!("REMPLACER_APRES_DEPLOY");

#[program]
pub mod proofrail {
    use super::*;

    /// Crée une tâche et verrouille les SOL en escrow dans le PDA vault
    pub fn create_task(
        ctx: Context<CreateTask>,
        task_id: u64,
        title: String,
        description: String,
        criteria: String,
        reward_lamports: u64,
        deadline: i64,
    ) -> Result<()> {
        instructions::create_task::handler(
            ctx, task_id, title, description, criteria, reward_lamports, deadline
        )
    }

    /// Accepte une tâche (le contributeur s'assigne)
    pub fn accept_task(ctx: Context<AcceptTask>, task_id: u64) -> Result<()> {
        instructions::accept_task::handler(ctx, task_id)
    }

    /// Soumet une preuve de complétion
    pub fn submit_proof(
        ctx: Context<SubmitProof>,
        task_id: u64,
        submission_hash: String,
    ) -> Result<()> {
        instructions::submit_proof::handler(ctx, task_id, submission_hash)
    }

    /// Valide la tâche et libère les SOL vers le contributeur
    pub fn validate_and_pay(
        ctx: Context<ValidateAndPay>,
        task_id: u64,
        ai_score: u8,
    ) -> Result<()> {
        instructions::validate_and_pay::handler(ctx, task_id, ai_score)
    }

    /// Rejette la tâche (score trop bas)
    pub fn reject_task(
        ctx: Context<RejectTask>,
        task_id: u64,
        ai_score: u8,
        reason: String,
    ) -> Result<()> {
        instructions::reject_task::handler(ctx, task_id, ai_score, reason)
    }

    /// Demande une révision
    pub fn request_revision(
        ctx: Context<RequestRevision>,
        task_id: u64,
        feedback: String,
    ) -> Result<()> {
        instructions::request_revision::handler(ctx, task_id, feedback)
    }

    /// Rembourse le sponsor si deadline dépassée
    pub fn refund_sponsor(ctx: Context<RefundSponsor>, task_id: u64) -> Result<()> {
        instructions::refund_sponsor::handler(ctx, task_id)
    }
}