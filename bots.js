// Catalogue de bots avec Elo et IA adaptée (100% client-side)
window.CHESS_BOTS = [
  { id: "martin", name: "Lucas", elo: 400, avatar: "🐣", level: "easy", desc: "Débutant curieux, rate souvent des pièces." },
  { id: "emma", name: "Emma", elo: 750, avatar: "🙂", level: "easy2", desc: "Joue simple et capture les pièces gratuites." },
  { id: "nabil", name: "Nabil", elo: 1050, avatar: "😎", level: "medium", desc: "Fait attention au matériel et évite les gros pièges." },
  { id: "clara", name: "Clara", elo: 1350, avatar: "🧠", level: "hard", desc: "Calcule 2 coups d'avance et contrôle le centre." },
  { id: "viktor", name: "Viktor", elo: 1650, avatar: "🐺", level: "master", desc: "Tactique solide, punit vite les imprécisions." },
  { id: "stock", name: "Oméga", elo: 2000, avatar: "⚡", level: "grandmaster", desc: "Recherche profonde avec évaluation positionnelle." }
];

const PIECE_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

function evalBoard(chess) {
  let score = 0;
  const b = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p) continue;
      let val = PIECE_VAL[p.type] || 0;
      // Bonus contrôle du centre
      if ((r === 3 || r === 4) && (c === 3 || c === 4)) val += 25;
      score += (p.color === "w" ? val : -val);
    }
  }
  return score;
}

function minimax(chess, depth, alpha, beta, maximizing) {
  if (depth === 0 || chess.game_over()) return evalBoard(chess);
  const moves = chess.moves({ verbose: true });
  // Tri simple : captures d'abord
  moves.sort((a, b) => (b.captured ? PIECE_VAL[b.captured] : 0) - (a.captured ? PIECE_VAL[a.captured] : 0));

  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      chess.move(m);
      const val = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      chess.move(m);
      const val = minimax(chess, depth - 1, alpha, beta, true);
      chess.undo();
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  }
}

window.pickBotMove = function(chess, bot) {
  const moves = chess.moves({ verbose: true });
  if (!moves.length) return null;

  if (bot.level === "easy") {
    return moves[Math.floor(Math.random() * moves.length)];
  }
  if (bot.level === "easy2") {
    const caps = moves.filter(m => m.captured);
    return (caps.length && Math.random() < 0.7)
      ? caps[Math.floor(Math.random() * caps.length)]
      : moves[Math.floor(Math.random() * moves.length)];
  }

  const depth = (bot.level === "medium") ? 1 : 2;
  const isWhite = chess.turn() === "w";
  let bestVal = isWhite ? -Infinity : Infinity;
  let bestMoves = [];

  for (const m of moves) {
    chess.move(m);
    const val = minimax(chess, depth - 1, -Infinity, Infinity, !isWhite);
    chess.undo();
    if (isWhite ? val > bestVal : val < bestVal) {
      bestVal = val;
      bestMoves = [m];
    } else if (val === bestVal) {
      bestMoves.push(m);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || moves[0];
};
