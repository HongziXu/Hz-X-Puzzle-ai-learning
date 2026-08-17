from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass

from .config import Settings


@dataclass(frozen=True)
class RunResult:
    stdout: str
    stderr: str
    exit_code: int
    timed_out: bool
    runner: str


def _completed_result(process: subprocess.CompletedProcess[str], runner: str) -> RunResult:
    return RunResult(
        stdout=process.stdout[-8_000:],
        stderr=process.stderr[-8_000:],
        exit_code=process.returncode,
        timed_out=False,
        runner=runner,
    )


def run_python(code: str, stdin: str, settings: Settings) -> RunResult:
    if len(code.encode("utf-8")) > 20_000:
        raise ValueError("代码不能超过 20 KB")
    if settings.code_runner == "docker":
        if not shutil.which("docker"):
            return RunResult(
                stdout="",
                stderr="Docker Sandbox 当前不可用，请联系管理员检查运行环境。",
                exit_code=125,
                timed_out=False,
                runner="docker-unavailable",
            )
        command = [
            "docker", "run", "--rm", "--network", "none",
            "--memory", "128m", "--memory-swap", "128m",
            "--cpus", "0.5", "--pids-limit", "64", "--read-only",
            "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
            "--user", "65534:65534",
            "--tmpfs", "/tmp:rw,noexec,nosuid,size=16m",
            "python:3.12-alpine", "python", "-I", "-B", "-c", code,
        ]
        try:
            process = subprocess.run(
                command,
                input=stdin,
                text=True,
                capture_output=True,
                timeout=settings.code_timeout_seconds,
                env={"PATH": os.environ.get("PATH", "")},
            )
            return _completed_result(process, "docker")
        except subprocess.TimeoutExpired as exc:
            return RunResult(
                stdout=(exc.stdout or "")[-8_000:],
                stderr="执行超时，程序已终止。",
                exit_code=124,
                timed_out=True,
                runner="docker",
            )

    with tempfile.TemporaryDirectory(prefix="puzzle-code-") as temp_dir:
        script_path = os.path.join(temp_dir, "main.py")
        with open(script_path, "w", encoding="utf-8") as handle:
            handle.write(code)
        command = [sys.executable, "-I", "-B", script_path]
        runner = "local-development"
        try:
            process = subprocess.run(
                command,
                input=stdin,
                text=True,
                capture_output=True,
                timeout=settings.code_timeout_seconds,
                env={"PATH": os.environ.get("PATH", "")},
            )
            return _completed_result(process, runner)
        except subprocess.TimeoutExpired as exc:
            return RunResult(
                stdout=(exc.stdout or "")[-8_000:],
                stderr="执行超时，程序已终止。",
                exit_code=124,
                timed_out=True,
                runner=runner,
            )
