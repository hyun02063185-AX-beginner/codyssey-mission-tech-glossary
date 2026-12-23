#!/usr/bin/env python3
"""B6-1 v0.3 시안 생성기 — 화면 원고(screen-copy-v0.3-r1.md)의 문장을 읽어 HTML 시안을 만든다. 구현 코드가 아니다.
사용: python3 build.py   (이 폴더에 *.html을 다시 쓴다)"""
import re, html
from pathlib import Path
HERE = Path(__file__).resolve().parent
COPY = (HERE.parents[1] / 'screen-copy-v0.3-r1.md').read_text(encoding='utf-8')
E = html.escape

def copy_of(sid):
    m = re.search(r'(?ms)^### ' + re.escape(sid) + r' · .*?(?=^#{1,3} |\Z)', COPY)
    body = m.group(0); out = {}
    for key in ('질문', '제목', '한 문장', '주의', '출처', '다음'):
        out[key] = re.search(r'(?m)^- \*\*' + key + r':\*\* (.+)$', body).group(1).strip()
    more = re.search(r'(?ms)^- \*\*설명 더 보기:\*\*\n((?:  - .+\n?)+)', body)
    out['more'] = re.findall(r'(?m)^  - (.+)$', more.group(1))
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
    o = [R(0, 0, 1280, 64, 'fc l'), badge(34, 32, 1), T(64, 40, '선언', 'k'), T(128, 39, '수강 표의 학생 번호(FK)는 학생 표의 행을 가리킨다'), T(1256, 39, '두 연결에 똑같이 적힌 규칙', 's mu', 'end')]
    o += [R(0, 226, 270, 230), T(24, 264, '같은 입력 1건', 'k'), T(24, 294, '새 수강 기록', 's mu'),
          R(24, 314, 222, 52, 'fa la', 8), T(40, 347, '학생 번호'), T(230, 348, '999', 'c b ac', 'end'),
          T(40, 396, '수업 번호'), T(230, 397, '1', 'c', 'end'), T(24, 438, '학생 표에는 1~15번만 있다', 'e mu')]
    for y, on in ((98, True), (364, False)):
        cy = y + 118
        o += [P(f'M270 341C310 341 300 {cy} 344 {cy}', 'f0 L', 'am'), R(350, y, 930, 236, 'fp l', 14),
              T(376, y + 38, '연결 A' if on else '연결 B', 'k'), badge(392, y + 78, 2), T(420, y + 85, '검사 활성화'),
              T(376, y + 134, '켜짐 (ON)' if on else '꺼짐 (OFF)', 'r'), T(376, y + 166, '가리키는 학생이 있는지' if on else '가리키는 학생이 있는지', 's mu'), T(376, y + 191, '확인한다' if on else '확인하지 않는다', 's mu')]
        if on:
            o += [P(f'M590 {cy}H660', 'f0 L', 'am'), R(668, y + 34, 12, 168, 'fA', 4),
                  badge(722, y + 78, 3), T(750, y + 85, '차단'), T(706, y + 134, '✕ 거절', 'r ac'), T(706, y + 166, '외래키 오류가 나고', 's mu'), T(706, y + 191, '저장되지 않는다', 's mu')]
        else:
            o += [f'<rect x="668" y="{y+34}" width="12" height="46" rx="4" class="fc l"/><rect x="668" y="{y+156}" width="12" height="46" rx="4" class="fc l"/>',
                  P(f'M590 {cy}H698', 'f0 lr', 'ar'), badge(722, y + 78, 3), T(750, y + 85, '차단 없음'), T(706, y + 134, '저장됨', 'r re'), T(706, y + 166, '오류 없이 들어간다', 's mu')]
        x = 936
        o += [P(f'M876 {cy}H926', 'f0 L' if on else 'f0 lr', 'am' if on else 'ar'), T(x, y + 38, '수강 표', 'k'), T(1256, y + 38, '26행 그대로' if on else '27행', 'k' + ('' if on else ' re'), 'end')]
        o += [T(x + 14, y + 70, '번호', 'e mu'), T(x + 110, y + 70, '학생', 'e mu'), T(x + 210, y + 70, '수업', 'e mu')]
        rows = [(25, 13, 10), (26, 14, 11)] + ([] if on else [(27, 999, 1)])
        for i, (a, b, c) in enumerate(rows):
            yy = y + 82 + i * 38; bad = b == 999
            o += [R(x, yy, 320, 36, 'fr lr' if bad else 'fc l', 5), T(x + 14, yy + 25, a, 's'), T(x + 110, yy + 25, b, 's' + (' b re' if bad else '')), T(x + 210, yy + 25, c, 's')]
        o += [T(x, y + 188, '✓ 모든 번호가 실제 학생을', 's'), T(x, y + 213, '가리킨다', 's')] if on else [T(x, y + 222, '⚠ 999번 학생은 없다', 's re b')]
    return svg(602, '같은 규칙을 선언한 두 연결에 학생 999번의 수강 기록을 넣는다. 검사를 켠 연결은 거절해 수강 표가 26행 그대로이고, 끈 연결은 저장해 27행이 되며 주인 없는 기록이 남는다.', *o)

