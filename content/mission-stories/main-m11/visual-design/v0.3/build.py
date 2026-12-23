#!/usr/bin/env python3
"""B6-1 v0.3 시안 생성기 — 화면 원고(screen-copy-v0.3-r2.md)의 문장을 읽어 HTML 시안을 만든다. 구현 코드가 아니다.
사용: python3 build.py   (이 폴더에 *.html을 다시 쓴다)"""
import re, html
from pathlib import Path
HERE = Path(__file__).resolve().parent
COPY = (HERE.parents[1] / 'screen-copy-v0.3-r2.md').read_text(encoding='utf-8')
E = html.escape

def copy_of(sid):
    m = re.search(r'(?ms)^### ' + re.escape(sid) + r' · .*?(?=^#{1,3} |\Z)', COPY)
    body = m.group(0); out = {}
    for key in ('질문', '제목', '한 문장', '주의', '출처', '다음'):
        out[key] = re.search(r'(?m)^- \*\*' + key + r':\*\* (.+)$', body).group(1).strip()
    more = re.search(r'(?m)^- \*\*설명 더 보기:\*\*\n((?:  - .+\n?)+)', body)
    moved = re.search(r'(?m)^- \*\*화면에서 옮긴 문장:\*\*\n((?:  - .+\n?)+)', body)
    out['moved'] = re.findall(r'(?m)^  - (.+)$', moved.group(1)) if moved else []
    out['more'] = re.findall(r'(?m)^  - (.+)$', more.group(1))
    tb = re.search(r'(?m)^\*\*(.+)\*\* \(설명 더 보기 안의 표\)\n\n((?:\|.+\|\n)+)', body)
    out['caption'] = tb.group(1) if tb else ''
    out['table'] = [[c.strip() for c in l.strip('|').split('|')] for l in tb.group(2).splitlines() if '---' not in l] if tb else []
    return out

# ── SVG 도우미 ──────────────────────────────────────────────
def T(x, y, t, c='s', a='start'): return f'<text x="{x}" y="{y}" class="{c}" text-anchor="{a}">{E(str(t))}</text>'
def C(x, y, t, c='s'): return T(x, y, t, c, 'middle')
def R(x, y, w, h, c='fp l', r=10): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" class="{c}"/>'
def P(d, c='f0 L', arrow=None): return f'<path d="{d}" class="{c}"' + (f' marker-end="url(#{arrow})"' if arrow else '') + '/>'
def badge(x, y, n): return f'<circle cx="{x}" cy="{y}" r="16" class="fI"/>' + C(x, y + 6.5, n, 'e b inv')
def tag(x, y, t, kind): return R(x, y, 42, 27, f'f{kind} l{kind}', 5) + C(x + 21, y + 20, t, f'e b {kind}')
DEFS = '<defs>' + ''.join(f'<marker id="{i}" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="14" refX="13" refY="7" orient="auto"><path d="M0 0L14 7L0 14Z" class="{c}"/></marker>' for i, c in (('am', 'mu'), ('aa', 'ac'), ('ar', 're'))) + '</defs>'
def svg(h, label, *parts): return f'<svg viewBox="0 0 1280 {h}" role="img" aria-label="{E(label)}">{DEFS}{"".join(parts)}</svg>'

