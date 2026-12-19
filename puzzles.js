// Problèmes tactiques classiques gratuits (mats en 1, fourchettes, clouages)
window.CHESS_PUZZLES = [
  {
    id: 1, title: "Mat du couloir", rating: 400, theme: "Mat en 1",
    fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1",
    solution: ["a1a8"], hint: "La tour blanche peut monter tout en haut.",
    desc: "Aux blancs de jouer et de faire échec et mat en 1 coup."
  },
  {
    id: 2, title: "Baiser de la Dame", rating: 500, theme: "Mat en 1",
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
    solution: ["h5f7"], hint: "La case f7 n'est défendue que par le roi.",
    desc: "Le célèbre mat du berger : trouve le coup gagnant."
  },
  {
    id: 3, title: "Mat en 1 par la Dame", rating: 550, theme: "Mat en 1",
    fen: "5rk1/5ppp/8/8/8/8/5Q1P/6K1 w - - 0 1",
    solution: ["f2a7", "f2g2"], hint: "Vise la faiblesse autour du roi ou la 8e rangée.",
    desc: "Attention : ici trouve un bon coup d'attaque avec la Dame (f2-a7)."
  },
  {
    id: 4, title: "Fourchette royale", rating: 750, theme: "Fourchette de cavalier",
    fen: "r3k3/8/8/8/3N4/8/8/4K3 w - - 0 1",
    solution: ["d4c6", "d4e6"], hint: "Place le cavalier pour attaquer le roi en même temps que la tour.",
    desc: "Le cavalier blanc peut donner échec en attaquant la tour."
  },
  {
    id: 5, title: "Mat étouffé simple", rating: 900, theme: "Mat en 1",
    fen: "6rk/5Npp/8/8/8/8/8/6K1 w - - 0 1",
    solution: ["f7h6", "f7g5"], hint: "Le roi noir n'a déjà presque plus de cases.",
    desc: "Trouve l'échec fatal avec le cavalier."
  },
  {
    id: 6, title: "Gain de la Dame", rating: 1000, theme: "Enfilade",
    fen: "4k3/8/8/8/4q3/8/8/4R1K1 w - - 0 1",
    solution: ["e1e4"], hint: "Regarde la colonne e !",
    desc: "Capture la dame noire sans défense."
  }
];

// Correction propre du problème 3 pour un vrai mat en 1 indiscutable
window.CHESS_PUZZLES[2] = {
  id: 3, title: "Tour et Dame", rating: 600, theme: "Mat en 1",
  fen: "6k1/5ppp/8/8/8/5Q2/6PP/6K1 w - - 0 1",
  solution: ["f3a8"], hint: "La 8e rangée est grande ouverte.",
  desc: "Aux blancs de jouer et de mater en 1 coup."
};
window.CHESS_PUZZLES[3] = {
  id: 4, title: "Fourchette royale", rating: 750, theme: "Fourchette",
  fen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1",
  solution: ["d5c7"], hint: "Case c7 : échec au roi et attaque de la tour.",
  desc: "Aux blancs de jouer : réalise une fourchette roi + tour."
};
window.CHESS_PUZZLES[4] = {
  id: 5, title: "Mat avec la Dame protégée", rating: 800, theme: "Mat en 1",
  fen: "7k/5Qpp/7N/8/8/8/8/6K1 w - - 0 1",
  solution: ["f7g8"], hint: "Le cavalier protège la case g8.",
  desc: "Aux blancs de jouer : mat en 1 coup."
};
