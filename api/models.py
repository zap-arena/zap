from datetime import datetime, timezone
from typing import Optional
import uuid

from sqlalchemy import (
    Boolean, DateTime, Float, ForeignKey, Integer, JSON, String, Text, UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def gen_id() -> str:
    return uuid.uuid4().hex


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    college_id: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(200), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(20), default="user")  # admin | user
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)


class Problem(Base):
    __tablename__ = "problems"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    title: Mapped[str] = mapped_column(String(200))
    slug: Mapped[str] = mapped_column(String(220), unique=True, index=True)
    difficulty: Mapped[str] = mapped_column(String(20), default="Easy")
    description: Mapped[str] = mapped_column(Text, default="")
    input_format: Mapped[str] = mapped_column(Text, default="")
    output_format: Mapped[str] = mapped_column(Text, default="")
    constraints: Mapped[str] = mapped_column(Text, default="")
    examples: Mapped[list] = mapped_column(JSON, default=list)
    tags: Mapped[list] = mapped_column(JSON, default=list)
    languages: Mapped[list] = mapped_column(JSON, default=list)
    boilerplates: Mapped[dict] = mapped_column(JSON, default=dict)
    time_limit: Mapped[int] = mapped_column(Integer, default=2)
    memory_limit: Mapped[int] = mapped_column(Integer, default=256)
    max_score: Mapped[int] = mapped_column(Integer, default=100)
    status: Mapped[str] = mapped_column(String(20), default="active")  # active | archived
    # Chain problem: has ordered ProblemStage children instead of a single flat statement.
    is_progressive: Mapped[bool] = mapped_column(Boolean, default=False)
    created_by: Mapped[str] = mapped_column(String(32), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)

    test_cases: Mapped[list["TestCase"]] = relationship(back_populates="problem", cascade="all, delete-orphan")
    stages: Mapped[list["ProblemStage"]] = relationship(
        back_populates="problem", cascade="all, delete-orphan", order_by="ProblemStage.stage_order"
    )


class ProblemStage(Base):
    """One enhancement level of a progressive ('Code War') chain problem."""

    __tablename__ = "problem_stages"
    __table_args__ = (UniqueConstraint("problem_id", "stage_order", name="uq_problem_stage_order"),)

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    problem_id: Mapped[str] = mapped_column(String(32), ForeignKey("problems.id", ondelete="CASCADE"))
    stage_order: Mapped[int] = mapped_column(Integer, default=1)
    title: Mapped[str] = mapped_column(String(200), default="")
    statement: Mapped[str] = mapped_column(Text, default="")
    # Admin-set reference complexity (e.g. "O(n)") used by the analytics engine.
    expected_complexity: Mapped[str] = mapped_column(String(20), nullable=True)
    time_limit: Mapped[int] = mapped_column(Integer, nullable=True)
    memory_limit: Mapped[int] = mapped_column(Integer, nullable=True)
    max_score: Mapped[int] = mapped_column(Integer, default=100)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)

    problem: Mapped["Problem"] = relationship(back_populates="stages")
    test_cases: Mapped[list["TestCase"]] = relationship(back_populates="stage", cascade="all, delete-orphan")


class TestCase(Base):
    __tablename__ = "test_cases"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    problem_id: Mapped[str] = mapped_column(String(32), ForeignKey("problems.id", ondelete="CASCADE"))
    # Set only for progressive-stage cases; NULL means a normal problem-level case.
    stage_id: Mapped[str] = mapped_column(String(32), ForeignKey("problem_stages.id", ondelete="CASCADE"), nullable=True)
    name: Mapped[str] = mapped_column(String(120), default="Test case")
    input: Mapped[str] = mapped_column(Text, default="")
    expected_output: Mapped[str] = mapped_column(Text, default="")
    hidden: Mapped[bool] = mapped_column(Boolean, default=False)
    marks: Mapped[int] = mapped_column(Integer, default=0)
    order: Mapped[int] = mapped_column(Integer, default=0)
    # small | medium | large input size variant of the same case, for empirical complexity timing.
    perf_tier: Mapped[str] = mapped_column(String(10), nullable=True)

    problem: Mapped["Problem"] = relationship(back_populates="test_cases")
    stage: Mapped["ProblemStage"] = relationship(back_populates="test_cases")


class Contest(Base):
    __tablename__ = "contests"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    name: Mapped[str] = mapped_column(String(200))
    slug: Mapped[str] = mapped_column(String(220), unique=True, index=True)
    description: Mapped[str] = mapped_column(Text, default="")
    instructions: Mapped[str] = mapped_column(Text, default="")
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    end_time: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    duration: Mapped[int] = mapped_column(Integer, default=60)  # minutes
    status: Mapped[str] = mapped_column(String(20), default="draft")
    scoring_mode: Mapped[str] = mapped_column(String(20), default="partial")  # full | partial
    mode: Mapped[str] = mapped_column("mode", String(20), default="standard", quote=True)  # standard | progressive
    leaderboard_visible: Mapped[bool] = mapped_column(Boolean, default=True)
    max_tab_switches: Mapped[int] = mapped_column(Integer, default=3)
    proctor_password: Mapped[str] = mapped_column(String(200), nullable=True)
    created_by: Mapped[str] = mapped_column(String(32), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)

    problems: Mapped[list["ContestProblem"]] = relationship(back_populates="contest", cascade="all, delete-orphan")
    moderators: Mapped[list["ContestModerator"]] = relationship(back_populates="contest", cascade="all, delete-orphan")


