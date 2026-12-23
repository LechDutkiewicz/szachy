"""Generates the original "Piksele" (blocky pixel-art) piece set into public/pieces/pixel/."""
import os
M = {
 'P': ["................","................","................","................",
       "......xxxx......",".....xxxxxx.....",".....xxxxxx.....","......xxxx......",
       ".....xxxxxx.....","......xxxx......","......xxxx......",".....xxxxxx.....",
       "....xxxxxxxx....","...xxxxxxxxxx...","...xxxxxxxxxx...","................"],
 'R': ["................","................","..xx..xxxx..xx..","..xxxxxxxxxxxx..",
       "..xxxxxxxxxxxx..","...dddddddddd...","....xxxxxxxx....","....xxxdxxxx....",
       "....xxxxxxxx....","....xxxxxdxx....","....xxxxxxxx....","...dddddddddd...",
       "..xxxxxxxxxxxx..","..xxxxxxxxxxxx..","..xxxxxxxxxxxx..","................"],
 'N': ["................","................",".......xx.......","......xxxx......",
       ".....xxxxxxx....","....xxdxxxdxx...","...xxxxxxxxdx...","..xxxxxxxxxxdx..",
       "..xxxx.xxxxxdx..","...xx..xxxxxdx..","......xxxxxxx...",".....xxxxxxxx...",
       "....xxxxxxxxx...","...xxxxxxxxxxx..","...xxxxxxxxxxx..","................"],
 'B': ["................",".......xx.......","......xxxx......",".....xxxxxx.....",
       ".....xxxxdx.....",".....xxxdxx.....",".....xxdxxx.....","......xxxx......",
       ".....dddddd.....","......xxxx......","......xxxx......",".....xxxxxx.....",
       "....xxxxxxxx....","...xxxxxxxxxx...","...xxxxxxxxxx...","................"],
 'Q': ["................","..x..x.xx.x..x..","..xx.xxxxxx.xx..","...xxxxxxxxxx...",
       "...xxxdxxdxxx...","....xxxxxxxx....",".....xxxxxx.....",".....xxxxxx.....",
       "....dddddddd....",".....xxxxxx.....",".....xxxxxx.....","....xxxxxxxx....",
       "...xxxxxxxxxx...","..xxxxxxxxxxxx..","..xxxxxxxxxxxx..","................"],
 'K': ["................",".......xx.......","......xxxx......",".......xx.......",
       "...xxx.xx.xxx...","..xxxxxxxxxxxx..","..xxdxxxxxxdxx..","...xxxxxxxxxx...",
       "....xxxxxxxx....",".....xxxxxx.....","....dddddddd....",".....xxxxxx.....",
       "...xxxxxxxxxx...","..xxxxxxxxxxxx..","..xxxxxxxxxxxx..","................"],
}
PAL = {
 'w': dict(o='#3a2f28', x='#f1ebdf', h='#ffffff', s='#c8bca8', d='#8a7a66'),
 'b': dict(o='#0e0d12', x='#3f3b4a', h='#6a6580', s='#26232e', d='#15131a'),
}
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'pieces', 'pixel')
os.makedirs(out, exist_ok=True)
for code, rows in M.items():
    assert len(rows) == 16 and all(len(r) == 16 for r in rows), code
    filled = lambda y, x: 0 <= y < 16 and 0 <= x < 16 and rows[y][x] in 'xd'
    for side, pal in PAL.items():
        grid = [[None] * 16 for _ in range(16)]
        for y in range(16):
            for x in range(16):
                c = rows[y][x]
                if c == 'd': grid[y][x] = pal['d']
                elif c == 'x':
                    if not filled(y - 1, x) or not filled(y, x - 1): grid[y][x] = pal['h']
                    elif not filled(y, x + 1) or not filled(y + 1, x): grid[y][x] = pal['s']
                    else: grid[y][x] = pal['x']
                elif any(filled(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1)):
                    grid[y][x] = pal['o']
        rects = []
        for y in range(16):
            x = 0
            while x < 16:
                col = grid[y][x]
                if col is None: x += 1; continue
                x2 = x
                while x2 + 1 < 16 and grid[y][x2 + 1] == col: x2 += 1
                rects.append(f'<rect x="{x}" y="{y}" width="{x2 - x + 1}" height="1" fill="{col}"/>')
                x = x2 + 1
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">{"".join(rects)}</svg>'
        open(os.path.join(out, f'{side}{code}.svg'), 'w').write(svg)
print('ok')