# ── S03-4 GROUP BY ─────────────────────────────────────────
G = [('이서연', (95, 81, 98), 91.3), ('오서현', (92, 85, 94), 90.3), ('홍지민', (89,), 89.0), ('장예린', (97, 80), 88.5), ('김민준', (88, 72, 91), 83.7), ('정도윤', (76, 83, 82), 80.3), ('임건우', (93, 66), 79.5), ('송다은', (71, 84), 77.5), ('배현우', (77,), 77.0), ('최유나', (58, 90), 74.0), ('한지우', (69, 74), 71.5), ('김서윤', (55, 87), 71.0), ('윤하준', (61, 78), 69.5), ('박지호', (64, 70), 67.0)]
def s03_4():
    heads = [(0, 1, 'JOIN 결과 30행', '한 칸 = 시험 한 건'), (470, 2, '학생별 14개 그룹', '한 행 = 학생 한 명의 평균'), (880, 3, '평균 80 이상 6행', 'HAVING으로 그룹을 거른 결과')]
    o = []
    for x, n, a, b in heads: o += [badge(x + 16, 20, n), T(x + 44, 28, a, 'k'), T(x + 44, 56, b, 's mu')]
    y0, h = 80, 40
    for i, (n, pts, avg) in enumerate(G):
        y = y0 + i * h + (26 if i >= 6 else 0); hi = n in ('김민준', '임건우'); keep = avg >= 80; cy = y + 18
        cls = 'fa la' if hi else 'fp l'
        o.append(T(0, y + 25, n, 's' + (' b' if hi else '')))
        for j, p in enumerate(pts): o += [R(82 + j * 74, y, 66, 36, cls, 6), C(115 + j * 74, y + 25, p, 'c' + (' b' if hi else ''))]
        x1 = 82 + len(pts) * 74
        o += [P(f'M{x1} {cy}H460', 'f0 ' + ('la' if hi else 'l'), 'aa' if hi else 'am'), R(470, y, 300, 36, cls, 6), T(488, y + 25, n, 's' + (' b' if hi else '')), T(752, y + 26, f'{avg:.1f}', 'c' + (' b' if hi else ''), 'end')]
        if keep: o += [P(f'M770 {cy}H870', 'f0 ' + ('la' if hi else 'l'), 'aa' if hi else 'am'), R(880, y, 400, 36, cls, 6), T(898, y + 25, n, 's' + (' b' if hi else '')), T(1262, y + 26, f'{avg:.1f}', 'c' + (' b' if hi else ''), 'end')]
        else: o += [P(f'M770 {cy}H806', 'f0 ' + ('la' if hi else 'l')), T(816, y + 25, '✕', 's b' + (' ac' if hi else ' mu'))]
    cut = y0 + 6 * h + 11
    o += [P(f'M470 {cut}H1280', 'f0 la d'), T(1280, cut + 34, '기준: 평균 80 이상', 's b ac', 'end')]
    ly = y0 + 6 * h + 26
    o += [T(880, ly + 60, '임건우는 93점 시험이 있어도', 's'), T(880, ly + 86, '그룹 평균이 79.5라서 빠진다', 's'), T(880, ly + 132, '여기서 거르는 것은 시험 한 건이 아니라', 's mu'), T(880, ly + 158, '학생별로 묶은 그룹이다', 's mu')]
    return svg(y0 + 14 * h + 26, '시험 30행을 학생별로 묶어 14개 그룹의 평균을 구하고, 평균 80 이상인 6개 그룹만 남긴다. 김민준의 88, 72, 91은 83.7 한 행이 되어 남고, 임건우의 93, 66은 79.5가 되어 빠진다.', *o)

