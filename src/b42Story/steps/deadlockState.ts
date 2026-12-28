export type RelationState = { edges: {thread:number;resource:string;kind:string}[]; locks:string[]; stacks:(string|null)[]; value?:number; statuses?:string[]; result?:string; strong?:boolean; conditions?:boolean; focus?:string; process?:string; terminated?:boolean; comparison?:boolean; concept?:boolean; resourceStatus?:string; threadName?:string };
export const relationStates: Record<number, RelationState[]> = {
  "9": [
    {
      "edges": [],
      "value": 10,
      "locks": [],
      "stacks": [
        "읽은 값 없음",
        "읽은 값 없음"
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "share"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "share"
        }
      ],
      "value": 10,
      "locks": [],
      "stacks": [
        "읽은 값 없음",
        "읽은 값 없음"
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "read"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "read"
        }
      ],
      "value": 10,
      "stacks": [
        "읽은 값 10",
        "읽은 값 10"
      ],
      "locks": []
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "write"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "write"
        }
      ],
      "value": 11,
      "stacks": [
        "저장할 값 11",
        "저장할 값 11"
      ],
      "result": "경쟁 상태",
      "locks": []
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "wait"
        }
      ],
      "value": 10,
      "locks": [
        "A"
      ],
      "stacks": [
        "읽은 값 10",
        "읽은 값 없음"
      ]
    },
    {
      "edges": [
        {
          "thread": 2,
          "resource": "A",
          "kind": "hold"
        }
      ],
      "value": 12,
      "locks": [
        "A"
      ],
      "stacks": [
        "읽은 값 없음",
        "저장한 값 12"
      ],
      "statuses": [
        "사용 끝",
        "확보"
      ]
    },
    {
      "edges": [],
      "value": 12,
      "locks": [
        "A",
        "B"
      ],
      "statuses": [
        "사용 끝",
        "사용 끝"
      ],
      "stacks": [
        "읽은 값 없음",
        "읽은 값 없음"
      ]
    }
  ],
  "10": [
    {
      "edges": [],
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        "기록 없음",
        "기록 없음"
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        }
      ],
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        "기록 없음",
        "기록 없음"
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        },
        {
          "thread": 2,
          "resource": "B",
          "kind": "hold"
        }
      ],
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        "기록 없음",
        "기록 없음"
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        },
        {
          "thread": 2,
          "resource": "B",
          "kind": "hold"
        },
        {
          "thread": 1,
          "resource": "B",
          "kind": "wait"
        }
      ],
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        "기록 없음",
        "기록 없음"
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        },
        {
          "thread": 2,
          "resource": "B",
          "kind": "hold"
        },
        {
          "thread": 1,
          "resource": "B",
          "kind": "wait"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "wait"
        }
      ],
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        "기록 없음",
        "기록 없음"
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        },
        {
          "thread": 2,
          "resource": "B",
          "kind": "hold"
        },
        {
          "thread": 1,
          "resource": "B",
          "kind": "wait"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "wait"
        }
      ],
      "strong": true,
      "result": "순환 대기",
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        "기록 없음",
        "기록 없음"
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        },
        {
          "thread": 2,
          "resource": "B",
          "kind": "hold"
        },
        {
          "thread": 1,
          "resource": "B",
          "kind": "wait"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "wait"
        }
      ],
      "strong": true,
      "result": "순환 대기",
      "conditions": true,
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        "기록 없음",
        "기록 없음"
      ]
    }
  ],
  "11": [
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        },
        {
          "thread": 2,
          "resource": "B",
          "kind": "hold"
        },
        {
          "thread": 1,
          "resource": "B",
          "kind": "wait"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "wait"
        }
      ],
      "strong": true,
      "result": "순환 대기",
      "focus": "process",
      "process": "프로세스 · 살아 있음",
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        null,
        null
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        },
        {
          "thread": 2,
          "resource": "B",
          "kind": "hold"
        },
        {
          "thread": 1,
          "resource": "B",
          "kind": "wait"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "wait"
        }
      ],
      "strong": true,
      "result": "순환 대기",
      "focus": "process",
      "process": "프로세스 · 활동 징후 거의 없음",
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        null,
        null
      ]
    },
    {
      "edges": [
        {
          "thread": 1,
          "resource": "A",
          "kind": "hold"
        },
        {
          "thread": 2,
          "resource": "B",
          "kind": "hold"
        },
        {
          "thread": 1,
          "resource": "B",
          "kind": "wait"
        },
        {
          "thread": 2,
          "resource": "A",
          "kind": "wait"
        }
      ],
      "strong": true,
      "result": "순환 대기",
      "focus": "threads",
      "process": "프로세스",
      "locks": [
        "A",
        "B"
      ],
      "stacks": [
        null,
        null
      ]
    },
    {
      "edges": [],
      "locks": [],
      "terminated": true,
      "process": "프로세스 · 종료됨",
      "statuses": [
        "종료됨",
        "종료됨"
      ],
      "result": "실행 종료",
      "stacks": [
        null,
        null
      ]
    },
    {
      "edges": [],
      "locks": [],
      "comparison": true,
      "stacks": [
        null,
        null
      ]
    }
  ]
};
export const solutionState: RelationState = {
  "concept": true,
  "edges": [
    {
      "thread": 1,
      "resource": "A",
      "kind": "hold"
    },
    {
      "thread": 1,
      "resource": "B",
      "kind": "hold"
    },
    {
      "thread": 2,
      "resource": "A",
      "kind": "wait"
    }
  ],
  "locks": [
    "A",
    "B"
  ],
  "stacks": [
    null,
    null
  ],
  "process": "개념도 · 실제 앱에서 검증하지 않음",
  "result": "순환 없음"
};
