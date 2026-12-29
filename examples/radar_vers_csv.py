import csv
import sys
from pathlib import Path

from filonite import Filonite
from filonite.types import ListMonitorEventsParams

monitor_id, target = sys.argv[1], Path(sys.argv[2])
bookmark = target.with_suffix(".curseur")
filonite = Filonite()


def cell(value: object) -> object:
    if isinstance(value, str) and value.startswith(("=", "+", "-", "@", "\t", "\r")):
        return f"'{value}"
    return value


query: ListMonitorEventsParams = {}
if bookmark.exists():
    query["cursor"] = bookmark.read_text()
added = 0
while True:
    page = filonite.monitors.list_events(monitor_id, **query)
    is_new = not target.exists()
    with target.open("a", newline="", encoding="utf-8-sig" if is_new else "utf-8") as file:
        rows = csv.writer(file)
        if is_new:
            rows.writerow(["trouvée le", "titre", "prix en euros", "département", "lien"])
        for event in page["events"]:
            listing = event["listing"]
            if listing is None:
                continue
            row = [
                event["matchedAt"],
                listing["title"],
                listing["priceCents"] / 100,
                listing["department"],
                listing["url"],
            ]
            rows.writerow([cell(value) for value in row])
            added += 1
    if page["nextCursor"] is not None:
        query["cursor"] = page["nextCursor"]
        bookmark.write_text(page["nextCursor"])
    if not page["hasMore"]:
        break

print(f"{added} annonce(s) ajoutée(s) à {target}.")