# ── S03-5 서브쿼리 ─────────────────────────────────────────
S = sorted((p for _, ps, _ in G for p in ps), reverse=True); assert len(S) == 30 and sum(S) == 2400
def s03_5():
    o = [R(0, 0, 440, 130), badge(34, 34, 1), T(62, 42, '안쪽 질문', 'k'), T(24, 74, '시험 30건의 평균은?', 's mu'), T(24, 110, '80.0점', 'r ac'),
         P('M440 65H652', 'f0 la', 'aa'), C(544, 48, '결과를 넘긴다', 's b ac'), C(544, 98, '비교할 기준', 's mu'),
         R(662, 0, 618, 130), badge(696, 34, 2), T(724, 42, '바깥 질문', 'k'), T(686, 74, '80.0점보다 높은 시험을 점수 순서로 10건', 's mu'), T(686, 110, '조건에 맞음 16건 → 반환 10행', 'r')]
    y = 222; xs = []
    for i, p in enumerate(S):
        x = 6 + i * 41 + (14 if i >= 10 else 0) + (24 if i >= 16 else 0); xs.append(x)
        me = p in (91, 88, 72)
        c = 'fa la' if i < 10 else 'fp la' if i < 16 else 'fp l'
        o += [R(x, y, 37, 50, c, 6), C(x + 18.5, y + 33, p, 'c' + (' b' if i < 10 else '' if i < 16 else ' mu'))]
        if me: o += [f'<path d="M{x+18.5} {y+56}l-7 11h14z" class="fI"/>', C(x + 18.5, y + 86, '김민준', 'e b')]
        if p == 80: o += [f'<path d="M{x+18.5} {y+56}l-7 11h14z" class="fI"/>', C(x + 18.5, y + 86, '80은 제외', 'e b')]
    r = lambda i: xs[i] + 37
    o += [P(f'M{xs[0]} 208V198H{r(15)}V208', 'f0 la'), C((xs[0] + r(15)) / 2, 186, '평균보다 높다 16건', 'k ac'), P(f'M{xs[16]} 208V198H{r(29)}V208', 'f0 L'), C((xs[16] + r(29)) / 2, 186, '조건에 맞지 않는다 14건', 'k mu')]
    yb = 326
    o += [P(f'M{xs[0]} {yb}V{yb+10}H{r(9)}V{yb}', 'f0 la'), C((xs[0] + r(9)) / 2, yb + 38, '돌려받은 결과 10행', 'k'), P(f'M{xs[10]} {yb}V{yb+10}H{r(15)}V{yb}', 'f0 L'), C((xs[10] + r(15)) / 2, yb + 36, '맞지만 받지 않은 6건', 's')]
    j = 398
    o += [R(0, j, 1280, 150, 'fc l', 12), T(24, j + 38, 'JOIN의 역할', 'k'), T(24, j + 66, '고른 시험에 이름을 붙인다', 's mu'), T(24, j + 106, '예: 결과의 열 번째 행', 's mu')]
    mid = j + 75
    def box(x, yy, w, a, b): return R(x, yy, w, 58, 'fp l', 8) + T(x + 14, yy + 23, a, 'e mu') + T(x + 14, yy + 47, b, 's b')
    o += [box(300, mid - 29, 130, '점수', '88'), P(f'M430 {mid}H474'), box(474, mid - 29, 130, '수강', '1번'), P(f'M604 {mid}C630 {mid} 624 {mid-34} 650 {mid-34}'), P(f'M604 {mid}C630 {mid} 624 {mid+34} 650 {mid+34}'),
          box(650, mid - 63, 190, '학생', '김민준'), box(650, mid + 5, 190, '수업', '중등 수학 기초'), P(f'M850 {mid}H902', 'f0 la', 'aa'),
          R(912, mid - 27, 344, 54, 'fa la', 8), T(930, mid + 7, '김민준', 's b'), T(1012, mid + 7, '중등 수학 기초', 's b'), T(1238, mid + 8, '88', 'c b', 'end')]
    return svg(548, '안쪽 질문이 시험 30건의 평균 80.0을 구해 바깥 질문에 넘긴다. 평균보다 높은 시험은 16건이고 그중 점수가 높은 10건을 돌려받는다. JOIN은 점수에 학생 이름과 수업 이름을 붙인다.', *o)

