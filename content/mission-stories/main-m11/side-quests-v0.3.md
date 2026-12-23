# B6-1 사이드퀘스트 설계 v0.3 (M2)

> **상태:** M2 산출물 — 설계와 화면 원고 초안. GPT 검토·Owner 승인 전이며 구현하지 않았다.
> **작성:** Claude Code · 2026-12-23 · 브랜치 `content/b61-post-review-revision`
> **화면 문장의 정본:** [화면 원고 r1 2부](screen-copy-v0.3-r1.md#2부-사이드퀘스트) · **그림 설계:** [시각 설계서 §3-3](visual-design-v0.3.md)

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

두 미션은 진행 중이다. 이번 대조는 [B5-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1) `417f06f` · [B5-2](https://github.com/hyun02063185-AX-beginner/Codyssey_B5-2) `399e6b8`의 README를 기준으로 했다. "만들었다"가 아니라 "만드는 미션이다"로 쓰고, 공개 전에 상태를 다시 확인한다.

## 4. DBMS별 비교 — 화면 B-3 · C-2의 표 내용

**확인 표시:** ● 실행해 확인 · ○ 공식 문서 본문 확인 · △ 공식 문서의 검색 인용만 확인(공개 전 본문 재확인)

### 4-1. 문자 자료형 (B-3)

| | SQLite | MySQL (InnoDB) | PostgreSQL | MSSQL |
| --- | --- | --- | --- | --- |
| VARCHAR(10)의 뜻 | 적을 수 있지만 길이를 막지 않는다 ● | 최대 10글자 △ | 최대 10글자. 넘으면 오류 ○ | 최대 10**바이트** ○ |
| CHAR(10)에 짧은 값을 넣으면 | 채우지 않는다 ○ | 빈칸을 채워 저장 △ | 빈칸을 채워 저장 ○ | 고정 크기로 저장 ○ |
| TEXT | 문자를 담는 기본 형식 ● | 인덱스에 앞부분 길이를 지정해야 한다 △ | 길이 제한 없이 널리 쓴다 ○ | 없어질 자료형. VARCHAR(MAX)·NVARCHAR(MAX)를 쓴다 ○ |
| 옮길 때 확인할 것 | 길이 규칙이 필요하면 CHECK나 STRICT 표 ○ | 문자 집합 | 세 자료형의 성능 차이는 없다 ○ | 여러 언어의 문자는 NVARCHAR를 검토 ○ |

### 4-2. 외래키 검사 (C-2)

| | SQLite | MySQL (InnoDB) | PostgreSQL | MSSQL |
| --- | --- | --- | --- | --- |
| 선언한 뒤의 시작 상태 | **빌드 설정에 따라 다르다.** 보통 꺼져 있다 ● ○ | 켜져 있다 △ | 켜져 있다 ○ | 켜져 있다 ○ |
| 끄는 단위 | 연결 ● | 연결 또는 서버 전체 △ | 제약 또는 관리자 권한의 트리거 설정 ○ | 제약 ○ |
| 다시 켤 때 기존 행을 확인하는가 | 하지 않는다. 점검 명령을 따로 쓴다 ● | 하지 않는다 △ | 끄는 방법에 따라 다르다. 화면에는 쓰지 않는다 | 기본은 하지 않는다. 확인하도록 지정할 수 있다 ○ |
| 참조하는 열의 인덱스 자동 생성 | 하지 않는다 ● | 필요하면 만든다 △ | 하지 않는다 ○ | 하지 않는다 ○ |

"실행해 확인"은 SQLite뿐이다. 나머지 DBMS는 이번 작업에서 설치하거나 실행하지 않았다.

## 5. 사실 근거

| 사실 | 화면 | 근거 | 상태 |
| --- | --- | --- | --- |
| SQLite의 FK 검사 기본값은 컴파일 옵션 `SQLITE_DEFAULT_FOREIGN_KEYS`로 정해지고, 연결마다 언제든 켜고 끌 수 있다 | S02-4 · C-2 | [SQLite 컴파일 옵션](https://www.sqlite.org/compile.html) | 본문 확인 |
| 트랜잭션이 진행 중이면 이 설정을 바꿔도 적용되지 않는다 | C-2 후보 | [SQLite PRAGMA](https://www.sqlite.org/pragma.html) | 본문 확인 |
| 검사를 켠 뒤에도 잘못된 행이 남고 점검에서 1건 발견된다 | C-3 | 재실행(27행, 위반 1건) | 실행 확인 |
| NOT NULL·UNIQUE·CHECK·FOREIGN KEY가 각각 거절한다 | C-1 | 재실행(오류 4종) | 실행 확인 |
| MySQL의 FK 검사는 기본으로 켜져 있고, 다시 켜도 기존 행을 검사하지 않는다 | C-2 | [MySQL 8.4 FOREIGN KEY](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html) | **검색 인용만** — 공개 전 재확인 |
| PostgreSQL의 제약은 ENFORCED가 기본이며 이때 시스템이 만족 여부를 검사한다 | C-2 | [PostgreSQL CREATE TABLE](https://www.postgresql.org/docs/current/sql-createtable.html) | 본문 확인. M1의 `확인 필요`를 해소 |
| MSSQL은 새 제약을 추가할 때 기존 데이터를 확인하고(WITH CHECK), 다시 켤 때는 확인하지 않는(WITH NOCHECK) 것이 기본이다 | C-2 · C-3 | [MSSQL ALTER TABLE](https://learn.microsoft.com/en-us/sql/t-sql/statements/alter-table-transact-sql) | 본문 확인 |
| MSSQL의 외래키는 끌 수 있고, 끈 뒤의 입력·수정은 검사하지 않는다 | C-2 | [외래키 비활성화](https://learn.microsoft.com/en-us/sql/relational-databases/tables/disable-foreign-key-constraints-with-insert-and-update-statements) | 본문 확인 |
| MSSQL은 기본키에 고유 인덱스를 자동으로 만들지만, 외래키에는 만들지 않는다 | C-2 | [기본키와 외래키 제약](https://learn.microsoft.com/en-us/sql/relational-databases/tables/primary-and-foreign-key-constraints) | 본문 확인 |
| MSSQL의 char(n)·varchar(n)에서 n은 바이트 수, nvarchar(n)은 바이트 쌍의 수다 | B-3 | [char·varchar](https://learn.microsoft.com/en-us/sql/t-sql/data-types/char-and-varchar-transact-sql) · [nchar·nvarchar](https://learn.microsoft.com/en-us/sql/t-sql/data-types/nchar-and-nvarchar-transact-sql) | 본문 확인 |
| MSSQL의 text는 앞으로 제거될 자료형이다 | B-3 | [ntext·text·image](https://learn.microsoft.com/en-us/sql/t-sql/data-types/ntext-text-and-image-transact-sql) | 본문 확인 |
| SQLite는 VARCHAR 길이를 강제하지 않는다. DATE로 선언해도 문자로 저장된다 | B-1 · B-3 | [SQLite Datatypes](https://www.sqlite.org/datatype3.html) + 재실행 | 실행 확인 |
| 줄표 없는 전화번호를 정수 열에 넣으면 앞자리 0이 사라진다 | B-1 | 재실행(시험 값) | 실행 확인 |
| PostgreSQL의 세 문자 자료형은 성능 차이가 없고 char(n)은 빈칸을 채운다 | B-2 · B-3 | [PostgreSQL 문자 자료형](https://www.postgresql.org/docs/current/datatype-character.html) | 본문 확인 |
| MySQL의 CHAR·VARCHAR·TEXT 동작 | B-3 | [CHAR·VARCHAR](https://dev.mysql.com/doc/refman/8.4/en/char.html) · [BLOB·TEXT](https://dev.mysql.com/doc/refman/8.4/en/blob.html) | **검색 인용만** — 공개 전 재확인 |
| MongoDB 문서는 이름-값 쌍이며 다른 문서와 배열을 담을 수 있다. 다른 모음과 잇는 `$lookup`이 있다 | A-1 · A-2 | [Documents](https://www.mongodb.com/docs/manual/core/document/) · [$lookup](https://www.mongodb.com/docs/manual/reference/operator/aggregation/lookup/) | 본문 확인 |
| Redis는 키에 문자열 등 여러 자료구조를 연결한다 | A-1 | [Redis 자료형](https://redis.io/docs/latest/develop/data-types/) | 본문 확인 |
| Neo4j는 노드와 관계로 데이터를 담는다 | A-1 | [Graph database concepts](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/) | 본문 확인 |
| 평균은 30행을 모두 읽고(SCAN), 안쪽 답이 바깥 행마다 달라지는 서브쿼리는 상관 서브쿼리로 처리된다 | D-1 | 재실행 + [SQLite EXPLAIN QUERY PLAN](https://www.sqlite.org/eqp.html) | 실행 확인 |
| 26건을 절반씩 좁히면 최대 5번 확인한다 | D-2 | 계산 + 실제 학생 번호 목록으로 확인 | 계산 확인 |
| B6-1의 수강 인덱스는 26건이 한 페이지에 들어 있다 | D-3 | 재실행(`dbstat`, 새 메모리 DB) | 실행 확인 |
| B-tree는 여러 층이며 맨 아래 페이지가 표의 행을 가리킨다 | D-3 | [PostgreSQL B-tree](https://www.postgresql.org/docs/current/btree.html) | 본문 확인. 세부 구조는 DBMS마다 다름 |
| 학생 5번은 SEARCH, 수업 4번은 SCAN | D-4 | 재실행 | 실행 확인 |
| 한 인덱스가 다른 인덱스의 앞부분과 같으면 짧은 쪽을 두지 않는 것이 좋다 | D-5 | [SQLite Query Planning](https://www.sqlite.org/queryplanner.html) | 본문 확인. **지우라는 결론은 쓰지 않는다** |
| Q15 뒤에는 수강 한 건을 넣을 때 표 1곳과 인덱스 2곳에 쓴다 | D-5 | 재실행(내부 실행 단계) | 실행 확인 |

"재실행"은 원본 SQL(`Codyssey_B6-1` `d4c0781`)을 새 메모리 DB(SQLite 3.43.2)에서 실행한 것이다. 원본 DB 파일과 결과물은 바꾸지 않았다.

## 6. 공개 전에 남은 확인

1. MySQL 문서 본문 재확인(△ 표시 전부). 자동 접근이 거절되어 이번에는 읽지 못했다. 확인하지 못하면 MySQL 열을 빼는 것이 안전하다.
2. B5-1·B5-2의 진행 상태.
3. 사이드퀘스트의 주소와 복귀 방식([시각 설계서 §5](visual-design-v0.3.md)).