# ── S02-4 참조 무결성 ───────────────────────────────────────
def s02_4():
    o = [R(0, 0, 1280, 46, 'fc l'), badge(28, 23, 1), T(54, 31, '선언', 'k'), T(112, 30, '수강 표의 학생 번호(FK)는 학생 표의 행을 가리킨다'), T(1260, 30, '두 연결에 공통 · B6-1의 FK는 모두 필수 값', 's mu', 'end')]
    o += [R(0, 114, 250, 196), T(20, 148, '같은 입력 1건', 'k'), R(20, 164, 210, 46, 'fa la', 8), T(34, 194, '학생 번호'), T(216, 195, '999', 'c b ac', 'end'),
          T(34, 240, '수업 번호'), T(216, 241, '1', 'c', 'end'), P('M20 256H230', 'f0 l'), T(20, 288, '학생은 1~15번만 있다', 's mu')]
    for y, on in ((60, True), (218, False)):
        cy = y + 73; arrow, line = ('am', 'f0 L') if on else ('ar', 'f0 lr')
        o += [P(f'M250 212C290 212 282 {cy} 322 {cy}', 'f0 L', 'am'), R(328, y, 952, 146, 'fp l', 12),
              T(350, y + 34, 'SQLite 연결 A' if on else 'SQLite 연결 B', 'k'), badge(366, y + 67, 2), T(392, y + 74, '이 연결의 FK 검사'), T(350, y + 122, '켜짐 (ON)' if on else '꺼짐 (OFF)', 'r')]
        if on: o += [P(f'M560 {cy}H622', 'f0 L', 'am'), R(630, y + 14, 12, 118, 'fA', 4), badge(690, y + 29, 3), T(716, y + 36, '차단'), T(674, y + 84, '✕ 거절', 'r ac'), T(674, y + 118, '외래키 오류', 's mu')]
        else: o += [R(630, y + 14, 12, 34, 'fc l', 4), R(630, y + 98, 12, 34, 'fc l', 4), P(f'M560 {cy}H664', 'f0 lr', 'ar'), badge(690, y + 29, 3), T(716, y + 36, '차단 없음'), T(674, y + 84, '저장됨', 'r re'), T(674, y + 118, '오류가 나지 않는다', 's mu')]
        x = 936; o += [P(f'M838 {cy}H926', line, arrow), T(x, y + 34, '수강 표', 'k'), T(1260, y + 34, '26행 그대로' if on else '27행', 'k' + ('' if on else ' re'), 'end')]
        rows = [(26, 14, 11)] + ([] if on else [(27, 999, 1)])
        for i, (a, b, c) in enumerate(rows):
            yy = y + 48 + i * 42; bad = b == 999
            o += [R(x, yy, 324, 38, 'fr lr' if bad else 'fc l', 5), T(x + 12, yy + 26, f'{a}번'), T(x + 74, yy + 26, f'학생 {b}', 's' + (' b re' if bad else '')), T(x + 176, yy + 26, f'수업 {c}')]
            if bad: o.append(T(x + 312, yy + 26, '⚠ 없음', 's b re', 'end'))
        if on: o.append(T(x, y + 116, '✓ 모두 실제로 있는 학생이다', 's'))
    return svg(366, '같은 규칙을 선언한 두 SQLite 연결에 학생 999번의 수강 기록을 넣는다. 검사를 켠 연결은 거절해 수강 표가 26행 그대로이고, 끈 연결은 저장해 27행이 되며 없는 학생을 가리키는 기록이 남는다.', *o)

# ── S03-4 GROUP BY ─────────────────────────────────────────
G = [('이서연', (95, 81, 98), 91.3), ('오서현', (92, 85, 94), 90.3), ('홍지민', (89,), 89.0), ('장예린', (97, 80), 88.5), ('김민준', (88, 72, 91), 83.7), ('정도윤', (76, 83, 82), 80.3), ('임건우', (93, 66), 79.5), ('송다은', (71, 84), 77.5), ('배현우', (77,), 77.0), ('최유나', (58, 90), 74.0), ('한지우', (69, 74), 71.5), ('김서윤', (55, 87), 71.0), ('윤하준', (61, 78), 69.5), ('박지호', (64, 70), 67.0)]
def s03_4():
    o = []
    for x, n, a, b in ((0, 1, 'JOIN 결과 30행', '한 칸 = 시험 한 건'), (520, 2, '학생별 14개 그룹', '한 행 = 학생 한 명'), (940, 3, '평균 80 이상 6행', 'HAVING으로 거른 결과')): o += [badge(x + 16, 20, n), T(x + 42, 28, a, 'k'), T(x + 42, 56, b, 's mu')]
    show = [g for g in G if g[0] in ('이서연', '김민준', '임건우')]; rest = [g for g in G if g not in show]
    nr = sum(len(g[1]) for g in rest); nk = sum(g[2] >= 80 for g in rest); assert (nr, len(rest), nk) == (22, 11, 4)
    for i, (n, pts, avg) in enumerate(show):
        y = 76 + i * 68; cy = y + 28; hi = n == '김민준'; keep = avg >= 80; cls = 'fa la' if hi else 'fp l'; w = ' b' if hi else ''
        o.append(T(0, y + 36, n, 'k' if hi else 's'))
        for j, q in enumerate(pts): o += [R(92 + j * 100, y, 90, 56, cls, 8), C(137 + j * 100, y + 38, q, 'r' if hi else 'c')]
        o += [P(f'M{92 + len(pts) * 100} {cy}H510', 'f0 ' + ('la' if hi else 'L'), 'aa' if hi else 'am'), R(520, y, 300, 56, cls, 8), T(540, y + 36, n, 's' + w), T(800, y + 38, f'{avg:.1f}', 'r', 'end')]
        if keep: o += [P(f'M820 {cy}H930', 'f0 ' + ('la' if hi else 'L'), 'aa' if hi else 'am'), R(940, y, 340, 56, cls, 8), T(960, y + 36, n, 's' + w), T(1260, y + 38, f'{avg:.1f}', 'r', 'end')]
        else: o += [P(f'M820 {cy}H900', 'f0 L d'), T(940, y + 37, '✕ 빠진다', 'r mu'), T(1080, y + 24, '93점이 있어도', 's'), T(1080, y + 49, '평균은 80 미만이다', 's')]
    y = 284
    o += [P(f'M0 {y}H1280', 'f0 l'), T(0, y + 42, '그 밖의 11명', 's mu'), T(137, y + 42, '22행', 'k'), P(f'M210 {y+35}H510', 'f0 l', 'am'), T(540, y + 42, '11개 그룹', 'k'), P(f'M820 {y+35}H930', 'f0 l', 'am'), T(960, y + 42, '4행', 'k')]
    return svg(342, '시험 30행을 학생별로 묶어 14개 그룹의 평균을 구하고, 평균 80 이상인 6개 그룹만 남긴다. 김민준의 88, 72, 91은 83.7 한 행이 되어 남고, 임건우의 93, 66은 79.5가 되어 빠진다. 그 밖의 11명은 22행이 11개 그룹이 되고 4행이 남는다.', *o)

