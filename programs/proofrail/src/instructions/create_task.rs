use anchor_lang::prelude::*;
use anchor_lang::system_program;
use crate::state::{Task, TaskStatus};
use crate::errors::ProofRailError;

#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct CreateTask<'info> {
    #[account(
        init,
        payer = sponsor,
        space = Task::LEN,
        seeds = [b"task", sponsor.key().as_ref(), &task_id.to_le_bytes()],
        bump
    )]
    pub task: Account<'info, Task>,

    /// CHECK: Vault PDA pour stocker les SOL en escrow
    #[account(
        mut,
        seeds = [b"vault", task.key().as_ref()],
        bump
    )]
    pub vault: SystemAccount<'info>,

    #[account(mut)]
    pub sponsor: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<CreateTask>,
    task_id: u64,
    title: String,
    description: String,
    criteria: String,
    reward_lamports: u64,
    deadline: i64,
) -> Result<()> {
    require!(!title.is_empty(),        ProofRailError::EmptyTitle);
    require!(title.len() <= 100,       ProofRailError::TitleTooLong);
    require!(!criteria.is_empty(),     ProofRailError::EmptyCriteria);
    require!(criteria.len() <= 500,    ProofRailError::CriteriaTooLong);
    require!(description.len() <= 500, ProofRailError::DescriptionTooLong);
    require!(reward_lamports > 0,      ProofRailError::ZeroReward);

    let clock = Clock::get()?;
    require!(deadline > clock.unix_timestamp, ProofRailError::DeadlineInPast);

    // Transférer les SOL dans le vault
    system_program::transfer(
        CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: ctx.accounts.sponsor.to_account_info(),
                to:   ctx.accounts.vault.to_account_info(),
            },
        ),
        reward_lamports,
    )?;

    let task      = &mut ctx.accounts.task;
    let task_bump = ctx.bumps.task;
    let vault_bump = ctx.bumps.vault;

    task.task_id         = task_id;
    task.sponsor         = ctx.accounts.sponsor.key();
    task.contributor     = Pubkey::default();
    task.title           = title;
    task.description     = description;
    task.criteria        = criteria;
    task.reward_lamports = reward_lamports;
    task.deadline        = deadline;
    task.status          = TaskStatus::Open;
    task.submission_hash = String::new();
    task.ai_score        = 0;
    task.created_at      = clock.unix_timestamp;
    task.completed_at    = 0;
    task.bump            = task_bump;
    task.vault_bump      = vault_bump;

    emit!(TaskCreated {
        task_id,
        sponsor: ctx.accounts.sponsor.key(),
        reward_lamports,
        deadline,
    });

    msg!("ProofRail: Task {} created, {} lamports locked in escrow", task_id, reward_lamports);
    Ok(())
}

#[event]
pub struct TaskCreated {
    pub task_id:         u64,
    pub sponsor:         Pubkey,
    pub reward_lamports: u64,
    pub deadline:        i64,
}