"""Extract B4-2 mission story data from Codyssey_B4-2@6659f45 evidence excerpts.

No rounding, no interpolation. Every time is converted to seconds from the
run's supervise.py start_ts (parent start). Source line numbers are emitted.
Usage: python -I scripts/extract_b42_story_data.py <evidence_dir> src/b42Story/evidenceData.ts
"""
import json, re, sys
from datetime import datetime

ev, out = sys.argv[1], sys.argv[2]

def lines(name):
    with open(f"{ev}/{name}", encoding="utf-8") as f:
        return f.read().split("\n")

def secs(hms):  # "12:09:09.869" or "12:09:09,869" -> seconds of day (ms precision)
    h, m, s = hms.replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + round(float(s) * 1000) / 1000

def rel(t, t0):
    return round((secs(t) - t0) * 1000) / 1000

def blocks(L, file):
    idx = [i for i, l in enumerate(L) if l.startswith("=" * 20 + " run ") or l.startswith("=" * 67 + " run ")]
    res = []
    for k, i in enumerate(idx):
        j = idx[k + 1] if k + 1 < len(idx) else len(L)
        res.append((L[i].split(" run ")[1].strip(), i, j))
    return res

def kv(L, a, b, key):
    for n in range(a, b):
        if L[n].startswith(key + "="):
            return L[n].split("=", 1)[1], n + 1
    raise KeyError(key)

def parse_run(file, runname):
    L = lines(file)
    for name, a, b in blocks(L, file):
        if name.endswith(runname):
            break
    else:
        raise KeyError(runname)
    r = {"run": name, "file": file, "lines": [a + 1, b]}
    st, st_line = kv(L, a, b, "start_ts")
    t0 = secs(st[11:23])
    r["start"] = {"ts": st, "line": st_line}
    for key in ["env_MEMORY_LIMIT", "env_CPU_MAX_OCCUPY", "env_MULTI_THREAD_ENABLE", "duration_ms", "signal", "wrapper_sent", "ru_maxrss_kib", "end_ts", "worker_pid"]:
        v, n = kv(L, a, b, key)
        r[key] = {"value": v, "line": n}
    r["end_s"] = rel(r["end_ts"]["value"][11:23], t0)
    # worker samples
    hdr = next(n for n in range(a, b) if L[n].startswith("--- worker proc.csv"))
    samples = []
    n = hdr + 1
    while n < b and re.match(r"^\d\d:\d\d:\d\d\.\d{3},", L[n]):
        c = L[n].split(",")
        samples.append({"t": rel(c[0], t0), "clock": c[0], "cpu": None if c[3] == "" else float(c[3]),
                        "sys": None if c[4] == "" else float(c[4]), "rss": int(c[5]), "line": n + 1})
        n += 1
    r["samples"] = samples
    gone = next(n for n in range(a, b) if L[n].startswith("TARGET_GONE"))
    m = re.search(r"last_seen=\S+T(\S+)\+0900 .* first_missing=\S+T(\S+)\+0900", L[gone])
    r["targetGone"] = {"lastSeen": rel(m.group(1), t0), "firstMissing": rel(m.group(2), t0), "line": gone + 1}
    logs = []
    for n in range(a, b):
        mm = re.match(r"^2026-12-04 (\d\d:\d\d:\d\d,\d{3}) \[(\w+)\] (.*)$", L[n])
        if mm:
            logs.append({"t": rel(mm.group(1), t0), "clock": mm.group(1).replace(",", "."), "level": mm.group(2), "text": mm.group(3), "line": n + 1})
    r["logs"] = logs
    return r

oom = {lim: parse_run("docs_evidence_m1.2-m1.4_oom-memoryguard.txt", f"m12-oom-limit{lim}") for lim in (128, 200, 256)}
cpu = parse_run("docs_evidence_m1.2-m1.4_cpu-threshold.txt", "m13-cpu-occ100")
# Deadlock run has a long sample table; reuse parser.
dl = parse_run("docs_evidence_m1.2-m1.4_deadlock.txt", "m14-deadlock-mt-true")

def guard(r):
    return [l for l in r["logs"] if "MemoryGuard" in l["text"]]

sim1 = []
for lim, r in oom.items():
    sim1.append({
        "limit": lim, "run": r["run"], "sourceLines": r["lines"],
        "durationMs": int(r["duration_ms"]["value"]), "endS": r["end_s"], "signal": r["signal"]["value"],
        "wrapperSent": r["wrapper_sent"]["value"],
        "samples": [[s["t"], s["rss"]] for s in r["samples"]],
        "guard": [{"t": g["t"], "text": g["text"].replace("[MemoryGuard] ", "")} for g in guard(r)],
        "lastSeen": r["targetGone"]["lastSeen"], "firstMissing": r["targetGone"]["firstMissing"],
    })