# ── S03-5 서브쿼리 ─────────────────────────────────────────
S = sorted((p for _, ps, _ in G for p in ps), reverse=True); assert len(S) == 30 and sum(S) == 2400
def s03_5():
    o = [R(0, 0, 400, 88), T(20, 32, '안쪽 질문', 'k'), T(130, 31, '시험 30건의 평균은?', 's mu'), T(20, 72, '80.0점', 'r ac'),
         P('M400 44H606', 'f0 la', 'aa'), C(500, 30, '결과를 넘긴다', 's b ac'), C(500, 72, '비교할 기준', 's mu'),
         R(616, 0, 664, 88), T(636, 32, '바깥 질문', 'k'), T(746, 31, '80.0점보다 높은 시험을 점수 순서로 10건', 's mu'), T(636, 72, '조건에 맞음 16건 → 반환 10행', 'r')]
    y = 146; xs = []
    for i, q in enumerate(S):
        x = 6 + i * 41 + (14 if i >= 10 else 0) + (24 if i >= 16 else 0); xs.append(x)
        o += [R(x, y, 37, 44, 'fa la' if i < 10 else 'fp la' if i < 16 else 'fp l', 6), C(x + 18.5, y + 30, q, 'c' + (' b' if i < 10 else '' if i < 16 else ' mu'))]
        if q in (91, 88, 72, 80): o += [f'<path d="M{x+18.5} {y+48}l-6 9h12z" class="fI"/>', C(x + 18.5, y + 74, '80은 제외' if q == 80 else '김민준', 'e b')]
    r = lambda i: xs[i] + 37
    o += [P(f'M{xs[0]} 138V130H{r(15)}V138', 'f0 la'), C((xs[0] + r(15)) / 2, 120, '평균보다 높다 16건', 'k ac'), P(f'M{xs[16]} 138V130H{r(29)}V138', 'f0 L'), C((xs[16] + r(29)) / 2, 120, '조건에 맞지 않는다 14건', 'k mu')]
    yb = 230
    o += [P(f'M{xs[0]} {yb}V{yb+8}H{r(9)}V{yb}', 'f0 la'), C((xs[0] + r(9)) / 2, yb + 32, '돌려받은 결과 10행', 'k'), P(f'M{xs[10]} {yb}V{yb+8}H{r(15)}V{yb}', 'f0 L'), C((xs[10] + r(15)) / 2, yb + 31, '맞지만 받지 않은 6건', 's')]
    j = 280; mid = j + 43
    o += [R(0, j, 1280, 86, 'fc l', 12), T(20, j + 37, 'JOIN이 이름을 붙인다', 'k'), T(20, j + 65, '예: 결과의 열 번째 행', 's mu')]
    def box(x, yy, w, t): return R(x, yy, w, 34, 'fp l', 6) + T(x + 12, yy + 24, t, 's')
    o += [box(300, mid - 17, 96, '점수 88'), P(f'M396 {mid}H440'), box(440, mid - 17, 110, '수강 1번'), P(f'M550 {mid}C578 {mid} 568 {mid-19} 596 {mid-19}'), P(f'M550 {mid}C578 {mid} 568 {mid+19} 596 {mid+19}'),
          box(596, mid - 36, 220, '학생 김민준'), box(596, mid + 2, 220, '수업 중등 수학 기초'), P(f'M824 {mid}H884', 'f0 la', 'aa'),
          R(894, mid - 26, 366, 52, 'fa la', 8), T(912, mid + 7, '김민준', 's b'), T(996, mid + 7, '중등 수학 기초', 's b'), T(1244, mid + 8, '88', 'c b', 'end')]
    return svg(366, '안쪽 질문이 구한 시험 30건의 평균 80.0을 바깥 질문이 기준으로 쓴다. 평균보다 높은 시험은 16건이고 그중 점수가 높은 10건을 돌려받는다. JOIN은 점수에 학생 이름과 수업 이름을 붙인다.', *o)