class ContestModerator(Base):
    __tablename__ = "contest_moderators"
    __table_args__ = (UniqueConstraint("contest_id", "user_id", name="uq_contest_moderator"),)

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    contest_id: Mapped[str] = mapped_column(String(32), ForeignKey("contests.id", ondelete="CASCADE"))
    user_id: Mapped[str] = mapped_column(String(32), ForeignKey("users.id", ondelete="CASCADE"))

    contest: Mapped["Contest"] = relationship(back_populates="moderators")
    user: Mapped["User"] = relationship()


class ContestProblem(Base):
    __tablename__ = "contest_problems"
    __table_args__ = (UniqueConstraint("contest_id", "problem_id", name="uq_contest_problem"),)

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    contest_id: Mapped[str] = mapped_column(String(32), ForeignKey("contests.id", ondelete="CASCADE"))
    problem_id: Mapped[str] = mapped_column(String(32), ForeignKey("problems.id", ondelete="CASCADE"))
    order: Mapped[int] = mapped_column(Integer, default=0)
    max_score: Mapped[int] = mapped_column(Integer, default=100)

    contest: Mapped["Contest"] = relationship(back_populates="problems")
    problem: Mapped["Problem"] = relationship()


class ContestParticipant(Base):
    __tablename__ = "contest_participants"
    __table_args__ = (UniqueConstraint("contest_id", "user_id", name="uq_contest_user"),)

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    contest_id: Mapped[str] = mapped_column(String(32), ForeignKey("contests.id", ondelete="CASCADE"))
    user_id: Mapped[str] = mapped_column(String(32), ForeignKey("users.id", ondelete="CASCADE"))
    joined_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="not_started")
    score: Mapped[int] = mapped_column(Integer, default=0)
    problems_solved: Mapped[int] = mapped_column(Integer, default=0)
    total_submissions: Mapped[int] = mapped_column(Integer, default=0)
    tab_switches: Mapped[int] = mapped_column(Integer, default=0)
    locked: Mapped[bool] = mapped_column(Boolean, default=False)


class ContestChainProgress(Base):
    """Per-user unlock cursor for a progressive chain problem within a contest."""

    __tablename__ = "contest_chain_progress"
    __table_args__ = (UniqueConstraint("contest_id", "user_id", "problem_id", name="uq_chain_progress"),)

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    contest_id: Mapped[str] = mapped_column(String(32), ForeignKey("contests.id", ondelete="CASCADE"))
    user_id: Mapped[str] = mapped_column(String(32), ForeignKey("users.id", ondelete="CASCADE"))
    problem_id: Mapped[str] = mapped_column(String(32), ForeignKey("problems.id", ondelete="CASCADE"))
    current_stage_order: Mapped[int] = mapped_column(Integer, default=1)
    completed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)


class CodeDraft(Base):
    __tablename__ = "code_drafts"
    __table_args__ = (UniqueConstraint("contest_id", "problem_id", "user_id", name="uq_draft"),)

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    contest_id: Mapped[str] = mapped_column(String(32), ForeignKey("contests.id", ondelete="CASCADE"))
    problem_id: Mapped[str] = mapped_column(String(32), ForeignKey("problems.id", ondelete="CASCADE"))
    user_id: Mapped[str] = mapped_column(String(32), ForeignKey("users.id", ondelete="CASCADE"))
    language: Mapped[str] = mapped_column(String(20))
    source_code: Mapped[str] = mapped_column(Text, default="")
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc, onupdate=now_utc)


class Submission(Base):
    __tablename__ = "submissions"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    contest_id: Mapped[str] = mapped_column(String(32), ForeignKey("contests.id", ondelete="CASCADE"), nullable=True)
    problem_id: Mapped[str] = mapped_column(String(32), ForeignKey("problems.id", ondelete="CASCADE"))
    stage_id: Mapped[str] = mapped_column(String(32), ForeignKey("problem_stages.id", ondelete="CASCADE"), nullable=True)
    user_id: Mapped[str] = mapped_column(String(32), ForeignKey("users.id", ondelete="CASCADE"))
    language: Mapped[str] = mapped_column(String(20))
    source_code: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(30), default="QUEUED")
    passed_tests: Mapped[int] = mapped_column(Integer, default=0)
    total_tests: Mapped[int] = mapped_column(Integer, default=0)
    score: Mapped[int] = mapped_column(Integer, default=0)
    execution_time: Mapped[float] = mapped_column(Float, default=0)
    memory_usage: Mapped[float] = mapped_column(Float, default=0)
    compile_output: Mapped[str] = mapped_column(Text, nullable=True)
    # Submitted after the contest ended: kept for audit, excluded from scores and leaderboard.
    is_late: Mapped[bool] = mapped_column(Boolean, default=False)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)


