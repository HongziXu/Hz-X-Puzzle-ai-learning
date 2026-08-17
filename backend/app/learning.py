from __future__ import annotations

from dataclasses import dataclass


KNOWLEDGE = (
    ("variables", "变量"),
    ("conditions", "条件判断"),
    ("lists", "列表"),
    ("functions", "函数"),
    ("modules", "模块"),
    ("files", "文件处理"),
)

QUESTIONS = [
    {
        "id": "variables-1",
        "knowledge": "variables",
        "type": "choice",
        "prompt": "执行 x = 3; x += 2 后，x 的值是什么？",
        "options": ["2", "3", "5", "报错"],
        "answer": "5",
    },
    {
        "id": "lists-1",
        "knowledge": "lists",
        "type": "choice",
        "prompt": "哪个表达式可以取得列表 items 的第一个元素？",
        "options": ["items[0]", "items[1]", "items.first", "first(items)"],
        "answer": "items[0]",
    },
    {
        "id": "functions-1",
        "knowledge": "functions",
        "type": "code",
        "prompt": "补全 add(a, b)，让它返回两个数字之和。",
        "starter_code": "def add(a, b):\n    # 在这里填写\n    pass",
        "answer": "return a + b",
    },
]


@dataclass(frozen=True)
class AssessmentResult:
    score: int
    mastery: dict[str, int]
    mastered: list[str]
    gaps: list[str]


def evaluate_assessment(raw_answers: dict[str, str]) -> AssessmentResult:
    mastery = {
        "variables": 30,
        "conditions": 20,
        "lists": 25,
        "functions": 10,
        "modules": 0,
        "files": 0,
    }
    correct = 0
    for question in QUESTIONS:
        answer = raw_answers.get(question["id"], "").strip().lower().replace(" ", "")
        expected = str(question["answer"]).strip().lower().replace(" ", "")
        is_correct = expected in answer if question["type"] == "code" else answer == expected
        slug = str(question["knowledge"])
        if is_correct:
            mastery[slug] = max(mastery[slug], 90)
            correct += 1
        else:
            mastery[slug] = min(mastery[slug], 35)
    labels = dict(KNOWLEDGE)
    mastered = [labels[key] for key, value in mastery.items() if value >= 80]
    gaps = [labels[key] for key, value in mastery.items() if value < 60]
    return AssessmentResult(
        score=round(correct / len(QUESTIONS) * 100),
        mastery=mastery,
        mastered=mastered,
        gaps=gaps,
    )


def build_learning_plan(result: AssessmentResult) -> dict:
    current = next((slug for slug, _ in KNOWLEDGE if result.mastery.get(slug, 0) < 60), "functions")
    labels = dict(KNOWLEDGE)
    modules = []
    for index, (slug, name) in enumerate(KNOWLEDGE, start=1):
        mastery = result.mastery.get(slug, 0)
        status = "completed" if mastery >= 80 else "current" if slug == current else "locked"
        modules.append(
            {
                "id": slug,
                "order": index,
                "name": name,
                "mastery": mastery,
                "status": status,
                "estimated_minutes": 25 if status == "current" else 35,
            }
        )
    return {
        "title": "你的 Python 学习路线",
        "summary": f"已掌握 {len(result.mastered)} 个知识点，建议从{labels[current]}开始",
        "current_module": current,
        "progress": round(sum(result.mastery.values()) / (len(KNOWLEDGE) * 100) * 100),
        "modules": modules,
    }


def evaluate_lesson_code(code: str, output: str) -> dict:
    normalized = code.replace(" ", "")
    has_function = "defadd(a,b):" in normalized
    has_return = "returna+b" in normalized or "returnb+a" in normalized
    passed = has_function and has_return and output.strip() == "5"
    if passed:
        return {
            "passed": True,
            "title": "做得很好，函数已正确返回结果",
            "feedback": "你正确地定义了参数，并使用 return 把计算结果交还给调用者。",
            "mastery_delta": 12,
        }
    hint = "先定义 add(a, b)。" if not has_function else "把 pass 替换成 return a + b。"
    return {
        "passed": False,
        "title": "思路接近了，再检查返回值",
        "feedback": hint,
        "mastery_delta": 2,
    }

