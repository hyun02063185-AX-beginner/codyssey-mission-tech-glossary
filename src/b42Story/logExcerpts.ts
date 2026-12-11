// Verbatim excerpts from the pinned evidence files. Charts read evidenceData.ts.
export const cpuLog = `2026-12-04 12:10:30,951 [INFO] [CpuWorker] Current Load: 5.00%
2026-12-04 12:10:34,069 [INFO] [CpuWorker] Current Load: 12.21%
2026-12-04 12:10:37,188 [INFO] [CpuWorker] Current Load: 16.06%
2026-12-04 12:10:40,305 [INFO] [CpuWorker] Current Load: 21.44%
2026-12-04 12:10:43,421 [INFO] [CpuWorker] Current Load: 28.68%
2026-12-04 12:10:46,540 [INFO] [CpuWorker] Current Load: 34.88%
2026-12-04 12:10:49,658 [INFO] [CpuWorker] Current Load: 40.83%
2026-12-04 12:10:52,774 [INFO] [CpuWorker] Current Load: 50.61%
2026-12-04 12:10:52,876 [CRITICAL] [CpuWorker] CPU Threshold Violated! (50.61000000000001%).`;

export const deadlockLog = `2026-12-04 12:16:43,865 [INFO] [AgentWorker][Worker-Thread-1] LOCK ACQUIRED: [Shared_Memory_A]. (Holding...)
2026-12-04 12:16:43,866 [INFO] [AgentWorker][Worker-Thread-2] LOCK ACQUIRED: [Socket_Pool_B]. (Holding...)
2026-12-04 12:16:45,876 [INFO] [AgentWorker][Worker-Thread-1] WAITING for [Socket_Pool_B]... (Status: BLOCKED)
2026-12-04 12:16:45,877 [INFO] [AgentWorker][Worker-Thread-2] WAITING for [Shared_Memory_A]... (Status: BLOCKED)`;

export const memoryLog = `2026-12-04 12:09:27,117 [CRITICAL] [MemoryGuard] Memory limit exceeded (150MB >= 128MB) / (Recommend Over 256MB)
2026-12-04 12:09:27,117 [CRITICAL] [MemoryGuard] Self-terminating process 44521 to prevent system instability.
2026-12-04 12:09:51,797 [CRITICAL] [MemoryGuard] Memory limit exceeded (200MB >= 200MB) / (Recommend Over 256MB)
2026-12-04 12:09:51,797 [CRITICAL] [MemoryGuard] Self-terminating process 44806 to prevent system instability.
2026-12-04 12:06:21,718 [CRITICAL] [MemoryGuard] Memory limit exceeded (275MB >= 256MB) / (Recommend Over 256MB)
2026-12-04 12:06:21,718 [CRITICAL] [MemoryGuard] Self-terminating process 42496 to prevent system instability.`;
