"""Generate review fixtures from python-chess, independent of the app engine."""
from pathlib import Path
import json, random, sys, tempfile
sys.path.insert(0, str(Path(tempfile.gettempdir()) / 'boopland-independent-rules-deps'))
import chess

here = Path(__file__).resolve().parent
rng = random.Random(20261201)
cases = []
def record(board, name):
    moves = sorted(board.legal_moves, key=lambda move: move.uci())
    case = {'name': name, 'fen': board.fen(en_passant='fen'), 'moves': [move.uci() for move in moves], 'inCheck': board.is_check(), 'checkmate': board.is_checkmate(), 'stalemate': board.is_stalemate(), 'materialDraw': board.is_insufficient_material()}
    if moves:
        move = rng.choice(moves)
        board.push(move)
        case['transition'] = {'move': move.uci(), 'fen': board.fen(en_passant='fen')}
        board.pop()
    cases.append(case)

for game in range(16):
    board = chess.Board()
    for ply in range(90):
        record(board, f'random-{game}-{ply}')
        if not list(board.legal_moves): break
        board.push(rng.choice(list(board.legal_moves)))

focused = [
    ('horizontal-ep-pin', 'k7/8/8/4KPpr/8/8/8/8 w - g6 0 1'),
    ('white-castle', 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'),
    ('black-castle', 'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1'),
    ('promotions', '2k5/P7/8/8/8/8/7p/4K3 w - - 0 1'),
    ('black-en-passant', '8/8/4k3/8/3Pp3/8/8/4K3 b - d3 0 12'),
    ('known-perft-5', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8'),
    ('known-perft-6', 'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10'),
]
def perft(board, depth):
    if depth == 0: return 1
    if depth == 1: return board.legal_moves.count()
    count = 0
    for move in board.legal_moves:
        board.push(move)
        count += perft(board, depth-1)
        board.pop()
    return count
for name, fen in focused:
    board = chess.Board(fen)
    if not board.is_valid(): raise ValueError(f'Invalid independent fixture: {name}')
    record(board, name)
    cases[-1]['perftDepth'] = 3
    cases[-1]['perft'] = perft(board, 3)
out = {'oracle': f'python-chess {chess.__version__}', 'source': 'https://pypi.org/project/chess/1.11.2/', 'seed': 20261201, 'cases': cases}
(here/'chess-oracle.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(json.dumps({'oracle': out['oracle'], 'positions': len(cases), 'legalMoves': sum(len(c['moves']) for c in cases), 'perftFixtures': len(focused)}))
