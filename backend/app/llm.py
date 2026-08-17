from __future__ import annotations

from dataclasses import dataclass

import httpx

from .config import Settings


SYSTEM_PROMPT = """你是 Puzzle 编程导师。回答必须简洁、具体、适合初学者。
按四部分输出：错误原因、错误位置、修改方案、优化建议。不要替用户虚构代码。"""


@dataclass(frozen=True)
class ProviderConfig:
    endpoint: str
    api_key: str
    model: str


def provider_config(settings: Settings, provider: str) -> ProviderConfig | None:
    configs = {
        "openai": ProviderConfig(
            "https://api.openai.com/v1/chat/completions",
            settings.openai_api_key,
            settings.openai_model,
        ),
        "deepseek": ProviderConfig(
            "https://api.deepseek.com/chat/completions",
            settings.deepseek_api_key,
            settings.deepseek_model,
        ),
        "qwen": ProviderConfig(
            "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
            settings.qwen_api_key,
            settings.qwen_model,
        ),
    }
    return configs.get(provider)


def rule_debug(error_text: str, code: str) -> dict:
    lowered = error_text.lower()
    if "nameerror" in lowered:
        cause = "代码使用了尚未定义的变量或函数名。"
        location = "查看报错最后一行中 “is not defined” 前面的名称。"
        fix = "确认名称拼写一致，并在使用前完成赋值或函数定义。"
    elif "typeerror" in lowered:
        cause = "某个操作收到的值类型与它期望的类型不一致。"
        location = "从 traceback 最后一行开始，定位触发运算或函数调用的位置。"
        fix = "打印相关变量的 type()，再转换类型或调整传入参数。"
    elif "indentationerror" in lowered:
        cause = "Python 代码块的缩进层级不一致。"
        location = "报错指出的行及其上一行。"
        fix = "统一使用 4 个空格，并让同一代码块保持相同缩进。"
    elif "syntaxerror" in lowered:
        cause = "Python 解析代码时发现语法结构不完整。"
        location = "检查箭头指向的位置，以及它前面的括号、引号和冒号。"
        fix = "补齐缺失的符号，并检查 if/for/def 行末是否有冒号。"
    else:
        cause = "程序在运行或解析时遇到了异常。"
        location = "优先阅读 traceback 的最后一段，它最接近真正出错的位置。"
        fix = "缩小输入范围，打印关键变量，然后从最后一层调用开始修复。"
    return {
        "provider": "rule",
        "cause": cause,
        "location": location,
        "fix": fix,
        "optimization": "修复后补一个最小测试用例，覆盖当前报错输入。",
        "code_received": bool(code.strip()),
    }


async def analyze_debug(
    settings: Settings, error_text: str, code: str, provider: str | None = None
) -> dict:
    selected = provider or settings.llm_provider
    config = provider_config(settings, selected)
    if selected == "mock" or config is None or not config.api_key:
        return rule_debug(error_text, code)
    prompt = f"报错文本：\n{error_text}\n\n用户代码：\n{code or '未提供'}"
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            config.endpoint,
            headers={"Authorization": f"Bearer {config.api_key}"},
            json={
                "model": config.model,
                "temperature": 0.2,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": prompt},
                ],
            },
        )
        response.raise_for_status()
    content = response.json()["choices"][0]["message"]["content"]
    return {"provider": selected, "analysis": content}

