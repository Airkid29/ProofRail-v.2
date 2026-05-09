use anchor_lang::prelude::*;
use crate::state::{Task, TaskStatus};
use crate::errors::ProofRailError;

#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct AcceptTask<'info> {
    #[account(
        mut,
        seeds = [b"task", task.sponsor.as_ref(), &task_id.to_le_bytes()],
        bump = task.bump
    )]
    pub task: Account<'info, Task>,

    #[account(mut)]
    pub contributor: Signer<'info>,
}

pub fn handler(ctx: Context<AcceptTask>, _task_id: u64) -> Result<()> {
    let task  = &mut ctx.accounts.task;
    let clock = Clock::get()?;

    require!(task.status == TaskStatus::Open,          ProofRailError::TaskNotOpen);
    require!(task.sponsor != ctx.accounts.contributor.key(), ProofRailError::SponsorCannotContribute);
    require!(clock.unix_timestamp < task.deadline,     ProofRailError::DeadlinePassed);

    task.contributor = ctx.accounts.contributor.key();
    task.status      = TaskStatus::InProgress;

    emit!(TaskAccepted {
        task_id:     task.task_id,
        contributor: ctx.accounts.contributor.key(),
    });

    msg!("ProofRail: Task {} accepted by {}", task.task_id, ctx.accounts.contributor.key());
    Ok(())
}

#[event]
pub struct TaskAccepted {
    pub task_id:     u64,
    pub contributor: Pubkey,
}