# ── S03-6 기본키와 인덱스 ──────────────────────────────────
def s03_6():
    rows = [(1, 1, 1), (2, 1, 2), (3, 2, 1), (4, 2, 3), (5, 3, 2), (6, 3, 3)]; idx = sorted((c, i) for i, _, c in rows)
    y0, h = 178, 44
    o = [R(0, 60, 270, 92), T(20, 92, '질문', 's mu'), T(20, 126, '수업 3번의 수강 기록은?', 's b'), P('M135 152V194', 'f0 L', 'am'),
         R(0, 200, 270, 130, 'fc L', 12), T(20, 242, 'DBMS', 'k'), T(20, 276, '찾을 길을 고른다', 's b'), T(20, 304, '질문은 바꾸지 않는다', 's mu'),
         P('M270 226C330 226 300 44 372 44H1080V88', 'f0 L d', 'am'), T(400, 30, '길 1 · 표의 모든 행을 차례로 읽는다', 's b'),
         P('M270 290H470', 'f0 la', 'aa'), T(290, 274, '길 2 · 인덱스로', 's b ac'), T(290, 318, '위치를 찾는다', 's b ac')]
    ix, tx = 482, 880
    o += [T(ix, 122, '인덱스', 'k ac'), T(ix + 84, 121, '행을 찾는 구조', 's mu'), T(ix + 16, 164, '수업 번호', 'e mu'), T(ix + 236, 164, '행 위치', 'e mu', 'end'),
          T(tx, 122, '수강 표', 'k'), T(tx + 88, 121, '앞 6행', 's mu'), tag(tx + 14, 144, 'PK', 'pk'), T(tx + 64, 164, '번호', 'e mu'), T(tx + 160, 164, '학생', 'e mu'), T(tx + 280, 164, '수업', 'e mu')]
    for k, (c, i) in enumerate(idx):
        y = y0 + k * h; hit = c == 3
        o += [P(f'M{ix+252} {y+20}C{ix+320} {y+20} {tx-70} {y0+(i-1)*h+20} {tx-(12 if hit else 4)} {y0+(i-1)*h+20}', 'f0 la' if hit else 'f0 l', 'aa' if hit else None)]
    for k, (c, i) in enumerate(idx):
        y = y0 + k * h; hit = c == 3
        o += [R(ix, y, 252, 40, 'fa la' if hit else 'fp l', 6), T(ix + 34, y + 28, c, 'c' + (' b' if hit else '')), T(ix + 220, y + 28, i, 'c', 'end')]
    for k, (i, s, c) in enumerate(rows):
        y = y0 + k * h; hit = c == 3
        o += [R(tx, y, 400, 40, 'fa la' if hit else 'fp l', 6), R(tx + 8, y + 5, 78, 30, 'fpk lpk', 5), C(tx + 47, y + 27, i, 'c pk b'), T(tx + 170, y + 28, s, 'c'), T(tx + 292, y + 28, c, 'c' + (' b' if hit else ''))]
    yb = y0 + 6 * h + 34
    o += [T(ix, yb, '값의 순서로 정렬하고', 's'), T(ix, yb + 26, '행의 위치를 적어 둔다', 's'), T(ix, yb + 60, '같은 값이 여러 번 나온다', 's mu'), T(ix, yb + 92, '설명용 · B6-1에는 없는 인덱스', 's b re'),
          tag(tx, yb - 20, 'PK', 'pk'), T(tx + 54, yb, '기본키는 행을 구별하는 규칙', 's b'), T(tx, yb + 32, '같은 번호를 두 번 쓸 수 없다', 's'), T(tx, yb + 60, '한 표에 하나만 정한다', 's mu')]
    return svg(yb + 104, '수업 3번의 수강 기록을 찾는 길은 두 가지다. 길 1은 수강 표의 모든 행을 차례로 읽고, 길 2는 수업 번호로 정렬한 인덱스에서 4번과 6번 행의 위치를 찾아간다. 어느 길을 쓸지는 DBMS가 고른다. 기본키는 표의 번호 열로, 행을 구별하는 규칙이다.', *o)

