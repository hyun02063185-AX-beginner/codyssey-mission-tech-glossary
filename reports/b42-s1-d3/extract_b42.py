"""Extract B4-2 S1-D3 prototype data from Codyssey_B4-2@6659f45 evidence excerpts.

No rounding, no interpolation. Every time is converted to seconds from the
run's supervise.py start_ts (parent start). Source line numbers are emitted.
Usage: python -I extract_b42.py <evidence_dir> <out.ts>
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

ts = ("// Generated by extract_b42.py from " + payload["repo"] + "@" + payload["commit"] + " " + payload["evidenceDir"] + "\n"
      "// Times are seconds from the run's supervise.py start_ts (parent start). Values are not rounded or interpolated.\n"
      "// S1-D3 prototype data only. Not wired to any public route.\n"
      "export const b42Evidence = " + json.dumps(payload, ensure_ascii=False, indent=1) + " as const;\n")
with open(out, "w", encoding="utf-8", newline="\n") as f:
    f.write(ts)
print("ok", {s["limit"]: (len(s["samples"]), s["endS"], s["lastSeen"], s["firstMissing"]) for s in sim1})
print("cpu", cpu_data["violation"], cpu_data["endS"], len(cpu_data["workerCpu"]))
print("dl", [(s["clock"], s["t"]) for s in steps])
