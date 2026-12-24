"""Pages opened by several users."""

from typing import Any

from homeassistant.auth.models import User

NO_ACCESS = {"code": "unauthorized", "message": "No access"}


class Page:
    """A page of a user. Its events are kept apart from the answers."""

    def __init__(self, ws: Any, user: User | None = None) -> None:
        """Use this connection; the user is only needed to give rights."""
        self._ws = ws
        self.user = user
        self.events: list[dict[str, Any]] = []

    async def ask(self, command: str, **values: Any) -> dict[str, Any]:
        """Return the whole answer."""
        await self._ws.send_json_auto_id({"type": f"suitcase_list/{command}", **values})
        while (msg := await self._ws.receive_json())["type"] == "event":
            self.events.append(msg["event"])
        return msg

    async def call(self, command: str, **values: Any) -> Any:
        """Return the result of a command that must work."""
        msg = await self.ask(command, **values)
        assert msg["success"], msg
        return msg["result"]

    async def error(self, command: str, **values: Any) -> dict[str, Any]:
        """Return the error of a command that must be refused."""
        msg = await self.ask(command, **values)
        assert not msg["success"], msg
        error: dict[str, Any] = msg["error"]
        return {key: error[key] for key in ("code", "message")}

    async def lists(self) -> dict[str, Any]:
        """Return the lists, from a new subscription."""
        self.events.clear()
        await self.call("lists")
        # The event follows the answer.
        await self._drain()
        return self.events.pop()

    async def names(self) -> list[str | None]:
        """Return the names of the lists."""
        return [row["name"] for row in (await self.lists())["lists"]]

    async def _drain(self) -> None:
        await self._ws.send_json_auto_id({"type": "ping"})
        while (msg := await self._ws.receive_json())["type"] == "event":
            self.events.append(msg["event"])

    async def new_events(self) -> list[dict[str, Any]]:
        """Return what arrived since the last time."""
        await self._drain()
        events, self.events = self.events, []
        return events


async def restrict(
    page: Page, list_id: str, editors: list[Page], viewers: list[Page]
) -> None:
    """Choose who opens a list."""
    await page.call(
        "set_list_access",
        list_id=list_id,
        is_restricted=True,
        editors=[p.user.id for p in editors],
        viewers=[p.user.id for p in viewers],
    )