# ── S03-6 기본키와 인덱스 ──────────────────────────────────
def s03_6():
    rows = [(1, 1, 1), (2, 1, 2), (3, 2, 1), (4, 2, 3), (5, 3, 2), (6, 3, 3)]; idx = sorted((c, i) for i, _, c in rows)
    y0, h = 104, 35; ix, tx = 482, 880; Y = lambda k: y0 + k * h
    o = [R(0, 58, 270, 74), T(20, 86, '질문', 's mu'), T(20, 114, '수업 3번의 수강 기록은?', 's b'), P('M135 132V162', 'f0 L', 'am'),
         R(0, 170, 270, 112, 'fc L', 12), T(20, 206, 'DBMS', 'k'), T(20, 238, '찾을 길을 고른다', 's b'), T(20, 266, '질문은 바꾸지 않는다', 's mu'),
         P('M270 192C330 192 300 28 372 28H1230V44', 'f0 L d', 'am'), T(400, 19, '길 1 · 표의 모든 행을 차례로 읽는다', 's b'),
         P('M270 252H470', 'f0 la', 'aa'), T(288, 238, '길 2 · 인덱스로', 's b ac'), T(288, 278, '위치를 찾는다', 's b ac')]
    o += [T(ix, 66, '인덱스', 'k ac'), T(ix + 80, 65, '행을 찾는 구조', 's mu'), T(ix + 16, 94, '수업 번호', 'e mu'), T(ix + 236, 94, '행 위치', 'e mu', 'end'),
          T(tx, 66, '수강 표', 'k'), T(tx + 86, 65, '앞 6행', 's mu'), tag(tx + 12, 73, 'PK', 'pk'), T(tx + 62, 94, '번호', 'e mu'), T(tx + 160, 94, '학생', 'e mu'), T(tx + 280, 94, '수업', 'e mu')]
    for k, (c, i) in enumerate(idx):
        a, b, hit = Y(k) + 16, Y(i - 1) + 16, c == 3
        o += [P(f'M{ix+252} {a}C{ix+320} {a} {tx-70} {b} {tx-(12 if hit else 4)} {b}', 'f0 la' if hit else 'f0 l', 'aa' if hit else None)]
    for k, (c, i) in enumerate(idx):
        hit = c == 3; o += [R(ix, Y(k), 252, 32, 'fa la' if hit else 'fp l', 5), T(ix + 34, Y(k) + 24, c, 'c' + (' b' if hit else '')), T(ix + 220, Y(k) + 24, i, 'c', 'end')]
    for k, (i, st, c) in enumerate(rows):
        hit = c == 3; o += [R(tx, Y(k), 400, 32, 'fa la' if hit else 'fp l', 5), R(tx + 8, Y(k) + 3, 78, 26, 'fpk lpk', 5), C(tx + 47, Y(k) + 24, i, 'c pk b'), T(tx + 170, Y(k) + 24, st, 'c'), T(tx + 292, Y(k) + 24, c, 'c' + (' b' if hit else ''))]
    b = Y(6) + 22
    o += [T(ix, b, '값의 순서로 정렬하고 행 위치를 적는다', 's'), T(ix, b + 24, '설명용 · B6-1에는 없는 인덱스', 's b re'), T(tx, b, '기본키는 행을 구별하는 규칙', 's b'), T(tx, b + 24, '같은 번호를 두 번 쓸 수 없다', 's')]
    return svg(b + 29, '수업 3번의 수강 기록을 찾는 길은 두 가지다. 길 1은 수강 표의 모든 행을 차례로 읽고, 길 2는 수업 번호로 정렬한 설명용 인덱스에서 4번과 6번 행의 위치를 찾아간다. 어느 길을 쓸지는 DBMS가 고른다. 기본키는 표의 번호 열로, 행을 구별하는 규칙이다.', *o)