class SubmissionTestResult(Base):
    __tablename__ = "submission_test_results"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    submission_id: Mapped[str] = mapped_column(String(32), ForeignKey("submissions.id", ondelete="CASCADE"))
    test_case_id: Mapped[str] = mapped_column(String(32), nullable=True)
    name: Mapped[str] = mapped_column(String(120), default="Test case")
    status: Mapped[str] = mapped_column(String(30))
    execution_time: Mapped[float] = mapped_column(Float, default=0)
    error_message: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)


class ContestActivityLog(Base):
    __tablename__ = "contest_activity_logs"
    __table_args__ = (UniqueConstraint("user_id", "client_event_id", name="uq_activity_client_event"),)

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    contest_id: Mapped[str] = mapped_column(String(32), nullable=True)
    user_id: Mapped[str] = mapped_column(String(32), nullable=True)
    problem_id: Mapped[str] = mapped_column(String(32), nullable=True)
    submission_id: Mapped[str] = mapped_column(String(32), nullable=True)
    event_type: Mapped[str] = mapped_column(String(60))
    event_metadata: Mapped[dict] = mapped_column(JSON, default=dict)
    # Client-generated id; lets a retried batch be inserted at most once.
    client_event_id: Mapped[str] = mapped_column(String(64), nullable=True)
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)


class ContestNotification(Base):
    __tablename__ = "contest_notifications"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    contest_id: Mapped[str] = mapped_column(String(32), ForeignKey("contests.id", ondelete="CASCADE"))
    message: Mapped[str] = mapped_column(Text)
    created_by: Mapped[str] = mapped_column(String(32), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)


class RateLimit(Base):
    """Shared rate-limit counters; one row per identity per time window."""

    __tablename__ = "rate_limits"

    bucket: Mapped[str] = mapped_column(String(80), primary_key=True)
    hits: Mapped[int] = mapped_column(Integer, default=0)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)


class ExecutionLog(Base):
    __tablename__ = "execution_logs"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    submission_id: Mapped[str] = mapped_column(String(32), nullable=True)
    user_id: Mapped[str] = mapped_column(String(32), nullable=True)
    problem_id: Mapped[str] = mapped_column(String(32), nullable=True)
    language: Mapped[str] = mapped_column(String(20), nullable=True)
    execution_duration: Mapped[float] = mapped_column(Float, default=0)
    passed_tests: Mapped[int] = mapped_column(Integer, default=0)
    failed_tests: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(30))
    error_type: Mapped[str] = mapped_column(String(60), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)


class Quiz(Base):
    __tablename__ = "quizzes"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(100), default="Coding")
    status: Mapped[str] = mapped_column(String(20), default="active")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    
    questions: Mapped[list["QuizQuestion"]] = relationship(back_populates="quiz", cascade="all, delete-orphan")
    submissions: Mapped[list["QuizSubmission"]] = relationship(back_populates="quiz", cascade="all, delete-orphan")


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"
    
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    quiz_id: Mapped[str] = mapped_column(String(32), ForeignKey("quizzes.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(Text)
    options: Mapped[list] = mapped_column(JSON, default=list)
    correct_option_index: Mapped[int] = mapped_column(Integer)
    explanation: Mapped[str] = mapped_column(Text, default="")
    order: Mapped[int] = mapped_column(Integer, default=0)

    quiz: Mapped["Quiz"] = relationship(back_populates="questions")


class QuizSubmission(Base):
    __tablename__ = "quiz_submissions"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    quiz_id: Mapped[str] = mapped_column(String(32), ForeignKey("quizzes.id", ondelete="CASCADE"))
    user_id: Mapped[str] = mapped_column(String(32), ForeignKey("users.id", ondelete="CASCADE"))
    answers: Mapped[dict] = mapped_column(JSON, default=dict)
    score: Mapped[int] = mapped_column(Integer, default=0)
    total_questions: Mapped[int] = mapped_column(Integer, default=0)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)

    quiz: Mapped["Quiz"] = relationship(back_populates="submissions")
    user: Mapped["User"] = relationship()


class DesignScenario(Base):
    __tablename__ = "design_scenarios"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=gen_id)
    title: Mapped[str] = mapped_column(String(160))
    summary: Mapped[str] = mapped_column(Text, default="")
    is_public: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    creator_id: Mapped[str] = mapped_column(
        String(32), ForeignKey("users.id", ondelete="CASCADE"), nullable=True
    )
    creator_name: Mapped[str] = mapped_column(String(120), default="Community")
    config: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)

    creator: Mapped["User"] = relationship()


class ActivePresence(Base):
    __tablename__ = "active_presence"

    session_id: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    current_path: Mapped[str] = mapped_column(String(160), default="/")
    last_seen: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=now_utc, index=True
    )
