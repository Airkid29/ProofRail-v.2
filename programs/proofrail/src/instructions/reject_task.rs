use anchor_lang::prelude::*;
use crate::state::{Task, TaskStatus, Reputation};
use crate::errors::ProofRailError;

#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct RejectTask<'info> {
    #[account(
        mut,
        seeds = [b"task", task.sponsor.as_ref(), &task_id.to_le_bytes()],
        bump = task.bump
    )]
    pub task: Account<'info, Task>,

    #[account(
        init_if_needed,
        payer = authority,
        space = Reputation::LEN,
        seeds = [b"reputation", task.contributor.as_ref()],
        bump
    )]
    pub reputation: Account<'info, Reputation>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<RejectTask>, _task_id: u64, ai_score: u8, reason: String) -> Result<()> {
    let task = &mut ctx.accounts.task;
    require!(ctx.accounts.authority.key() == task.sponsor, ProofRailError::Unauthorized);
    require!(task.status == TaskStatus::Submitted, ProofRailError::TaskNotSubmitted);

    let contributor = task.contributor;
    task.status   = TaskStatus::Rejected;
    task.ai_score = ai_score;

    let rep  = &mut ctx.accounts.reputation;
    let clock = Clock::get()?;
    rep.contributor      = contributor;
    rep.tasks_rejected   = rep.tasks_rejected.saturating_add(1);
    rep.reputation_score = rep.compute_score();
    rep.last_updated     = clock.unix_timestamp;

    emit!(TaskRejected { task_id: task.task_id, contributor, ai_score, reason });
    msg!("ProofRail: Task {} rejected. Score={}", task.task_id, ai_score);
    Ok(())
}

#[event]
pub struct TaskRejected {
    pub task_id:     u64,
    pub contributor: Pubkey,
    pub ai_score:    u8,
    pub reason:      String,
}