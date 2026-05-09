use anchor_lang::prelude::*;
use crate::state::{Task, TaskStatus};
use crate::errors::ProofRailError;

#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct SubmitProof<'info> {
    #[account(
        mut,
        seeds = [b"task", task.sponsor.as_ref(), &task_id.to_le_bytes()],
        bump = task.bump
    )]
    pub task: Account<'info, Task>,

    #[account(mut, address = task.contributor)]
    pub contributor: Signer<'info>,
}

pub fn handler(ctx: Context<SubmitProof>, _task_id: u64, submission_hash: String) -> Result<()> {
    let task  = &mut ctx.accounts.task;
    let clock = Clock::get()?;

    require!(
        task.status == TaskStatus::InProgress || task.status == TaskStatus::NeedsRevision,
        ProofRailError::InvalidStatusForSubmission
    );
    require!(clock.unix_timestamp < task.deadline, ProofRailError::DeadlinePassed);
    require!(!submission_hash.is_empty(),           ProofRailError::EmptySubmission);

    task.submission_hash = submission_hash.clone();
    task.status          = TaskStatus::Submitted;

    emit!(ProofSubmitted {
        task_id:         task.task_id,
        contributor:     ctx.accounts.contributor.key(),
        submission_hash,
    });

    msg!("ProofRail: Proof submitted for task {}", task.task_id);
    Ok(())
}

#[event]
pub struct ProofSubmitted {
    pub task_id:         u64,
    pub contributor:     Pubkey,
    pub submission_hash: String,
}