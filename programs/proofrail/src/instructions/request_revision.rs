use anchor_lang::prelude::*;
use crate::state::{Task, TaskStatus};
use crate::errors::ProofRailError;

#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct RequestRevision<'info> {
    #[account(
        mut,
        seeds = [b"task", task.sponsor.as_ref(), &task_id.to_le_bytes()],
        bump = task.bump
    )]
    pub task: Account<'info, Task>,

    #[account(mut, address = task.sponsor)]
    pub authority: Signer<'info>,
}

pub fn handler(ctx: Context<RequestRevision>, _task_id: u64, feedback: String) -> Result<()> {
    let task = &mut ctx.accounts.task;
    require!(task.status == TaskStatus::Submitted, ProofRailError::TaskNotSubmitted);
    task.status = TaskStatus::NeedsRevision;
    emit!(RevisionRequested { task_id: task.task_id, feedback });
    msg!("ProofRail: Revision requested for task {}", task.task_id);
    Ok(())
}

#[event]
pub struct RevisionRequested {
    pub task_id:  u64,
    pub feedback: String,
}