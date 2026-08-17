from app.config import Settings
from app.sandbox import run_python


def test_local_runner_returns_output() -> None:
    result = run_python(
        "name = input().strip()\nprint(f'hello {name}')",
        "Puzzle\n",
        Settings(code_runner="local"),
    )

    assert result.exit_code == 0
    assert result.stdout.strip() == "hello Puzzle"
    assert result.runner == "local-development"


def test_local_runner_stops_infinite_loop() -> None:
    result = run_python(
        "while True:\n    pass",
        "",
        Settings(code_runner="local", code_timeout_seconds=1),
    )

    assert result.exit_code == 124
    assert result.timed_out is True
