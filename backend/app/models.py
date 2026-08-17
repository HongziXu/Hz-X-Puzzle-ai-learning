from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80), default="Puzzle 学习者")
    language: Mapped[str] = mapped_column(String(30), default="python")
    level: Mapped[str] = mapped_column(String(30), default="beginner")
    goal: Mapped[str] = mapped_column(String(120), default="掌握 Python 基础")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    mastery: Mapped[list[UserKnowledge]] = relationship(back_populates="user", cascade="all, delete-orphan")
    plans: Mapped[list[LearningPlan]] = relationship(back_populates="user", cascade="all, delete-orphan")


class Knowledge(Base):
    __tablename__ = "knowledge"

    id: Mapped[int] = mapped_column(primary_key=True)
    language: Mapped[str] = mapped_column(String(30), index=True)
    name: Mapped[str] = mapped_column(String(80))
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    order_index: Mapped[int] = mapped_column(Integer, default=0)


class UserKnowledge(Base):
    __tablename__ = "user_knowledge"
    __table_args__ = (UniqueConstraint("user_id", "knowledge_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    knowledge_id: Mapped[int] = mapped_column(ForeignKey("knowledge.id"))
    mastery_score: Mapped[float] = mapped_column(Float, default=0.0)
    wrong_count: Mapped[int] = mapped_column(Integer, default=0)

    user: Mapped[User] = relationship(back_populates="mastery")
    knowledge: Mapped[Knowledge] = relationship()


class LearningPlan(Base):
    __tablename__ = "learning_plans"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    content: Mapped[str] = mapped_column(Text)
    progress: Mapped[float] = mapped_column(Float, default=0.0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user: Mapped[User] = relationship(back_populates="plans")
