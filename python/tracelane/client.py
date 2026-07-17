from __future__ import annotations
import json, os, urllib.error, urllib.request
from typing import Any
from urllib.parse import quote

class TraceLaneError(Exception):
    def __init__(self, message: str, *, code: str | None = None, status: int | None = None) -> None:
        super().__init__(message)
        self.code, self.status = code, status

class TraceLaneClient:
    def __init__(self, api_key: str | None = None, base_url: str | None = None, *, timeout: float = 60.0) -> None:
        self.api_key = api_key or os.environ.get("TALOCODE_API_KEY")
        self.base_url = (base_url or os.environ.get("TALOCODE_BASE_URL") or "https://api.talocode.site").rstrip("/")
        self.timeout = timeout

    def _headers(self) -> dict[str, str]:
        h = {"Content-Type": "application/json"}
        if self.api_key:
            h["Authorization"] = f"Bearer {self.api_key}"
        return h

    def _request(self, method: str, path: str, body: dict[str, Any] | None = None) -> dict[str, Any]:
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(f"{self.base_url}{path}", data=data, headers=self._headers(), method=method)
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                raw = resp.read().decode()
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            msg = str(e)
            try:
                d = json.loads(e.read().decode())
                err = d.get("error")
                msg = err if isinstance(err, str) else (err or {}).get("message", msg)
            except Exception:
                pass
            raise TraceLaneError(msg, status=e.code) from e

    def health(self): return self._request("GET", "/v1/tracelane/health")
    def pricing(self): return self._request("GET", "/v1/tracelane/pricing")
    def capabilities(self): return self._request("GET", "/v1/tracelane/capabilities")
    def create_run(self, name: str | None = None, **kw: Any):
        body = dict(kw)
        if name: body["name"] = name
        return self._request("POST", "/v1/tracelane/runs", body)
    def start_span(self, run_id: str, name: str, kind: str = "custom", **kw: Any):
        body = {"name": name, "kind": kind, **kw}
        return self._request("POST", f"/v1/tracelane/runs/{quote(run_id, safe='')}/spans", body)
    def end_span(self, run_id: str, span_id: str, status: str = "ok", **kw: Any):
        body = {"status": status, **kw}
        # camelCase for TS API
        if "cost_credits" in body:
            body["costCredits"] = body.pop("cost_credits")
        if "tokens_in" in body:
            body["tokensIn"] = body.pop("tokens_in")
        if "tokens_out" in body:
            body["tokensOut"] = body.pop("tokens_out")
        return self._request("POST", f"/v1/tracelane/runs/{quote(run_id, safe='')}/spans/{quote(span_id, safe='')}/end", body)
    def complete_run(self, run_id: str, **kw: Any):
        return self._request("POST", f"/v1/tracelane/runs/{quote(run_id, safe='')}/complete", kw or {})
    def get_run(self, run_id: str):
        return self._request("GET", f"/v1/tracelane/runs/{quote(run_id, safe='')}")
    def list_runs(self):
        return self._request("GET", "/v1/tracelane/runs")
    def export_run(self, run_id: str):
        return self._request("GET", f"/v1/tracelane/runs/{quote(run_id, safe='')}/export")

def create_tracelane_client(api_key: str | None = None, base_url: str | None = None, **kw: Any) -> TraceLaneClient:
    return TraceLaneClient(api_key=api_key, base_url=base_url, **kw)
