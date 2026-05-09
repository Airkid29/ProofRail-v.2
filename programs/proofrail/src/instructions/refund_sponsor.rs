use anchor_lang::prelude::*;
use crate::state::{Task, TaskStatus};
use crate::errors::ProofRailError;

#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct RefundSponsor<'info> {
    #[account(
        mut,
        seeds = [b"task", sponsor.key().as_ref(), &task_id.to_le_bytes()],
        bump = task.bump,
        has_one = sponsor
    )]
    pub task: Account<'info, Task>,

    /// CHECK: Vault PDA
    #[account(
        mut,
        seeds = [b"vault", task.key().as_ref()],
        bump = task.vault_bump
    )]
    pub vault: SystemAccount<'info>,

    #[account(mut)]
    pub sponsor: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<RefundSponsor>, task_id: u64) -> Result<()> {
    let task  = &ctx.accounts.task;
    let clock = Clock::get()?;

    require!(
        task.status == TaskStatus::Open || task.status == TaskStatus::InProgress,
        ProofRailError::TaskNotOpen
    );
    require!(clock.unix_timestamp > task.deadline, ProofRailError::DeadlineNotPassed);

    let amount       = task.reward_lamports;
    let task_key     = ctx.accounts.task.key();
    let vault_bump   = task.vault_bump;

    let vault_seeds: &[&[&[u8]]] = &[&[
        b"vault",
        task_key.as_ref(),
        &[vault_bump],
    ]];

    anchor_lang::solana_program::program::invoke_signed(
        &anchor_lang::solana_program::system_instruction::transfer(
            &ctx.accounts.vault.key(),
            &ctx.accounts.sponsor.key(),
            amount,
        ),
        &[
            ctx.accounts.vault.to_account_info(),
            ctx.accounts.sponsor.to_account_info(),
            ctx.accounts.system_program.to_account_info(),
        ],
        vault_seeds,
    )?;

    let task_mut = &mut ctx.accounts.task;
    task_mut.status         = TaskStatus::Refunded;
    task_mut.reward_lamports = 0;

    emit!(SponsorRefunded { task_id, sponsor: ctx.accounts.sponsor.key(), amount });
    msg!("ProofRail: Sponsor refunded {} lamports for task {}", amount, task_id);
    Ok(())
}

#[event]
pub struct SponsorRefunded {
    pub task_id: u64,
    pub sponsor: Pubkey,
    pub amount:  u64,
}