# ── S03-7 Q15 전후 ─────────────────────────────────────────
def s03_7():
    o = [T(150, 22, '수강 표에 있는 인덱스', 'k'), T(680, 22, 'DBMS가 고른 인덱스', 'k'), T(1090, 22, '찾은 행 2개', 'k')]
    for y, after in ((36, False), (190, True)):
        o += [R(0, y, 1280, 144, 'fp l', 12), T(20, y + 68, '만든 뒤' if after else '만들기 전', 'k'), T(20, y + 96, 'Q15 실행 후' if after else 'Q15 실행 전', 'e mu')]
        o += [R(150, y + 9, 450, 60, 'fc l' if after else 'fa la', 8), T(168, y + 34, '자동 인덱스', 'k' + ('' if after else ' ac')), T(584, y + 34, '학생 번호 · 수업 번호', 's b', 'end'), T(168, y + 59, '중복 신청을 막는 규칙 때문에 SQLite가 만들었다', 's mu')]
        if after: o += [R(150, y + 75, 450, 60, 'fa la', 8), T(168, y + 100, '새 인덱스', 'k ac'), T(584, y + 100, '학생 번호', 's b', 'end'), T(168, y + 125, 'Q15에서 직접 만들었다', 's mu')]
        else: o += [R(150, y + 75, 450, 60, 'f0 l d', 8), C(375, y + 112, '아직 없다', 's mu')]
        sy = y + (105 if after else 39)
        o += [P(f'M600 {sy}C638 {sy} 630 {y+72} 668 {y+72}', 'f0 la', 'aa'), T(680, y + 34, '인덱스로 찾는다', 'k'), T(680, y + 66, 'SEARCH … USING INDEX', 'm mu'),
              T(680, y + 95, 'idx_enrollment_student_id' if after else 'sqlite_autoindex_enrollment_1', 'n ac'), T(680, y + 123, '(student_id=?)', 'm mu'), P(f'M880 {y+28}H1078', 'f0 L', 'am')]
        for i, (a, b) in enumerate(((9, 4), (10, 11))): o += [R(1090, y + 12 + i * 44, 170, 38, 'fc l', 6), T(1102, y + 38 + i * 44, f'수강 {a}번', 's b'), T(1248, y + 38 + i * 44, f'수업 {b}', 's', 'end')]
        o += [T(1090, y + 126, '✓ 앞과 같은 행' if after else '정도윤의 수강', 's' + (' b' if after else ' mu'))]
    o += [T(150, 360, '둘 다 학생 번호로 시작한다. 학생으로 찾는 역할이 겹친다', 's b')]
    return svg(365, '정도윤의 수강을 찾을 때 인덱스를 만들기 전에는 자동 인덱스를, 만든 뒤에는 새 인덱스를 골랐다. 두 경우 모두 인덱스로 찾았고 찾은 두 행은 같다. 두 인덱스는 역할이 겹친 채 함께 남아 있다.', *o)

# ── S04-1 읽는 요청과 바꾸는 요청 ──────────────────────────
def s04_1():
    o = [T(20, 22, 'SQL로 요청한다', 'k'), T(530, 22, 'DBMS가 실행한다', 'k'), T(880, 22, '저장된 데이터', 'k')]
    def chip(x, y, w, a, b, c='fc l'): return R(x, y, w, 34, c, 8) + T(x + 12, y + 24, a, 's b') + T(x + w - 12, y + 24, b, 'e mu', 'end')
    o += [R(0, 34, 1280, 88, 'fp l', 12), T(20, 74, '읽는 요청', 'k'), T(20, 102, '14개', 's mu'), chip(134, 41, 160, '조회', 'Q01~Q04'), chip(302, 41, 160, '연결', 'Q05~Q09'), chip(134, 81, 160, '집계', 'Q10~Q13'), chip(302, 81, 160, '서브쿼리', 'Q14'),
          P('M466 78H518', 'f0 L', 'am'), T(530, 85, '행을 찾아 결과 표를 만든다', 's b'), P('M780 78H868', 'f0 L d', 'am'), T(880, 88, '그대로다', 'r')]
    o += [R(0, 130, 1280, 50, 'fp l', 12), T(20, 162, '찾는 길을 더하는 요청', 'k'), chip(302, 138, 160, '인덱스', 'Q15'), P('M466 155H518', 'f0 L', 'am'), T(530, 162, '인덱스를 만들고 관리한다', 's b'), P('M780 155H868', 'f0 L d', 'am'), T(880, 162, '값은 그대로다', 's b')]
    y = 188
    o += [R(0, y, 1280, 178, 'fp la', 12), T(20, y + 82, '바꾸는 요청', 'k ac'), T(20, y + 110, '2개', 's mu'), chip(302, y + 24, 160, '수정', 'Q16', 'fa la'), chip(302, y + 82, 160, '삭제', 'Q17', 'fa la'),
          P(f'M464 {y+41}H518', 'f0 la', 'aa'), P(f'M464 {y+99}H518', 'f0 la', 'aa'),
          R(530, y + 14, 270, 150, 'fc l', 10), badge(558, y + 44, 1), T(584, y + 51, '대상 행을 찾는다', 's b'), P(f'M558 {y+63}V{y+88}', 'f0 L', 'am'), badge(558, y + 107, 2), T(584, y + 114, '규칙을 검사한다', 's b'), T(584, y + 141, '값의 범위 · 빈 값 · 연결', 'e mu')]
    for k, (a, sub, r, c) in enumerate((('7번 시험 점수 수정', '한 행만 바뀐다', '58 → 62', 'r'), ('문태양 삭제', '수강 기록이 없어 통과', '15 → 14명', 'r'), ('김민준 삭제 · 별도 실험', '수강 기록이 가리키고 있다', '✕ 거절', 'r ac'))):
        yy = y + 8 + k * 56; ok = k < 2
        o += [P(f'M800 {yy+27}H868', 'f0 la' if ok else 'f0 la d', 'aa'), T(880, yy + 24, a, 's b'), T(880, yy + 47, sub, 'e mu'), T(1260, yy + 37, r, c, 'end')]
        if k: o.append(P(f'M880 {yy}H1260', 'f0 l'))
    return svg(366, 'B6-1의 요청 17개를 나누면 읽는 요청 14개는 저장된 데이터를 그대로 두고, 인덱스 요청 1개는 찾는 길을 더하며, 바꾸는 요청 2개는 규칙 검사를 거쳐 데이터를 바꾼다. 김민준 삭제는 거절된다.', *o)