# ── S03-7 Q15 전후 ─────────────────────────────────────────
def s03_7():
    o = [T(170, 26, '수강 표에 있는 인덱스', 'k'), T(760, 26, 'DBMS가 고른 인덱스', 'k'), T(1090, 26, '결과 2행', 'k')]
    for y, after in ((46, False), (276, True)):
        o += [R(0, y, 1280, 212, 'fp l', 14), T(24, y + 100, '만든 뒤' if after else '만들기 전', 'k'), T(24, y + 128, 'Q15 실행 후' if after else 'Q15 실행 전', 'e mu')]
        auto_c = 'fc l' if after else 'fa la'
        o += [R(170, y + 20, 510, 80, auto_c, 8), T(190, y + 53, '자동 인덱스', 'k' + ('' if after else ' ac')), T(660, y + 52, '학생 번호 · 수업 번호', 's b', 'end'), T(190, y + 82, '중복 신청을 막는 규칙 때문에 SQLite가 만들었다', 's mu')]
        if after: o += [R(170, y + 112, 510, 80, 'fa la', 8), T(190, y + 145, '새 인덱스', 'k ac'), T(660, y + 144, '학생 번호', 's b', 'end'), T(190, y + 174, 'Q15에서 직접 만들었다', 's mu')]
        else: o += [R(170, y + 112, 510, 80, 'f0 l d', 8), C(425, y + 158, '아직 없다', 's mu')]
        sy = y + (152 if after else 60)
        o += [P(f'M680 {sy}C715 {sy} 710 {y+106} 748 {y+106}', 'f0 la', 'aa'), T(760, y + 62, '인덱스로 찾는다', 'k'), T(760, y + 98, 'SEARCH … USING INDEX', 'e mono mu'),
              T(760, y + 126, 'idx_enrollment_student_id' if after else 'sqlite_autoindex_enrollment_1', 'e mono b ac'), T(760, y + 154, '(student_id=?)', 'e mono mu'), P(f'M1040 {y+56}H1076', 'f0 L', 'am')]
        for i, (a, b) in enumerate(((9, 4), (10, 11))): o += [R(1090, y + 36 + i * 56, 166, 46, 'fc l', 6), T(1104, y + 66 + i * 56, f'수강 {a}번', 's b'), T(1242, y + 66 + i * 56, f'수업 {b}', 's', 'end')]
        o += [T(1090, y + 180, '✓ 앞과 같다' if after else '정도윤의 수강', 's' + (' b' if after else ' mu'))]
    o += [P('M160 512V524H690V512', 'f0 L'), T(170, 554, '둘 다 학생 번호로 시작한다. 학생으로 찾는 역할이 겹친다', 's b')]
    return svg(566, '정도윤의 수강을 찾을 때 인덱스를 만들기 전에는 자동 인덱스를, 만든 뒤에는 새 인덱스를 골랐다. 두 경우 모두 인덱스로 찾았고 결과 두 행은 같다. 두 인덱스는 역할이 겹친 채 함께 남아 있다.', *o)

