use anchor_lang::prelude::*;
use crate::state::{Task, TaskStatus, Reputation};
use crate::errors::ProofRailError;

pub const MIN_AI_SCORE: u8  = 60;
pub const PLATFORM_FEE: u64 = 25; // 0.25% en basis points / 10000

#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct ValidateAndPay<'info> {
    #[account(
        mut,
        seeds = [b"task", task.sponsor.as_ref(), &task_id.to_le_bytes()],
        bump = task.bump
    )]
    pub task: Account<'info, Task>,

    /// CHECK: Vault PDA — source des fonds
    #[account(
        mut,
        seeds = [b"vault", task.key().as_ref()],
        bump = task.vault_bump
    )]
    pub vault: SystemAccount<'info>,

    /// Réputation du contributeur (init si premier task)
    #[account(
        init_if_needed,
        payer = authority,
        space = Reputation::LEN,
        seeds = [b"reputation", task.contributor.as_ref()],
        bump
    )]
    pub reputation: Account<'info, Reputation>,

    /// CHECK: Wallet du contributeur (reçoit les SOL)
    #[account(mut, address = task.contributor)]
    pub contributor: SystemAccount<'info>,

    /// Authority = sponsor ou admin
    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<ValidateAndPay>, task_id: u64, ai_score: u8) -> Result<()> {
    let task = &ctx.accounts.task;

    require!(
        ctx.accounts.authority.key() == task.sponsor,
        ProofRailError::Unauthorized
    );
    require!(task.status == TaskStatus::Submitted, ProofRailError::TaskNotSubmitted);
    require!(ai_score >= MIN_AI_SCORE,             ProofRailError::ScoreBelowThreshold);

    let reward       = task.reward_lamports;
    let fee          = reward.saturating_mul(PLATFORM_FEE) / 10_000;
    let payout       = reward.saturating_sub(fee);
    let task_key     = ctx.accounts.task.key();
    let vault_bump   = task.vault_bump;
    let contributor  = task.contributor;
    let task_id_val  = task.task_id;
    let clock        = Clock::get()?;

    // Signer seeds pour le vault PDA
    let vault_seeds: &[&[&[u8]]] = &[&[
        b"vault",
        task_key.as_ref(),
        &[vault_bump],
    ]];

    // Transférer du vault vers le contributeur
    anchor_lang::solana_program::program::invoke_signed(
        &anchor_lang::solana_program::system_instruction::transfer(
            &ctx.accounts.vault.key(),
            &ctx.accounts.contributor.key(),
            payout,
        ),
        &[
            ctx.accounts.vault.to_account_info(),
            ctx.accounts.contributor.to_account_info(),
            ctx.accounts.system_program.to_account_info(),
        ],
        vault_seeds,
    )?;

    // Mise à jour du task account
    let task_mut = &mut ctx.accounts.task;
    task_mut.status       = TaskStatus::Validated;
    task_mut.ai_score     = ai_score;
    task_mut.completed_at = clock.unix_timestamp;

    // Mise à jour réputation
    let rep = &mut ctx.accounts.reputation;
    rep.contributor       = contributor;
    rep.tasks_completed   = rep.tasks_completed.saturating_add(1);
    rep.total_earned      = rep.total_earned.saturating_add(payout);
    rep.reputation_score  = rep.compute_score();
    rep.last_updated      = clock.unix_timestamp;

    emit!(TaskValidated {
        task_id:     task_id_val,
        contributor,
        ai_score,
        payout,
        rep_score: rep.reputation_score,
    });

    msg!(
        "ProofRail: Task {} validated. Score={}, Payout={} lamports, Rep={}",
        task_id_val, ai_score, payout, rep.reputation_score
    );
    Ok(())
}

#[event]
pub struct TaskValidated {
    pub task_id:     u64,
    pub contributor: Pubkey,
    pub ai_score:    u8,
    pub payout:      u64,
    pub rep_score:   u64,
}