# ── 사이드 A-1 네 가지 모양 ────────────────────────────────
def a_1():
    o = []; W = 308; K = [('관계형', '표의 행', '번호를 따라 표를 잇는다'), ('문서형', '문서 한 장', '문서 안에서 함께 읽는다'), ('키값형', '키와 값', '키를 알면 값을 꺼낸다'), ('그래프형', '점과 선', '선을 따라간다')]
    for i, (a, b, c) in enumerate(K):
        x = i * 324; o += [R(x, 0, W, 470, 'fp ' + ('la' if i == 0 else 'l'), 14), T(x + 20, 40, a, 'k' + (' ac' if i == 0 else '')), P(f'M{x+20} 366H{x+W-20}', 'f0 l'), T(x + 20, 400, '담는 단위', 'e mu'), T(x + 110, 400, b, 's b'), T(x + 20, 440, c, 's b')]
    o += [T(288, 39, 'B6-1', 's mu', 'end')]
    def row(x, y, w, cells, c='fc l'): return R(x, y, w, 34, c, 5) + ''.join(T(x + dx, y + 24, t, 's') for dx, t in cells)
    o += [T(20, 80, '학생', 'e mu'), row(20, 88, 268, [(12, '1'), (52, '김민준')]), T(20, 152, '수강', 'e mu'), row(20, 160, 268, [(12, '학생 1'), (140, '수업 1')], 'fa la'), row(20, 198, 268, [(12, '학생 1'), (140, '수업 2')], 'fa la'), T(20, 262, '수업', 'e mu'), row(20, 270, 268, [(12, '1'), (52, '중등 수학 기초')]), row(20, 308, 268, [(12, '2'), (52, '중등 영어 독해')])]
    x = 324; o += [R(x + 20, 72, 268, 270, 'fc l', 8), T(x + 38, 104, '이름', 'e mu'), T(x + 38, 132, '김민준', 's b'), T(x + 38, 172, '듣는 수업 (목록)', 'e mu'), R(x + 38, 184, 232, 140, 'fp l', 6), T(x + 56, 222, '중등 수학 기초', 's'), P(f'M{x+56} 252H{x+252}', 'f0 l'), T(x + 56, 294, '중등 영어 독해', 's')]
    x = 648; o += [T(x + 20, 104, '키', 'e mu'), R(x + 20, 114, 268, 48, 'fc L', 24), C(x + 154, 145, '학생 1의 수업', 's b'), P(f'M{x+154} 162V204', 'f0 L', 'am'), T(x + 20, 226, '값', 'e mu'), R(x + 20, 236, 268, 88, 'fc l', 8), T(x + 38, 272, '중등 수학 기초', 's'), T(x + 38, 304, '중등 영어 독해', 's')]
    x = 972; o += [P(f'M{x+154} 146L{x+84} 238', 'f0 L', 'am'), P(f'M{x+154} 146L{x+224} 238', 'f0 L', 'am'), f'<ellipse cx="{x+154}" cy="118" rx="62" ry="32" class="fc L"/>', C(x + 154, 125, '김민준', 's b'), T(x + 60, 196, '듣는다', 'e', 'middle'), T(x + 250, 196, '듣는다', 'e', 'middle'),
        f'<ellipse cx="{x+80}" cy="280" rx="66" ry="38" class="fc L"/><ellipse cx="{x+228}" cy="280" rx="66" ry="38" class="fc L"/>', C(x + 80, 275, '중등', 's'), C(x + 80, 298, '수학 기초', 's'), C(x + 228, 275, '중등', 's'), C(x + 228, 298, '영어 독해', 's')]
    return svg(472, '김민준이 두 수업을 듣는다는 사실을 관계형은 세 표의 행으로, 문서형은 한 문서로, 키값형은 키와 값으로, 그래프형은 점과 선으로 담는다.', *o)