# ── S04-1 읽는 요청과 바꾸는 요청 ──────────────────────────
def s04_1():
    o = [T(24, 26, 'SQL로 요청한다', 'k'), T(500, 26, 'DBMS가 실행한다', 'k'), T(880, 26, '저장된 데이터', 'k')]
    def chip(x, y, w, a, b, c='fc l'): return R(x, y, w, 40, c, 8) + T(x + 12, y + 27, a, 's b') + T(x + w - 12, y + 27, b, 'e mu', 'end')
    o += [R(0, 44, 1280, 160, 'fp l', 14), T(24, 82, '읽는 요청', 'k'), T(134, 81, '14개', 's mu'), chip(24, 98, 200, '조회', 'Q01~Q04'), chip(234, 98, 206, '연결', 'Q05~Q09'), chip(24, 148, 200, '집계', 'Q10~Q13'), chip(234, 148, 206, '서브쿼리', 'Q14'),
          P('M444 124H488', 'f0 L', 'am'), T(500, 118, '행을 찾아', 's b'), T(500, 144, '결과 표를 만든다', 's b'), P('M800 124H866', 'f0 L d', 'am'), T(880, 120, '그대로다', 'r'), T(880, 150, '결과만 돌려준다', 's mu')]
    o += [R(0, 218, 1280, 84, 'fp l', 14), T(24, 267, '찾는 길을 더하는 요청', 'k'), chip(270, 240, 170, '인덱스', 'Q15'), P('M444 260H488', 'f0 L', 'am'), T(500, 266, '인덱스를 만들고 관리한다', 's b'), P('M800 260H866', 'f0 L d', 'am'), T(880, 266, '값은 그대로다', 's b')]
    y = 316
    o += [R(0, y, 1280, 254, 'fp la', 14), T(24, y + 40, '바꾸는 요청', 'k ac'), T(152, y + 39, '2개', 's mu'), chip(24, y + 58, 200, '수정', 'Q16', 'fa la'), chip(24, y + 122, 200, '삭제', 'Q17', 'fa la'), T(24, y + 202, '바꾸기 전에 대상을 먼저 조회하고', 's mu'), T(24, y + 228, '바뀐 행의 수를 확인한다', 's mu'),
          P(f'M230 {y+78}H488', 'f0 la', 'aa'), P(f'M230 {y+142}H488', 'f0 la', 'aa'),
          R(500, y + 28, 290, 198, 'fc l', 12), badge(530, y + 66, 1), T(558, y + 73, '대상 행을 찾는다', 's b'), P(f'M530 {y+88}V{y+120}', 'f0 L', 'am'), badge(530, y + 142, 2), T(558, y + 149, '규칙을 검사한다', 's b'), T(558, y + 177, '값의 범위 · 빈 값 · 연결', 'e mu'),
          P(f'M790 {y+60}H866', 'f0 la', 'aa'), P(f'M790 {y+122}H866', 'f0 la', 'aa'), P(f'M790 {y+196}H866', 'f0 L d', 'am'),
          T(880, y + 56, '7번 시험 점수', 's'), T(1256, y + 58, '58 → 62', 'r', 'end'), T(880, y + 81, '한 행만 바뀐다', 'e mu'),
          T(880, y + 118, '문태양 삭제', 's'), T(1256, y + 120, '학생 15 → 14명', 'r', 'end'), T(880, y + 143, '수강 기록이 없어 통과', 'e mu'),
          P(f'M880 {y+160}H1256', 'f0 l'), T(880, y + 194, '김민준 삭제', 's'), T(1256, y + 196, '✕ 거절', 'r ac', 'end'), T(880, y + 219, '수강 기록이 가리키고 있다', 'e mu')]
    return svg(y + 256, 'B6-1의 요청 17개를 나누면 읽는 요청 14개는 저장된 데이터를 그대로 두고, 인덱스 요청 1개는 찾는 길을 더하며, 바꾸는 요청 2개는 규칙 검사를 거쳐 데이터를 바꾼다. 김민준 삭제는 거절된다.', *o)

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

