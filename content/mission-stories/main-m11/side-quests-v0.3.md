# B6-1 사이드퀘스트 설계 v0.3 (M2 → M3-2)

> **상태:** M3-2 보완본 — 원고 r3과 14개 화면 시안을 만들었다. **Owner의 시안 승인 전이며 웹에 구현하지 않았다.**
> **작성:** Claude Code · 2026-12-23 · 브랜치 `content/b61-post-review-revision`
> **화면 문장의 정본:** [화면 원고 r2 2부](screen-copy-v0.3-r2.md#2부-사이드퀘스트) · **그림 설계:** [시각 설계서 §3-3](visual-design-v0.3.md)

## 1. 구성

| 편 | 출발 질문 | 화면 | 진입 → 복귀 | M1 후보와의 관계 |
| --- | --- | --- | --- | --- |
| **A** 데이터베이스의 종류 | 관계형이 아닌 데이터베이스는 무엇이 다를까? | A-1 ~ A-3 (3) | S02-2 → S02-3 | SQ-A |
| **B** 자료형과 DBMS별 차이 | 이름은 CHAR일까 TEXT일까? | B-1 ~ B-3 (3) | S02-2 → S02-3 | SQ-B + MSSQL |
| **C** 무결성과 DBMS별 FK 검사 | 다른 DBMS도 연결할 때마다 검사를 켜야 할까? | C-1 ~ C-3 (3) | S02-4 → S03-1 | SQ-C |
| **D** 데이터 검색과 성능 | 인덱스 안에서는 어떻게 찾고, 겹치면 무엇이 문제일까? | D-1 ~ D-5 (5) | S03-7 → S04-1 | SQ-D + SQ-E + SQ-F |

- 들어가지 않아도 본편이 이어진다. 본편 화면은 사이드의 내용을 전제로 하지 않는다.
- 모든 화면에서 본편으로 바로 돌아갈 수 있고, 마지막 화면은 떠난 화면의 **다음 화면**으로 보낸다.
- 학생·수업·수강·점수 사례를 그대로 쓴다. 새 인물이나 새 데이터를 만들지 않는다.
- 다루지 않는 것: 제품 순위, 설치와 운영, 측정하지 않은 속도 비교, B-tree의 분할 절차, 튜닝 기법.

## 2. 사이드 D의 내부 장면

요청한 다섯 주제를 한 화면에 넣으면 질문이 섞이므로 다섯 화면으로 나누었다. 앞 화면의 답이 다음 화면의 질문을 만든다.

| 화면 | 주제 | 앞 화면에서 이어지는 이유 |
| --- | --- | --- |
| D-1 | 집계·서브쿼리의 접근 비용 | 본편 S03-7: 찾는 방법은 DBMS가 고른다 → 그러면 얼마나 읽을까 |
| D-2 | 탐색 알고리즘 | 일부만 읽으려면 찾을 곳을 좁혀야 한다 |
| D-3 | B-tree | 절반씩 좁히는 생각을 저장 구조로 만든다 |
| D-4 | 복합 인덱스 | 정렬 기준이 두 열이면 어느 질문에 쓸 수 있나 |
| D-5 | 겹치는 인덱스의 비용 | 앞 열이 같은 인덱스를 하나 더 만든 Q15로 돌아온다 |

**쉬어 가는 지점:** D-2 끝에서 본편으로 돌아가도 "왜 덜 읽어도 되는가"까지는 답이 된다.

## 3. B5-1 · B5-2와의 연결

독립된 편을 만들지 않고 필요한 화면 안에서 연결한다. 두 미션을 하지 않은 학습자도 읽을 수 있게 한 문장으로 설명한다.

| 연결 | 놓는 화면 | 같은 점 | 다른 점 (반드시 함께 적음) |
| --- | --- | --- | --- |
| B5-1 Mini Redis | A-3 | 데이터를 저장하고 꺼낸다 | 키 하나로 값을 찾는다. 표 사이의 관계나 JOIN을 다루지 않는다 |
| B5-1 해시맵 | D-2 | 전체를 읽지 않고 찾는다 | 키에서 위치를 계산한다. 순서를 지키지 않아 범위 찾기에는 맞지 않는다 |
| B5-2 커밋 그래프 | A-3 | 다른 항목을 가리킨다 | 메모리 안의 자료구조이며 그래프 데이터베이스가 아니다 |
| B5-2 역색인 | D-5 | 값에서 위치로 가는 목록을 미리 만들고, 저장할 때 함께 고친다 | 정렬된 B-tree가 아니라 단어별 커밋 목록이다 |

**2026-12-23 저장소 대조 결과**

| 미션 | 기준 | 실제 상태 | 화면 문장 |
| --- | --- | --- | --- |
| B5-1 | [`main` `417f06f`](https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1) | 설계 문서만 있고 **구현 전**. 체이닝 해시맵(`architecture.md` §2-2), 없는 키에는 `(nil)`(`requirements.md` F-15) | "만드는 미션이다"로 쓴다 |
| B5-2 | [`main` `399e6b8`](https://github.com/hyun02063185-AX-beginner/Codyssey_B5-2) | **필수 기능 구현 완료.** 없는 부모를 가리키는 커밋은 저장하지 않는다(`repository.py` `add_commit`). 단어마다 커밋 목록을 두고 커밋을 저장할 때 함께 고친다(`index.py`) | A-3의 커밋 `f611733` → `6788d0d`는 README의 실제 실행 예다 |

B5-1이 구현되면 A-3의 출처 문장을 고친다. 공개 전에 상태를 다시 확인한다.

## 4. DBMS별 비교 — 화면 B-3 · C-2의 표 내용

**확인 표시:** ● 실행해 확인 · ○ 공식 문서 본문 확인. 실행 환경은 SQLite 3.43.2, MySQL 8.4.13, PostgreSQL 17.12의 기본 설정이다. MSSQL은 실행하지 않았다. MySQL의 △ 표시는 M3-2에서 모두 해소했다.

### 4-1. 문자 자료형 (B-3)

| | SQLite | MySQL (InnoDB) | PostgreSQL | MSSQL |
| --- | --- | --- | --- | --- |
| VARCHAR(10)의 뜻 | 적을 수 있지만 길이를 막지 않는다 ● | 최대 10글자. 한글 11글자는 거절 ● ○ | 최대 10글자. 한글 11글자는 거절. 넘친 글자가 모두 빈칸이면 잘라 낸다 ● ○ | 최대 10**바이트** ○ |
| CHAR(10)에 짧은 값을 넣으면 | 채우지 않는다 ● | 빈칸을 채워 저장하고 읽을 때 뗀다 ● ○ | 빈칸을 채워 저장 ● ○ | 고정 크기로 저장 ○ |
| TEXT | 문자를 담는 기본 형식 ● | 일반 인덱스에 앞부분 길이를 지정해야 한다(FULLTEXT 인덱스는 다르다) ● ○ | 길이 제한을 적지 않는다 ●. 값 하나의 한도는 약 1GB이고, 문서는 대부분의 경우 CHAR 대신 TEXT나 VARCHAR를 권한다 ○ | 없어질 자료형. VARCHAR(MAX)·NVARCHAR(MAX)를 쓴다 ○ |
| 옮길 때 확인할 것 | 길이 규칙이 필요하면 `CHECK(length(열) <= 10)` ●. STRICT 표는 길이를 제한하지 않는다 | 넘친 값을 거절하는 설정(엄격 모드)인지. 끄면 경고만 남기고 잘라 저장한다 ● | CHAR에 성능 이점이 없다. 채운 빈칸 때문에 대체로 가장 느리다 ○ | 여러 언어의 문자는 NVARCHAR를 검토 ○ |

### 4-2. 외래키 검사 (C-2)

| | SQLite | MySQL (InnoDB) | PostgreSQL | MSSQL |
| --- | --- | --- | --- | --- |
| 선언한 뒤의 시작 상태 | **빌드 설정에 따라 다르다.** 보통 꺼져 있다 ● ○ | 켜져 있다 ● | 켜져 있다 ● ○ | 켜져 있다 ○ |
| 끄는 단위 | 연결 ● | 연결, 또는 앞으로 맺을 모든 연결(전역 설정) ● | 관리자 권한으로 연결 설정이나 표의 트리거 ● ○. 18부터는 제약마다 `NOT ENFORCED`도 가능하며, 이 방법은 다시 켤 때 기존 행을 확인한다 ○ | 제약 ○ |
| 다시 켤 때 기존 행을 확인하는가 | 하지 않는다. 점검 명령을 따로 쓴다 ● | 하지 않는다 ● | 위의 두 방법에서는 하지 않는다(17) ● | 기본은 하지 않는다. 확인하도록 지정할 수 있다 ○ |
| 외래키 열(예: `enrollment.student_id`)의 인덱스 자동 생성 | 하지 않는다 ● | 없으면 만든다 ● | 하지 않는다 ● ○ | 하지 않는다 ○ |

MySQL과 PostgreSQL은 네트워크를 끊은 일회용 컨테이너에서 확인하고 지웠다. 미션 저장소의 데이터베이스는 쓰지 않았다.

## 5. 사실 근거

| 사실 | 화면 | 근거 | 상태 |
| --- | --- | --- | --- |
| SQLite의 FK 검사 기본값은 컴파일 옵션 `SQLITE_DEFAULT_FOREIGN_KEYS`로 정해지고, 연결마다 켜고 끌 수 있다. 트랜잭션이 진행 중일 때는 바꿔도 적용되지 않는다(재실행 확인) | S02-4 · C-2 | [SQLite 컴파일 옵션](https://www.sqlite.org/compile.html) | 본문 확인 |
| 트랜잭션이 진행 중이면 이 설정을 바꿔도 적용되지 않는다 | C-2 후보 | [SQLite PRAGMA](https://www.sqlite.org/pragma.html) | 본문 확인 |
| 검사를 켠 뒤에도 잘못된 행이 남고 점검에서 1건 발견된다 | C-3 | 재실행(27행, 위반 1건) | 실행 확인 |
| NOT NULL·UNIQUE·CHECK·FOREIGN KEY가 각각 거절한다 | C-1 | 재실행(오류 4종) | 실행 확인 |
| NOT NULL은 NULL만 막고 빈 문자는 막지 않는다. 58점은 범위 안이라 저장된다 | C-1 | 재실행 | 실행 확인 |
| 문서형의 목록 안 값에도 인덱스를 만들 수 있다 | A-2 | [Multikey Indexes](https://www.mongodb.com/docs/manual/core/indexes/index-types/index-multikey/) | 본문 확인 |
| 자기 평균보다 높은 시험을 찾을 때 SQLite가 임시 인덱스를 만들었다 | D-1 | 재실행(`AUTOMATIC COVERING INDEX`) | 실행 확인 |
| MySQL의 FK 검사는 기본으로 켜져 있고, 다시 켜도 기존 행을 검사하지 않는다 | C-2 · C-3 | [MySQL 8.4 FOREIGN KEY](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html) · 서버 소스의 기본값(`sys_vars.cc`) | **실행 확인**(8.4.13) |
| PostgreSQL의 제약은 ENFORCED가 기본이며 이때 시스템이 만족 여부를 검사한다 | C-2 | [PostgreSQL CREATE TABLE](https://www.postgresql.org/docs/current/sql-createtable.html) | 본문 확인. M1의 `확인 필요`를 해소 |
| MSSQL은 새 제약을 추가할 때 기존 데이터를 확인하고(WITH CHECK), 다시 켤 때는 확인하지 않는(WITH NOCHECK) 것이 기본이다 | C-2 · C-3 | [MSSQL ALTER TABLE](https://learn.microsoft.com/en-us/sql/t-sql/statements/alter-table-transact-sql) | 본문 확인 |
| MSSQL의 외래키는 끌 수 있고, 끈 뒤의 입력·수정은 검사하지 않는다 | C-2 | [외래키 비활성화](https://learn.microsoft.com/en-us/sql/relational-databases/tables/disable-foreign-key-constraints-with-insert-and-update-statements) | 본문 확인 |
| MSSQL은 기본키에 고유 인덱스를 자동으로 만들지만, 외래키에는 만들지 않는다 | C-2 | [기본키와 외래키 제약](https://learn.microsoft.com/en-us/sql/relational-databases/tables/primary-and-foreign-key-constraints) | 본문 확인 |
| MSSQL의 char(n)·varchar(n)에서 n은 바이트 수, nvarchar(n)은 바이트 쌍의 수다 | B-3 | [char·varchar](https://learn.microsoft.com/en-us/sql/t-sql/data-types/char-and-varchar-transact-sql) · [nchar·nvarchar](https://learn.microsoft.com/en-us/sql/t-sql/data-types/nchar-and-nvarchar-transact-sql) | 본문 확인 |
| MSSQL의 text는 앞으로 제거될 자료형이다 | B-3 | [ntext·text·image](https://learn.microsoft.com/en-us/sql/t-sql/data-types/ntext-text-and-image-transact-sql) | 본문 확인 |
| SQLite는 VARCHAR 길이를 강제하지 않는다. DATE로 선언해도 문자로 저장된다 | B-1 · B-3 | [SQLite Datatypes](https://www.sqlite.org/datatype3.html) + 재실행 | 실행 확인 |
| 줄표 없는 전화번호를 정수 열에 넣으면 앞자리 0이 사라진다 | B-1 | 재실행(시험 값) | 실행 확인 |
| PostgreSQL의 char(n)은 빈칸을 채우며 성능 이점이 없다 | B-2 · B-3 | [PostgreSQL 문자 자료형](https://www.postgresql.org/docs/current/datatype-character.html) | 본문 확인 |
| MySQL의 CHAR·VARCHAR·TEXT 동작 | B-3 | [CHAR·VARCHAR](https://dev.mysql.com/doc/refman/8.4/en/char.html) · [BLOB·TEXT](https://dev.mysql.com/doc/refman/8.4/en/blob.html) | 본문 확인(MySQL 8.4 배포본에 들어 있는 공식 매뉴얼 본문) + **실행 확인**(8.4.13) |
| MongoDB 문서는 이름-값 쌍이며 다른 문서와 배열을 담을 수 있다. 다른 모음과 잇는 `$lookup`이 있다 | A-1 · A-2 | [Documents](https://www.mongodb.com/docs/manual/core/document/) · [$lookup](https://www.mongodb.com/docs/manual/reference/operator/aggregation/lookup/) | 본문 확인 |
| Redis는 키에 문자열 등 여러 자료구조를 연결한다 | A-1 | [Redis 자료형](https://redis.io/docs/latest/develop/data-types/) | 본문 확인 |
| Neo4j는 노드와 관계로 데이터를 담는다 | A-1 | [Graph database concepts](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/) | 본문 확인 |
| 평균은 30행을 모두 읽는다(SCAN). 자기 평균보다 높은 시험은 바깥에서 시험 30행을 읽고(SCAN), 시험마다 수강 표의 행을 기본키로 찾고(SEARCH), 안쪽을 상관 서브쿼리로 처리한다 | D-1 | 재실행 + [SQLite EXPLAIN QUERY PLAN](https://www.sqlite.org/eqp.html) | 실행 확인 |
| 26건을 절반씩 좁히면 최대 5번 확인한다 | D-2 | 계산 + 실제 학생 번호 목록으로 확인 | 계산 확인 |
| B6-1의 수강 인덱스는 26건이 한 페이지에 들어 있다 | D-3 | 재실행(`dbstat`, 새 메모리 DB) | 실행 확인 |
| B-tree는 여러 층이며 맨 아래 페이지가 표의 행을 가리킨다 | D-3 | [PostgreSQL B-tree](https://www.postgresql.org/docs/current/btree.html) | 본문 확인. 세부 구조는 DBMS마다 다름 |
| 학생 5번은 SEARCH, 수업 4번은 SCAN | D-4 | 재실행 | 실행 확인 |
| 문자열 인덱스는 이름 전체와 앞부분으로는 좁혀 찾고(SEARCH), 중간에 든 글자로는 표 전체를 읽는다(SCAN). 앞부분도 문법에 따라 다르다: SQLite 기본 설정에서 `GLOB '중등*'`은 SEARCH, `LIKE '중등%'`은 SCAN | D-3 | 재실행(새 메모리 DB의 `course_name`에 시험용 인덱스) + [SQLite LIKE 최적화](https://www.sqlite.org/optoverview.html) · [PostgreSQL 인덱스 종류](https://www.postgresql.org/docs/current/indexes-types.html) | 실행 확인 |
| 전문 검색은 글을 단어로 나누어 미리 준비한다. "수학"은 2건, "학"은 0건 | D-3 | 재실행(SQLite FTS5 기본 토크나이저) + [SQLite FTS5](https://www.sqlite.org/fts5.html) · [PostgreSQL 전문 검색](https://www.postgresql.org/docs/current/textsearch-intro.html) | 실행 확인 |
| 한 인덱스가 다른 인덱스의 앞부분과 같으면 짧은 쪽을 두지 않는 것이 좋다 | D-5 | [SQLite Query Planning](https://www.sqlite.org/queryplanner.html) | 본문 확인. **지우라는 결론은 쓰지 않는다** |
| Q15 뒤에는 수강 한 건을 넣을 때 표 1곳과 인덱스 2곳에 쓴다 | D-5 | 재실행(내부 실행 단계) | 실행 확인 |

"재실행"은 원본 SQL(`Codyssey_B6-1` `d4c0781`)을 새 메모리 DB(SQLite 3.43.2)에서 실행한 것이다. 원본 DB 파일과 결과물은 바꾸지 않았다.

## 6. 진입과 복귀 (M3-2 설계안)

### 6-1. 주소

| 대상 | 주소 | 비고 |
| --- | --- | --- |
| 본편 | `/missions/main-M11/story?scene=NN&screen=N` | **그대로.** 17개 모두 바뀌지 않는다 |
| 사이드 | `/missions/main-M11/story?side=a&screen=1` | `side`는 `a`·`b`·`c`·`d`, `screen`은 1부터. 새 경로를 만들지 않아 `App.tsx`를 고치지 않는다 |
| 잘못된 사이드 주소 | 없는 화면 번호 → 그 편의 첫 화면, 없는 편 → 본편 S01-1, `scene`과 `side`를 함께 쓴 주소 → `scene`이 가리키는 본편 화면 | 지금과 같은 복구 안내를 보인다 |

- **해석 순서:** `B61Story`가 주소에 `side`가 있는지 먼저 본다. `side`가 있고 `scene`이 없으면 새 함수 `readSideState`로 읽고, 이때 본편의 정규 주소 복구를 실행하지 않는다. 그 밖의 주소(`scene`과 `side`를 함께 쓴 주소 포함)는 지금의 `readStoryState`가 읽는다.
- **길이와 중복:** 본편과 사이드를 고르는 일과 값을 읽는 일은 모두 `readStoryState`처럼 **앞에서 1,025자까지만** 본다. 같은 이름이 여러 번 나오면 첫 값을 쓴다. 두 단계의 기준이 다르면 긴 주소에서 서로 다른 화면을 고를 수 있다.
- `readStoryState`, 본편 `screens` 배열, 개념지도의 화면 번호는 고치지 않는다. 개념지도와 학습 가이드의 복귀 검증기도 `readStoryState`를 쓰므로 지금처럼 본편 주소만 받는다.
- **복구 규칙:** 본편과 같다. 같은 이름이 두 번 나오거나, 모르는 이름이 있거나, 1,024자를 넘으면 안내를 보이고 바른 주소로 바꾼다. `side` 값이 맞으면 그 편에 남고, 없는 편이면 `screen` 값과 관계없이 본편 S01-1로 간다. `scene`과 `side`를 함께 쓴 주소는 `readStoryState`가 지금처럼 `side`를 모르는 이름으로 보고 `scene`·`screen`이 가리키는 본편 화면으로 바꾼다(예: `scene=02&side=a&screen=2` → S02-2, 실행해 확인).
- 사이드에서 위쪽 메뉴의 개념지도·학습 가이드로 가면 **떠난 본편 화면**(예: S02-2)을 들고 간다. 돌아오면 그 본편 화면이 열린다. 개념지도의 노드·관계·연결 번호와 학습 가이드는 고치지 않는다.

### 6-2. 이동

| 편 | 들어가는 곳 | 돌아가기 단추 (모든 화면) | 마지막 화면의 다음 |
| --- | --- | --- | --- |
| A · B | S02-2 | 본편 S02-2로 돌아가기 | 본편 S02-3 이어 보기 |
| C | S02-4 | 본편 S02-4로 돌아가기 | 본편 S03-1 이어 보기 |
| D | S03-7 | 본편 S03-7로 돌아가기 | 본편 S04-1 이어 보기 |

- 돌아갈 곳은 어디에서 들어왔는지가 아니라 **지금 보고 있는 편**이 정한다. 주소를 직접 열거나 새로 고쳐도 같다. 선택 상자로 편을 바꾸면 그 편의 **첫 화면**이 열리고, 복귀 위치도 새 편의 것이 된다(A-2에서 D를 고르면 D-1, 복귀는 S03-7 · S04-1).
- **방향키:** 편 안에서만 이전·다음으로 움직인다. 첫 화면의 왼쪽과 마지막 화면의 오른쪽에서는 멈춘다. 발표 중에 모르고 본편으로 나가지 않게 하고, 본편으로는 단추를 눌러 간다. 선택 상자나 "설명 더 보기" 제목에 초점이 있으면 이전·다음 단축키로 쓰지 않는다. 선택 상자에서 방향키로 편을 바꾸면 그 편의 첫 화면이 열린다. 좁은 화면에서 그림이 넘쳐 그림 칸에 초점이 있으면 좌우 화살표는 그림을 가로로 옮긴다. 모두 본편과 같다.
- **브라우저 뒤로 가기:** 실제로 직전에 본 화면으로 간다. 화면이나 편을 옮길 때마다 기록을 남기고, 주소 복구는 남기지 않는다. 본편의 링크로 들어온 첫 화면에서는 그 본편 화면이, A-2에서 D-1로 옮긴 뒤에는 A-2가 열린다. 떠난 본편 화면으로 확실히 가는 길은 돌아가기 단추다.
- 화면을 옮기면 본편처럼 제목으로 초점을 옮기고 맨 위에서 시작한다.
- 첫 화면의 "이전"은 본편 첫 화면처럼 꺼 둔다. 본편의 이전·다음과 화살표 키는 사이드로 들어가지 않는다.
- 조작 줄의 선택 상자는 사이드 네 편을 보인다. 본편의 ERD 단추 자리에 돌아가기 단추를 둔다. 조작 줄의 높이는 본편과 같다.
- 화면 위치는 `A-1 · 1 / 3`으로 적는다. 본편의 `5 / 17`에는 세지 않는다.

### 6-3. 본편의 진입 위치 — Owner 결정 필요

> **결정(2026-12-23): 가 안.** Owner가 S02-2 · S02-4 · S03-7의 "설명 더 보기" 하단으로 정했다. 아래는 결정할 때의 비교다.

승인된 본편을 바꾸지 않으면서 들어갈 길을 두어야 한다.

| 안 | 위치 | 본편의 변화 | 판단 |
| --- | --- | --- | --- |
| **가 (추천)** | S02-2 · S02-4 · S03-7의 "설명 더 보기"를 펼친 맨 아래, 링크 한두 줄 | 접힌 화면은 승인본과 같다. 펼쳤을 때만 보인다 | 더 알고 싶은 사람이 여는 자리와 맞다 |
| 나 | 화면 맨 위 "학습자료" 메뉴 | 세 화면에서 메뉴를 열었을 때 항목이 는다 | 슬라이드는 그대로지만, 지금 보는 내용과 떨어져 있어 왜 들어가는지 알기 어렵다 |

모습: [S02-2의 A·B](visual-design/v0.3/preview/entry-ab-open.png)(실제 웹 화면에 링크만 얹은 캡처) · [S03-7의 D](visual-design/v0.3/preview/entry-d-open.png). **가 안의 약점:** 접힘을 열어야 보인다. S02-2는 1280×720에서 "설명 더 보기" 자체가 첫 화면 아래에 있어 발표자가 말로 안내해야 한다. 링크 문구는 `사이드 D · 데이터 검색과 성능 (5화면) →`이다.

## 7. 공개 전에 남은 확인

1. MSSQL은 공식 문서로만 확인했다. 화면에 "문서 확인"으로 표시했다.
2. B5-1의 진행 상태(A-3 출처 문장).
3. 실제 강의실 투사 화면에서의 가독성.