# ── 사이드 D-3 B-tree ──────────────────────────────────────
def d_3():
    o = [R(0, 34, 200, 96, 'fc L', 12), T(20, 70, '찾는 값', 's mu'), T(20, 106, '학생 11번', 'k'), P('M200 82H434', 'f0 la', 'aa'), badge(234, 50, 1), T(260, 57, '갈 곳을 고른다', 's b')]
    o += [T(446, 18, '위쪽 페이지 · 갈림길', 's mu')]
    for i, t in enumerate(('1~5', '6~10', '11~15')): o += [R(446 + i * 132, 32, 126, 100, 'fa la' if i == 2 else 'fp l', 8), C(509 + i * 132, 90, t, 'k' + (' ac' if i == 2 else ''))]
    y = 224
    for i in range(3):
        x = i * 437; mid = x + 203; top = 509 + i * 132; hit = i == 2
        o += [P(f'M{top} 132C{top} 190 {mid} 158 {mid} {y-10}', 'f0 ' + ('la' if hit else 'l'), 'aa' if hit else 'am')]
        for j in range(5):
            v = i * 5 + j + 1; me = v == 11
            o += [R(x + j * 82, y, 78, 60, 'fA' if me else 'fa la' if hit else 'fp l', 6), C(x + j * 82 + 39, y + 38, v, 'c b' + (' inv' if me else '' if hit else ' mu'))]
        if not hit: o += [C(mid, y + 90, '읽지 않는다', 's mu')]
    o += [badge(1108, y - 38, 2), T(1134, y - 31, '이것만 읽는다', 's b')]
    b = y + 124
    o += [P(f'M913 {y+60}V{b-10}', 'f0 la', 'aa'), badge(944, y + 90, 3), T(970, y + 97, '적힌 위치로 간다', 's b'), R(874, b, 406, 100, 'fc l', 10), T(894, b + 36, '수강 표 · 임건우의 수강 2행', 's mu'), T(894, b + 72, '21번 · 수업 10', 's b'), T(1090, b + 72, '22번 · 수업 11', 's b'),
          T(0, b + 36, '아래쪽 페이지 · 값이 순서대로 놓여 있고', 's'), T(0, b + 62, '값마다 표에서 그 행이 있는 위치가 적혀 있다', 's'), T(0, b + 94, '같은 번호가 여러 번 나오면 한 칸으로 줄여 그렸다', 's mu')]
    return svg(b + 104, '학생 11번을 찾을 때 위쪽 페이지에서 11부터 15까지의 갈림길을 고르고, 아래쪽 페이지 하나만 읽어 수강 표의 21번과 22번 행으로 간다. 나머지 두 페이지는 읽지 않는다.', *o)

# ── 사이드 D-4 복합 인덱스 ─────────────────────────────────
def d_4():
    ent = [(3, 2), (3, 3), (4, 1), (4, 10), (5, 4), (5, 11), (6, 4), (6, 5)]; o = []; y = 122; w = 142; gap = 10; x0 = 72
    X = lambda i: x0 + i * (w + gap)
    o += [T(X(0), y - 72, '질문 1 · 학생 5번의 수강은?', 'k ac'), T(X(0), y - 42, '첫 번째 열로 찾는다', 's mu'), P(f'M{X(4)} {y-12}V{y-26}H{X(5)+w}V{y-12}', 'f0 la'), C(X(4) + w + gap / 2, y - 72, '붙어 있다', 'r ac'), C(X(4) + w + gap / 2, y - 40, '이 자리만 읽는다', 's b')]
    o += [T(0, y + 34, '학생', 's mu'), T(0, y + 88, '수업', 's mu'), T(0, y - 14, '정렬 →', 'e mu')]
    for i, (a, b) in enumerate(ent):
        o += [R(X(i), y, w, 110, 'fp l', 8), R(X(i) + 8, y + 8, w - 16, 42, 'fa la' if a == 5 else 'fc l', 6), C(X(i) + w / 2, y + 37, a, 'c b' + (' ac' if a == 5 else '')), R(X(i) + 8, y + 58, w - 16, 42, 'fr lr' if b == 4 else 'fc l', 6), C(X(i) + w / 2, y + 87, b, 'c' + (' b re' if b == 4 else ''))]
    for i in (4, 6): o.append(P(f'M{X(i)+w/2} {y+110}V{y+146}', 'f0 lr'))
    o += [P(f'M{X(4)+w/2} {y+146}H{X(6)+w/2}', 'f0 lr d'), C(X(5) + w / 2, y + 184, '흩어져 있다', 'r re'), C(X(5) + w / 2, y + 214, '앞의 정렬로는 자리를 좁힐 수 없다', 's b'),
          T(X(0), y + 184, '질문 2 · 수업 4번의 수강은?', 'k re'), T(X(0), y + 214, '두 번째 열로 찾는다', 's mu')]
    yy = y + 246
    o += [P(f'M0 {yy}H1280', 'f0 l'), T(0, yy + 40, 'B6-1의 실행 계획', 's mu'), T(190, yy + 40, '질문 1', 's b ac'), T(260, yy + 40, 'SEARCH · 인덱스로 찾는다', 's b'), T(690, yy + 40, '질문 2', 's b re'), T(760, yy + 40, 'SCAN · 수강 표 전체를 읽는다', 's b')]
    return svg(yy + 56, '학생 번호, 수업 번호 순서로 정렬한 인덱스의 일부다. 학생 5번은 두 칸이 붙어 있어 그 자리만 읽지만, 수업 4번은 학생 5번과 6번 자리에 흩어져 있어 B6-1에서는 표 전체를 읽었다.', *o)