load = [l for l in cpu["logs"] if "Current Load" in l["text"]]
viol = next(l for l in cpu["logs"] if "Threshold Violated" in l["text"])
cpu_data = {
    "run": cpu["run"], "sourceLines": cpu["lines"], "endS": cpu["end_s"], "durationMs": int(cpu["duration_ms"]["value"]),
    "signal": cpu["signal"]["value"], "wrapperSent": cpu["wrapper_sent"]["value"],
    "load": [[l["t"], float(re.search(r"Current Load: ([\d.]+)%", l["text"]).group(1))] for l in load],
    "violation": {"t": viol["t"], "clock": viol["clock"], "text": viol["text"].replace("[CpuWorker] ", "")},
    "workerCpu": [[s["t"], s["cpu"]] for s in cpu["samples"]],
    "systemCpu": [[s["t"], s["sys"]] for s in cpu["samples"]],
    "lastSeen": cpu["targetGone"]["lastSeen"], "firstMissing": cpu["targetGone"]["firstMissing"],
}

steps = []
for pat in ["Worker-Thread-1] LOCK ACQUIRED", "Worker-Thread-2] LOCK ACQUIRED", "Worker-Thread-1] WAITING", "Worker-Thread-2] WAITING"]:
    l = next(x for x in dl["logs"] if pat in x["text"])
    steps.append({"clock": l["clock"], "t": l["t"], "text": l["text"].replace("[AgentWorker]", "").strip(), "line": l["line"]})
dl_data = {"run": dl["run"], "sourceLines": dl["lines"], "durationMs": int(dl["duration_ms"]["value"]),
           "wrapperSent": dl["wrapper_sent"]["value"], "steps": steps}

w256 = oom[256]
first_run = {"parentRssKiB": 2200, "ruMaxrssKiB": 299884, "durationS": 32.8,
             "source": "docs/mission/RESUME.md 84, 109-114; README.md 99-111 (first run record deleted; parent line drawn from a fixed value, no samples)"}

payload = {
    "repo": "hyun02063185-AX-beginner/Codyssey_B4-2", "commit": "6659f45", "evidenceDir": "docs/evidence/m1.2-m1.4/",
    "sim1": sim1, "cpu": cpu_data, "deadlock": dl_data, "firstRun": first_run,
    "worker256": {"samples": [[s["t"], s["rss"]] for s in w256["samples"]], "ruMaxrssKiB": int(w256["ru_maxrss_kib"]["value"])},
}

# ---- S2 additions -------------------------------------------------------
occ30 = parse_run("docs_evidence_m1.2-m1.4_cpu-threshold.txt", "m13-cpu-occ30")
L_cpu = lines("docs_evidence_m1.2-m1.4_cpu-threshold.txt")
stop30, _ = kv(L_cpu, occ30["lines"][0] - 1, occ30["lines"][1], "stop_reason")
def wchan_summary(file, run):
    L = lines(file)
    a, b = run["lines"][0] - 1, run["lines"][1]
    h = next(n for n in range(a, b) if L[n].startswith("--- worker threads.csv summary"))
    out_ = []
    n = h + 1
    while n < b and re.match(r"^\s+\d+ \d+,", L[n]):
        cnt, rest = L[n].split(None, 1)
        tid, state, wchan = rest.split(",")
        out_.append({"tid": int(tid), "state": state, "wchan": wchan, "samples": int(cnt)})
        n += 1
    return out_
