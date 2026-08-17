from typing import Any, Literal

from pydantic import BaseModel, Field


Language = Literal["python", "c", "cpp", "java"]


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)


class ProfileRequest(BaseModel):
    language: Language = "python"
    goal: str = Field(min_length=2, max_length=120)
    level: Literal["beginner", "basic", "intermediate"]


class Answer(BaseModel):
    question_id: str
    answer: str


class AssessmentSubmitRequest(BaseModel):
    answers: list[Answer]


class LessonSubmission(BaseModel):
    code: str = Field(min_length=1, max_length=20_000)
    expected_output: str = "5"


class CodeRunRequest(BaseModel):
    code: str = Field(min_length=1, max_length=20_000)
    stdin: str = Field(default="", max_length=4_000)


class DebugRequest(BaseModel):
    error_text: str = Field(min_length=1, max_length=12_000)
    code: str = Field(default="", max_length=20_000)
    provider: Literal["mock", "openai", "deepseek", "qwen"] | None = None


class ApiEnvelope(BaseModel):
    data: Any

