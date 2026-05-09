use anchor_lang::prelude::*;

#[error_code]
pub enum ProofRailError {
    #[msg("Task title cannot be empty")]
    EmptyTitle,
    #[msg("Task criteria cannot be empty")]
    EmptyCriteria,
    #[msg("Reward must be greater than zero")]
    ZeroReward,
    #[msg("Deadline must be in the future")]
    DeadlineInPast,
    #[msg("Task is not open")]
    TaskNotOpen,
    #[msg("Task is not in progress")]
    TaskNotInProgress,
    #[msg("Task has not been submitted")]
    TaskNotSubmitted,
    #[msg("Task cannot be submitted in current status")]
    InvalidStatusForSubmission,
    #[msg("Sponsor cannot be the contributor")]
    SponsorCannotContribute,
    #[msg("Deadline has passed")]
    DeadlinePassed,
    #[msg("Deadline has not passed yet")]
    DeadlineNotPassed,
    #[msg("AI score is below minimum threshold")]
    ScoreBelowThreshold,
    #[msg("Unauthorized: only sponsor or authority can perform this action")]
    Unauthorized,
    #[msg("Submission content cannot be empty")]
    EmptySubmission,
    #[msg("Title too long (max 100 chars)")]
    TitleTooLong,
    #[msg("Description too long (max 500 chars)")]
    DescriptionTooLong,
    #[msg("Criteria too long (max 500 chars)")]
    CriteriaTooLong,
    #[msg("Arithmetic overflow")]
    ArithmeticOverflow,
}