// Entraîneur 100% gratuit : analyse matérielle + leçons intégrées
window.COACH_LESSONS = [
  {
    title: "1. Les 3 règles d'or de l'ouverture",
    level: "Débutant",
    body: "Occupe le centre (e4, d4, e5, d5), développe tes cavaliers et fous rapidement, et mets ton roi à l'abri avec le roque."
  },
  {
    title: "2. Éviter les pièces en prise",
    level: "Débutant",
    body: "Avant chaque coup, demande-toi : quelle pièce adversaire attaque ma case d'arrivée ? Ne laisse jamais une pièce sans défense."
  },
  {
    title: "3. La fourchette et le clouage",
    level: "Intermédiaire",
    body: "Une fourchette attaque deux pièces en même temps (souvent avec un cavalier ou un pion). Un clouage immobilise une pièce devant son roi."
  },
  {
    title: "4. Le mat du couloir",
    level: "Intermédiaire",
    body: "Si ton roi est bloqué derrière trois pions sans case de fuite, une tour ou une dame sur la dernière rangée peut faire échec et mat. Pense à créer un 'trou' (h3 ou g3)."
  },
  {
    title: "5. La finale : activer le roi",
    level: "Avancé",
    body: "Quand les dames ont quitté l'échiquier, le roi devient une pièce d'attaque puissante. Amène-le vers le centre pour soutenir tes pions passés."
  }
];

window.analyzePosition = function(chess) {
  const vals = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  let matW = 0, matB = 0;
  let centerW = 0, centerB = 0;
  const b = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p) continue;
      if (p.color === "w") matW += vals[p.type]; else matB += vals[p.type];
      if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
        if (p.color === "w") centerW++; else centerB++;
      }
    }
  }
  const diff = matW - matB;
  const tips = [];
  if (diff > 0) tips.push(`Les Blancs ont un avantage matériel de <b>+${diff}</b> point(s). Simplifie la position en échangeant des pièces égales.`);
  else if (diff < 0) tips.push(`Les Noirs ont un avantage matériel de <b>+${Math.abs(diff)}</b> point(s). Cherche des complications tactiques.`);
  else tips.push("Le matériel est parfaitement égal.");

  if (centerW > centerB) tips.push("Les Blancs contrôlent mieux le centre.");
  else if (centerB > centerW) tips.push("Les Noirs contrôlent mieux le centre.");
  else tips.push("Le contrôle du centre est équilibré.");

  if (chess.in_check()) tips.push("⚠️ <b>Échec en cours !</b> Tu dois absolument parer l'échec (fuir, bloquer ou capturer).");
  if (chess.in_checkmate()) tips.push("🏁 Échec et mat ! Analyse le dernier coup pour voir comment l'empêcher la prochaine fois.");

  const moves = chess.moves({ verbose: true });
  const captures = moves.filter(m => m.captured);
  if (captures.length && !chess.game_over()) {
    tips.push(`💡 Tu as <b>${captures.length}</b> capture(s) possible(s), par exemple <b>${captures[0].san}</b>.`);
  }
  return `<div><b>Matériel :</b> Blancs ${matW} — Noirs ${matB}</div>
          <ul style="margin:8px 0 0;padding-left:18px">${tips.map(t => `<li>${t}</li>`).join("")}</ul>`;
};
