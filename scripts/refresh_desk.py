"""Rewrite data/schemes.json from the workbook kept in this project.

The workbook is data/APTI_Public_Data_Scan_v3.xlsx. The script does not copy
reading notes or the text of a watch mark into the register.
"""

from __future__ import annotations

import datetime as dt
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORKBOOK = ROOT / "data" / "APTI_Public_Data_Scan_v3.xlsx"
OUT = ROOT / "data" / "schemes.json"
STAMP = ROOT / "data" / "last-refresh.json"

BLANK_WATCH = {"", "none", "–", "-", "n/a", "na"}


def find_workbook() -> Path:
    if len(sys.argv) > 1 and not sys.argv[1].startswith("-"):
        path = Path(sys.argv[1])
        if not path.exists():
            raise SystemExit(f"Workbook not found: {path}")
        return path
    if not WORKBOOK.exists():
        raise SystemExit(f"Workbook not found: {WORKBOOK}")
    return WORKBOOK


def header_map(ws):
    for row in range(1, 25):
        labels = {}
        for col in range(1, 25):
            value = ws.cell(row, col).value
            if value:
                labels[str(value).strip()] = col
        if "Institution" in labels and "#" in labels:
            return row, labels
    raise SystemExit(f"{ws.title} has no Institution header.")


def cell(ws, row, labels, name, default=""):
    col = labels.get(name)
    if not col:
        return default
    value = ws.cell(row, col).value
    if value is None:
        return default
    if isinstance(value, dt.datetime):
        return value.strftime("%Y-%m-%d")
    return value


def text(value):
    if value is None:
        return ""
    return str(value).strip()


def is_watch(value):
    return text(value).lower() not in BLANK_WATCH


def stage_for(name, public_status, response):
    public = text(public_status)
    title = text(name)
    if title.lower().startswith("gap") or public.lower().startswith("gap"):
        return "Needs a name"
    reply = text(response)
    if reply and reply.lower() != "not sent":
        return "Request sent"
    if public == "Not yet checked":
        return "Not yet checked"
    if public == "Press only":
        return "Press only"
    if public in {"Full report online", "Summary online"}:
        return "Read the report"
    return "Ready to request"


def refresh():
    started = time.perf_counter()
    steps = []

    def mark(label, began):
        steps.append({"label": label, "seconds": round(time.perf_counter() - began, 2)})

    began = time.perf_counter()
    path = find_workbook()
    from openpyxl import load_workbook

    book = load_workbook(path, data_only=True)
    mark("Open the workbook in this project", began)

    began = time.perf_counter()
    scan = book["Scan"]
    eligibility = book["Eligibility Screen"]
    requests = book["Request Tracker"]
    scan_row, scan_labels = header_map(scan)
    _, eligibility_labels = header_map(eligibility)
    _, request_labels = header_map(requests)
    rows = []
    row = scan_row + 1
    while text(cell(scan, row, scan_labels, "Institution")):
        name = text(cell(scan, row, scan_labels, "Institution"))
        public_status = text(cell(scan, row, scan_labels, "Public data status"))
        response = text(cell(requests, row, request_labels, "Response status"))
        calculated = text(cell(scan, row, scan_labels, "Desk stage (calculated)"))
        number = cell(scan, row, scan_labels, "#", default=len(rows) + 1)
        docs = cell(requests, row, request_labels, "Docs to request (of 13)", default="")
        rows.append(
            {
                "n": int(number) if isinstance(number, (int, float)) else len(rows) + 1,
                "country": text(cell(scan, row, scan_labels, "Country")),
                "name": name,
                "cohort": text(cell(scan, row, scan_labels, "Cohort")) or "–",
                "regulator": text(cell(scan, row, scan_labels, "Regulator")),
                "yearEnd": text(cell(scan, row, scan_labels, "Latest public year-end")),
                "audit": text(cell(scan, row, scan_labels, "Audit status")),
                "pilot": text(cell(scan, row, scan_labels, "Meets pilot audit rule?")),
                "fullCycle": text(cell(scan, row, scan_labels, "Meets full-cycle audit rule?")),
                "publicStatus": public_status,
                "link": text(cell(scan, row, scan_labels, "Main link")),
                "stage": calculated or stage_for(name, public_status, response),
                "docsToRequest": int(docs) if isinstance(docs, (int, float)) else docs,
                "requestType": text(cell(requests, row, request_labels, "Request type")),
                "contactRole": text(cell(requests, row, request_labels, "Who to contact (role)")),
                "response": response,
                "legal": text(cell(eligibility, row, eligibility_labels, "1 Legal mandate identified")),
                "ready": text(cell(eligibility, row, eligibility_labels, "Ready to assess?")),
                "watch": is_watch(cell(eligibility, row, eligibility_labels, "Watch flag (possible critical gate)")),
            }
        )
        row += 1
    mark("Read the scheme register", began)

    began = time.perf_counter()
    OUT.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    seconds = round(time.perf_counter() - started, 2)
    stamp = {
        "at": dt.datetime.now().isoformat(timespec="seconds"),
        "schemes": len(rows),
        "watch": sum(1 for item in rows if item["watch"]),
        "seconds": seconds,
        "file": "data/APTI_Public_Data_Scan_v3.xlsx",
    }
    STAMP.write_text(json.dumps(stamp, indent=2) + "\n", encoding="utf-8")
    mark("Rewrite the desk register", began)
    return {
        "schemes": len(rows),
        "named": sum(1 for item in rows if item["stage"] != "Needs a name"),
        "watch": stamp["watch"],
        "seconds": seconds,
        "file": stamp["file"],
        "steps": steps,
    }


if __name__ == "__main__":
    result = refresh()
    print(f"{result['schemes']} schemes written to {OUT.name} in {result['seconds']}s")
    for step in result["steps"]:
        print(f"  {step['seconds']:>4}s  {step['label']}")
