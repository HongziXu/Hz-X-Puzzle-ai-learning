from __future__ import annotations

import json
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import get_settings
from .database import Base, SessionLocal, engine, get_db
from .learning import (
    KNOWLEDGE,
    QUESTIONS,
    build_learning_plan,
    evaluate_assessment,
    evaluate_lesson_code,
)
from .llm import analyze_debug
from .models import Knowledge, LearningPlan, User, UserKnowledge
from .sandbox import run_python
from .schemas import (
    AssessmentSubmitRequest,
    CodeRunRequest,
    DebugRequest,
    LessonSubmission,
    ProfileRequest,
    RegisterRequest,
)

settings = get_settings()


def seed_knowledge(db: Session) -> None:
    if db.scalar(select(Knowledge.id).limit(1)) is not None:
        return
    for order, (slug, name) in enumerate(KNOWLEDGE):
        db.add(Knowledge(language="python", name=name, slug=slug, order_index=order))
    db.commit()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_knowledge(db)
    yield


app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "provider": settings.llm_provider}


@app.post("/api/v1/users/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> dict:
    user = User(name=payload.name)
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"id": user.id, "name": user.name}


@app.put("/api/v1/users/{user_id}/profile")
def update_profile(user_id: int, payload: ProfileRequest, db: Session = Depends(get_db)) -> dict:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(404, "用户不存在")
    if payload.language != "python":
        raise HTTPException(422, "MVP 当前仅开放 Python，其他语言即将上线")
    user.language = payload.language
    user.goal = payload.goal
    user.level = payload.level
    db.commit()
    return {"id": user.id, "language": user.language, "goal": user.goal, "level": user.level}


@app.get("/api/v1/assessment/questions")
def assessment_questions() -> dict:
    public_questions = [
        {key: value for key, value in question.items() if key != "answer"}
        for question in QUESTIONS
    ]
    return {"questions": public_questions}


@app.post("/api/v1/users/{user_id}/assessment")
def submit_assessment(
    user_id: int, payload: AssessmentSubmitRequest, db: Session = Depends(get_db)
) -> dict:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(404, "用户不存在")
    answers = {answer.question_id: answer.answer for answer in payload.answers}
    result = evaluate_assessment(answers)
    knowledge_rows = db.scalars(select(Knowledge).where(Knowledge.language == "python")).all()
    for knowledge in knowledge_rows:
        row = db.scalar(
            select(UserKnowledge).where(
                UserKnowledge.user_id == user_id,
                UserKnowledge.knowledge_id == knowledge.id,
            )
        )
        if row is None:
            row = UserKnowledge(
                user_id=user_id,
                knowledge_id=knowledge.id,
                mastery_score=0,
                wrong_count=0,
            )
            db.add(row)
        row.mastery_score = result.mastery.get(knowledge.slug, 0)
        if row.mastery_score < 60:
            row.wrong_count += 1
    plan = build_learning_plan(result)
    db.add(LearningPlan(user_id=user_id, content=json.dumps(plan, ensure_ascii=False), progress=plan["progress"]))
    db.commit()
    return {
        "score": result.score,
        "mastered": result.mastered,
        "gaps": result.gaps,
        "recommended": "函数：参数与返回值",
        "plan": plan,
    }


@app.get("/api/v1/users/{user_id}/dashboard")
def dashboard(user_id: int, db: Session = Depends(get_db)) -> dict:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(404, "用户不存在")
    rows = db.scalars(
        select(UserKnowledge)
        .join(UserKnowledge.knowledge)
        .where(UserKnowledge.user_id == user_id)
        .order_by(Knowledge.order_index)
    ).all()
    mastery = [
        {"id": row.knowledge.slug, "name": row.knowledge.name, "score": round(row.mastery_score)}
        for row in rows
    ]
    if not mastery:
        mastery = [
            {"id": "variables", "name": "变量", "score": 90},
            {"id": "lists", "name": "列表", "score": 60},
            {"id": "functions", "name": "函数", "score": 30},
        ]
    overall = round(sum(item["score"] for item in mastery) / max(len(mastery), 1))
    return {
        "user": {"id": user.id, "name": user.name, "goal": user.goal},
        "overall": overall,
        "mastery": mastery,
        "today": {
            "id": "functions-return",
            "title": "Python 函数：参数与返回值",
            "description": "学习如何定义函数、使用参数传递数据，并通过返回值让函数完成计算。",
            "minutes": 25,
        },
    }


@app.get("/api/v1/users/{user_id}/plan")
def latest_plan(user_id: int, db: Session = Depends(get_db)) -> dict:
    plan = db.scalar(
        select(LearningPlan)
        .where(LearningPlan.user_id == user_id)
        .order_by(LearningPlan.created_at.desc())
    )
    if not plan:
        result = evaluate_assessment({})
        return build_learning_plan(result)
    return json.loads(plan.content)


@app.post("/api/v1/code/run")
def execute_code(payload: CodeRunRequest) -> dict:
    result = run_python(payload.code, payload.stdin, settings)
    return result.__dict__


@app.post("/api/v1/users/{user_id}/lessons/functions-return/submit")
def submit_lesson(
    user_id: int, payload: LessonSubmission, db: Session = Depends(get_db)
) -> dict:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(404, "用户不存在")
    run = run_python(payload.code, "", settings)
    result = evaluate_lesson_code(payload.code, run.stdout)
    knowledge = db.scalar(select(Knowledge).where(Knowledge.slug == "functions"))
    if knowledge:
        mastery = db.scalar(
            select(UserKnowledge).where(
                UserKnowledge.user_id == user_id,
                UserKnowledge.knowledge_id == knowledge.id,
            )
        )
        if mastery is None:
            mastery = UserKnowledge(user_id=user_id, knowledge_id=knowledge.id, mastery_score=30)
            db.add(mastery)
        mastery.mastery_score = min(100, mastery.mastery_score + result["mastery_delta"])
        if not result["passed"]:
            mastery.wrong_count += 1
        result["mastery"] = round(mastery.mastery_score)
        db.commit()
    return {**result, "execution": run.__dict__}


@app.post("/api/v1/debug")
async def debug(payload: DebugRequest) -> dict:
    return await analyze_debug(settings, payload.error_text, payload.code, payload.provider)


@app.post("/api/v1/debug/screenshot")
async def debug_screenshot(
    image: UploadFile,
    error_text: str = Form(""),
    code: str = Form(""),
    provider: str | None = Form(None),
) -> dict:
    contents = await image.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(413, "截图不能超过 5 MB")
    if not error_text.strip():
        return {
            "provider": "rule",
            "cause": "截图已收到，但当前规则模式无法可靠识别图片中的报错文字。",
            "location": "请同时粘贴 traceback 最后一段，以便准确定位。",
            "fix": "配置支持视觉输入的 LLM，或补充报错文本后重新分析。",
            "optimization": "优先提供可复制的错误文本，分析会更稳定。",
            "image_received": True,
        }
    return await analyze_debug(settings, error_text, code, provider)


@app.get("/api/v1/llm/providers")
def llm_providers() -> dict:
    return {
        "active": settings.llm_provider,
        "providers": [
            {"id": "mock", "name": "规则引擎", "configured": True},
            {"id": "openai", "name": "OpenAI", "configured": bool(settings.openai_api_key)},
            {"id": "deepseek", "name": "DeepSeek", "configured": bool(settings.deepseek_api_key)},
            {"id": "qwen", "name": "Qwen", "configured": bool(settings.qwen_api_key)},
        ],
    }
