from typing import Any


class FiloniteError(Exception):
    def __init__(
        self,
        code: str,
        message: str,
        *,
        status: int | None = None,
        details: dict[str, Any] | None = None,
        idempotency_key: str | None = None,
        cursor: str | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.status = status
        self.details = details
        self.idempotency_key = idempotency_key
        self.cursor = cursor

    def __str__(self) -> str:
        return f"{self.code} : {self.args[0]}"