SCREENS = [('S02-4', 'Scene 02 · 왜 나누고 연결할까?', '7 / 17', s02_4), ('S03-4', 'Scene 03 · 나눈 데이터를 어떻게 사용할까?', '11 / 17', s03_4), ('S03-5', 'Scene 03 · 나눈 데이터를 어떻게 사용할까?', '12 / 17', s03_5), ('S03-6', 'Scene 03 · 나눈 데이터를 어떻게 사용할까?', '13 / 17', s03_6), ('S03-7', 'Scene 03 · 나눈 데이터를 어떻게 사용할까?', '14 / 17', s03_7), ('S04-1', 'Scene 04 · 그래서 데이터베이스를 배우는 이유', '15 / 17', s04_1),
           ('A-1', '사이드 A · 데이터베이스의 종류', '1 / 3', a_1), ('D-3', '사이드 D · 데이터 검색과 성능', '3 / 5', d_3), ('D-4', '사이드 D · 데이터 검색과 성능', '4 / 5', d_4)]

def page(sid, scene, pos, fig):
    raw = copy_of(sid); c = {k: E(v) for k, v in raw.items() if isinstance(v, str)}; side = not sid.startswith('S')
    more = ('<p class="moved">화면에서 옮긴 문장</p><ul>' + ''.join(f'<li>{E(m)}</li>' for m in raw['moved']) + '</ul><p class="moved">더 알아보기</p>' if raw['moved'] and not side else '') + '<ul>' + ''.join(f'<li>{E(m)}</li>' for m in raw['more']) + '</ul>'
    if raw['table'] and not side:
        head, *body = raw['table']; cell = lambda t, r: ''.join(f'<{t}>{E(x)}</{t}>' for x in r)
        more += f'<table><caption>{c["caption"]}</caption><thead><tr>{cell("th", head)}</tr></thead><tbody>' + ''.join(f'<tr>{cell("td", r)}</tr>' for r in body) + '</tbody></table>'
    return f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>B6-1 v0.3 r2 시안 · {sid}</title><link rel="stylesheet" href="mock.css"></head>
<body><div class="p" data-theme="dark">
<header class="gnb"><span>← 미션</span><b>B6-1 · {'사이드퀘스트' if side else '미션 스토리'}</b><span><button type="button" id="theme">강의 테마 전환</button></span></header>
<main class="lesson" data-screen="{sid}">
<header><p class="scene">{E(scene)} — {c['질문']}</p><h1>{c['제목']}</h1><p class="lead">{c['한 문장']}</p></header>
<nav class="controls" aria-label="강의 조작"><label>{'사이드' if side else 'Scene'} <span class="select">{E(scene)} ▾</span></label><span>{sid} · {pos}</span>{'' if side else '<button type="button">간략 ERD로 이동</button><button type="button">상세 ERD 보기</button>'}<button type="button">이전</button><button type="button">다음</button></nav>
<figure>{fig()}</figure>
<div class="notes"><p class="caution"><b>주의</b>{c['주의']}</p><p class="nextline"><b>다음</b>{c['다음']}</p>
<div class="foot"><p class="source">{c['출처']}</p><details><summary>설명 더 보기</summary>{more}</details></div></div>
</main></div>
<script>const p=document.querySelector('.p'),q=new URLSearchParams(location.search);if(q.get('theme')==='light')p.dataset.theme='light';if(q.get('more'))document.querySelector('details').open=true;document.getElementById('theme').onclick=()=>p.dataset.theme=p.dataset.theme==='dark'?'light':'dark'</script>
</body></html>
'''
if __name__ == '__main__':
    for s in SCREENS: (HERE / f'{s[0].lower()}.html').write_text(page(*s), encoding='utf-8')
    print(len(SCREENS), 'screens')
