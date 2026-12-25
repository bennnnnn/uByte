"""Rebuild recorded interactions from trusted course sources only. Never run editor input.

Install scripts/fastapi-requirements.txt and use --write to refresh the snapshots.
The web application needs neither a Python environment nor a running API.
"""
import json
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import runpy

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1] / "content" / "fastapi"
os.environ.pop("CATALOG_LABEL", None)


def record(client, sample):
    path = sample["path"]
    if sample["method"] == "WS":
        with client.websocket_connect(path) as ws:
            ws.send_text(sample["message"])
            return {"status": "Message", "body": ws.receive_text()}
    options = {k: sample[k] for k in ("headers", "json", "data") if k in sample}
    if "file" in sample:
        options["files"] = {"file": ("book.txt", sample["file"], "text/plain")}
    response = client.request(sample["method"], path, **options)
    is_json = response.headers.get("content-type", "").startswith("application/json")
    body = response.json() if is_json else response.text
    if "select" in sample:
        for key in sample["select"].split("."):
            body = body[key]
    headers = {k: v for k, v in response.headers.items() if k in (
        "x-catalog", "access-control-allow-origin", "www-authenticate", "allow"
    )}
    return {"status": response.status_code, "headers": headers, "body": body}


def check_project(client):
    assert client.post("/books", json={"title": "Orbit"}).status_code == 409
    created = client.post("/books", json={"title": "Ice"})
    assert created.status_code == 201
    url = "/books/" + str(created.json()["id"])
    assert client.get(url).json()["read"] is False
    assert client.patch(url, json={"read": True}).json()["read"] is True
    assert client.get(url).json()["read"] is True
    assert client.delete(url).status_code == 204
    assert client.get(url).status_code == 404


def run(path, lesson, source, sample):
    path.write_text(source, encoding="utf8")
    app = runpy.run_path(str(path))
    if "test_count" in app:
        app["test_count"]()
    with TestClient(app["app"]) as client:
        if lesson["slug"] == "reading-list-project" and "Duplicate title" in source:
            check_project(client)
        return record(client, sample)


def capture(path, lesson):
    source = lesson["source"]
    assert source.count(lesson["before"]) == 1
    edited = source.replace(lesson["before"], lesson["after"])
    if "secondEdit" in lesson:
        edited = edited.replace(*lesson["secondEdit"])
    pairs = [[run(path, lesson, code, sample) for sample in lesson["requests"]]
             for code in (source, edited)]
    assert pairs[0][0] != pairs[1][0], lesson["slug"]
    return pairs


if __name__ == "__main__":
    lessons = json.loads((ROOT / "lessons.json").read_text(encoding="utf8"))
    with TemporaryDirectory() as directory:
        samples = {lesson["slug"]: capture(Path(directory) / "main.py", lesson)
                   for lesson in lessons}
    assert len(samples) == len(lessons) > 0
    output = ROOT / "responses.json"
    if "--write" in sys.argv:
        output.write_text(json.dumps(samples, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    else:
        expected = json.loads(output.read_text(encoding="utf8"))
        if samples != expected:
            changed = [k for k in samples.keys() | expected.keys() if samples.get(k) != expected.get(k)]
            sys.exit(f"Recorded examples differ in {changed}. Inspect the changes before regenerating.")
    print(f"{len(samples)} lessons, {4 * len(samples)} captured interactions and the CRUD sequence passed.")