SCREENS = [('S02-4', '장면 02 · 왜 나누고 연결할까?', '7 / 17', s02_4), ('S03-4', '장면 03 · 나눈 데이터를 어떻게 사용할까?', '11 / 17', s03_4), ('S03-5', '장면 03 · 나눈 데이터를 어떻게 사용할까?', '12 / 17', s03_5), ('S03-6', '장면 03 · 나눈 데이터를 어떻게 사용할까?', '13 / 17', s03_6), ('S03-7', '장면 03 · 나눈 데이터를 어떻게 사용할까?', '14 / 17', s03_7), ('S04-1', '장면 04 · 그래서 데이터베이스를 배우는 이유', '15 / 17', s04_1),
           ('A-1', '사이드 A · 데이터베이스의 종류', '1 / 3', a_1), ('D-3', '사이드 D · 데이터 검색과 성능', '3 / 5', d_3), ('D-4', '사이드 D · 데이터 검색과 성능', '4 / 5', d_4)]

def page(sid, scene, pos, fig):
    c = {k: (v if k == 'more' else E(v)) for k, v in copy_of(sid).items()}
    side = not sid.startswith('S'); more = ''.join(f'<li>{E(m)}</li>' for m in c['more'])
    ret = {'A': 'S02-3', 'D': 'S04-1'}.get(sid[0])
    back = f'<button type="button">본편으로 ({ret})</button>' if side else ''
    return f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>B6-1 v0.3 시안 · {sid}</title><link rel="stylesheet" href="mock.css"></head>
<body><div class="p" data-theme="dark">
<header class="gnb"><span>← 미션</span><b>B6-1 · {'사이드퀘스트' if side else '미션 스토리'}</b><span><button type="button" id="theme">강의 테마 전환</button></span></header>
<main class="slide" data-screen="{sid}">
<nav class="top" aria-label="화면 이동"><b>{sid}</b><span>{pos}</span><div>{back}<button type="button">← 이전</button><button type="button" class="next">다음 →</button></div></nav>
<p class="eyebrow"><b>{E(scene)}</b> — {c['질문']}</p>
<h1>{c['제목']}</h1>
<p class="lead">{c['한 문장']}</p>
<figure>{fig()}</figure>
<p class="caution"><b>주의</b>{c['주의']}</p>
<p class="source">{c['출처']}</p>
<p class="nextline"><b>다음</b>{c['다음']}</p>
<details><summary>설명 더 보기</summary><ul>{more}</ul></details>
</main></div>
<script>const p=document.querySelector('.p'),q=new URLSearchParams(location.search);if(q.get('theme')==='light')p.dataset.theme='light';if(q.get('more'))document.querySelector('details').open=true;document.getElementById('theme').onclick=()=>p.dataset.theme=p.dataset.theme==='dark'?'light':'dark'</script>
</body></html>
'''
if __name__ == '__main__':
    for s in SCREENS: (HERE / f'{s[0].lower()}.html').write_text(page(*s), encoding='utf-8')
    print(len(SCREENS), 'screens')
