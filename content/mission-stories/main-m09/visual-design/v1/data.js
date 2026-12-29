// check_values.py가 미션 소스(ed230c5와 같은 제품 코드)로 계산한 값. 손으로 고치지 않는다.
window.M09 = {
 "counts": {
  "8": {
   "hashAvg": 1.0,
   "hashMax": 1,
   "listAvg": 4.5,
   "heapMax": 3
  },
  "16": {
   "hashAvg": 1.0,
   "hashMax": 1,
   "listAvg": 8.5,
   "heapMax": 4
  },
  "32": {
   "hashAvg": 1.28,
   "hashMax": 2,
   "listAvg": 16.5,
   "heapMax": 5
  },
  "64": {
   "hashAvg": 1.12,
   "hashMax": 2,
   "listAvg": 32.5,
   "heapMax": 6
  }
 },
 "hashes": {
  "user:1": "f7fd9aaa75081ceb",
  "user:9": "f7fd92aa75080f53",
  "user:3": "f7fd9caa75082051",
  "이름": "d91f93f4b0b99669",
  "user:01": "6c0725a4dcc5f04b"
 },
 "heap": {
  "start": [
   [
    10,
    "A"
   ],
   [
    30,
    "B"
   ],
   [
    20,
    "C"
   ],
   [
    40,
    "D"
   ]
  ],
  "pushed": [
   [
    5,
    "E"
   ],
   [
    10,
    "A"
   ],
   [
    20,
    "C"
   ],
   [
    40,
    "D"
   ],
   [
    30,
    "B"
   ]
  ],
  "popped": [
   5,
   "E"
  ],
  "after": [
   [
    10,
    "A"
   ],
   [
    30,
    "B"
   ],
   [
    20,
    "C"
   ],
   [
    40,
    "D"
   ]
  ]
 },
 "resizes": {
  "n": 1024,
  "at": [
   7,
   13,
   25,
   49,
   97,
   193,
   385,
   769
  ],
  "moved": 1538
 }
};
