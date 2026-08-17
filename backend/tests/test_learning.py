from app.learning import build_learning_plan, evaluate_assessment, evaluate_lesson_code


def test_assessment_builds_mastery_and_plan():
    result = evaluate_assessment(
        {
            "variables-1": "5",
            "lists-1": "items[0]",
            "functions-1": "return a + b",
        }
    )
    assert result.score == 100
    assert result.mastery["functions"] == 90
    plan = build_learning_plan(result)
    assert plan["modules"][0]["name"] == "变量"
    assert len(plan["modules"]) == 6


def test_lesson_rule_requires_return_and_output():
    good = evaluate_lesson_code("def add(a, b):\n    return a + b", "5\n")
    bad = evaluate_lesson_code("def add(a, b):\n    pass", "")
    assert good["passed"] is True
    assert good["mastery_delta"] > bad["mastery_delta"]