payload["healthy30"] = {
    "run": occ30["run"], "sourceLines": occ30["lines"], "durationMs": int(occ30["duration_ms"]["value"]),
    "stopReason": stop30, "wrapperSent": occ30["wrapper_sent"]["value"],
    "rss": [[s["t"], s["rss"]] for s in occ30["samples"]],
    "load": [[l["t"], float(re.search(r"Current Load: ([\d.]+)%", l["text"]).group(1))] for l in occ30["logs"] if "Current Load" in l["text"]],
    "flush": [{"t": l["t"], "clock": l["clock"], "text": l["text"].replace("[System] ", "")} for l in occ30["logs"] if "Flushed" in l["text"]],
    "reachedLimit": [{"t": l["t"], "text": l["text"].replace("[MemoryWorker] ", "")} for l in occ30["logs"] if "Reached Limit" in l["text"]],
    "threads": wchan_summary("docs_evidence_m1.2-m1.4_cpu-threshold.txt", occ30),
}
payload["heap256"] = [[l["t"], int(re.search(r"Current Heap: (\d+)MB", l["text"]).group(1))] for l in oom[256]["logs"] if "Current Heap" in l["text"]]
payload["guard256"] = [{"t": l["t"], "clock": l["clock"], "text": l["text"].replace("[MemoryGuard] ", "")} for l in guard(oom[256])]
payload["oomEnd256"] = {"endS": oom[256]["end_s"], "lastSeen": oom[256]["targetGone"]["lastSeen"], "firstMissing": oom[256]["targetGone"]["firstMissing"], "signal": oom[256]["signal"]["value"]}
L_dl = lines("docs_evidence_m1.2-m1.4_deadlock.txt")
stop_dl, _ = kv(L_dl, dl["lines"][0] - 1, dl["lines"][1], "stop_reason")
dl_data.update({
    "stopReason": stop_dl, "endS": dl["end_s"],
    "logTimes": [l["t"] for l in dl["logs"]],
    "workerCpu": [[s["t"], s["cpu"]] for s in dl["samples"]],
    "rss": [[s["t"], s["rss"]] for s in dl["samples"]],
    "lastSeen": dl["targetGone"]["lastSeen"], "firstMissing": dl["targetGone"]["firstMissing"],
    "threads": wchan_summary("docs_evidence_m1.2-m1.4_deadlock.txt", dl),
})
S = lines("docs_evidence_m1.2-m1.4_scheduler-bonus.txt")
a = S.index("=== m13-cpu-occ30") + 1
b = next(i for i in range(a, len(S)) if S[i].startswith("==="))
sched = []
t0s = None
for n in range(a, b):
    mm = re.match(r"^2026-12-04 (\d\d:\d\d:\d\d,\d{3}) \[INFO\] \[([\w-]+)\] (.*)$", S[n])
    if not mm:
        continue
    t = secs(mm.group(1))
    t0s = t if t0s is None else t0s
    sched.append({"t": round((t - t0s) * 1000) / 1000, "clock": mm.group(1).replace(",", "."), "who": mm.group(2), "text": mm.group(3), "line": n + 1})
payload["scheduler"] = {"run": "m13-cpu-occ30", "file": "scheduler-bonus.txt", "events": sched}

def check(cond, msg):
    if not cond:
        raise SystemExit("CHECK FAILED: " + msg)

check([s["durationMs"] for s in sim1] == [17467, 23480, 32709], "durations")
check([s["samples"][0][1] for s in sim1] == [18348, 18456, 18424], "first samples")
check(sim1[2]["samples"][-1][1] == 274464, "256 last sample")
check(max(c for _, c in cpu_data["workerCpu"] if c is not None) == 4.01, "cpu max 4.01")
check(cpu_data["load"][-1][1] == 50.61, "load 50.61")
check(max(c for _, c in cpu_data["systemCpu"] if c is not None) == 1.17, "sys max this run")
check([s["clock"] for s in steps] == ["12:16:43.865", "12:16:43.866", "12:16:45.876", "12:16:45.877"], "deadlock clocks")
h30 = payload["healthy30"]
check(h30["durationMs"] > 149000 and h30["stopReason"] == "max_runtime", "occ30 ran to the 150 s limit")
check([f["clock"] for f in h30["flush"]] == ["12:12:23.296", "12:13:29.368"], "occ30 flush clocks")
check(any(r == 530856 for _, r in h30["rss"]) and any(r == 18776 for _, r in h30["rss"]), "flush 530,856 -> 18,776")
check(any(r == 529684 for _, r in h30["rss"]) and any(r == 68848 for _, r in h30["rss"]), "flush 529,684 -> 68,848")
check(payload["heap256"][-1][1] == 275, "heap 275")
check(dl_data["durationMs"] == 90026 and len(dl_data["rss"]) == 90, "deadlock 90 s, 90 samples")
check(min(r for _, r in dl_data["rss"]) == 18480 and max(r for _, r in dl_data["rss"]) == 18560, "deadlock RSS 18,480-18,560")
check(sorted(t["samples"] for t in dl_data["threads"] if t["wchan"] == "futex_wait") == [81, 81, 83], "futex_wait 81/81/83")
check(abs(dl_data["logTimes"][-1] - 9.192) < 1e-9, "last BLOCKED +9.192")
check(payload["scheduler"]["events"][-1]["t"] == 1.081 and len(payload["scheduler"]["events"]) == 25, "scheduler 1.081 s, 25 lines")

ts = ("// Generated by scripts/extract_b42_story_data.py from " + payload["repo"] + "@" + payload["commit"] + " " + payload["evidenceDir"] + "\n"
      "// Times are seconds from the run's supervise.py start_ts (parent start); scheduler times from its first log line.\n"
      "// Values are not rounded or interpolated. Regenerate instead of editing by hand.\n"
      "export const b42Evidence = " + json.dumps(payload, ensure_ascii=False, indent=1) + " as const;\n")
with open(out, "w", encoding="utf-8", newline="\n") as f:
    f.write(ts)
print("ok", {s["limit"]: (len(s["samples"]), s["endS"], s["lastSeen"], s["firstMissing"]) for s in sim1})
print("cpu", cpu_data["violation"], cpu_data["endS"], len(cpu_data["workerCpu"]))
print("dl", [(s["clock"], s["t"]) for s in steps])
