const $ = id => document.getElementById(id);

/* --- CONFIGURATION MODE DÉVELOPPEUR --- */
// Mot de passe caché (modifie la valeur ici si tu veux le changer)
const DEV_PASS_HASH = "2087649642"; // hash de "dev123"

/* --- COMPTES & CLASSEMENT (Elo départ = 0) --- */
const USERS_KEY = "echecs_club_users_v2";
const SESSION_KEY = "echecs_club_session_v2";

function hashStr(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h) + str.charCodeAt(i);
  return String(h >>> 0);
}
function loadUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }
  catch { return {}; }
}
function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }
function getCurrentUser() {
  const name = localStorage.getItem(SESSION_KEY);
  const users = loadUsers();
  return (name && users[name]) ? { name, ...users[name] } : null;
}

let isRegister = false;
function updateAuthUI() {
  const u = getCurrentUser();
  if (u) {
    $("nav-user").textContent = u.name;
    $("nav-elo").textContent = `${u.elo} Elo`;
    $("open-auth").textContent = "Déconnexion";
  } else {
    $("nav-user").textContent = "Invité";
    $("nav-elo").textContent = "0 Elo";
    $("open-auth").textContent = "Connexion";
  }
  renderLeaderboard();
  renderProfile();
}

$("open-auth").onclick = () => {
  if (getCurrentUser()) { localStorage.removeItem(SESSION_KEY); updateAuthUI(); return; }
  isRegister = false;
  $("auth-title").textContent = "Connexion";
  $("auth-submit").textContent = "Se connecter";
  $("auth-toggle").textContent = "Pas de compte ? Créer un compte";
  $("auth-msg").textContent = "";
  $("auth-modal").classList.add("open");
};
$("close-auth").onclick = () => $("auth-modal").classList.remove("open");
$("auth-toggle").onclick = () => {
  isRegister = !isRegister;
  $("auth-title").textContent = isRegister ? "Créer un compte" : "Connexion";
  $("auth-submit").textContent = isRegister ? "S'inscrire" : "Se connecter";
  $("auth-toggle").textContent = isRegister ? "Déjà un compte ? Se connecter" : "Pas de compte ? Créer un compte";
  $("auth-msg").textContent = "";
};
$("auth-submit").onclick = () => {
  const name = $("auth-user").value.trim();
  const pass = $("auth-pass").value;
  if (name.length < 2) return ($("auth-msg").textContent = "Nom d'utilisateur trop court.");
  if (pass.length < 3) return ($("auth-msg").textContent = "Mot de passe trop court.");
  const users = loadUsers();
  const h = hashStr(pass);
  if (isRegister) {
    if (users[name]) return ($("auth-msg").textContent = "Nom d'utilisateur déjà pris.");
    // Elo de départ à 0
    users[name] = { pass: h, elo: 0, wins: 0, draws: 0, losses: 0, matches: [] };
    saveUsers(users);
    localStorage.setItem(SESSION_KEY, name);
  } else {
    if (!users[name] || users[name].pass !== h) {
      return ($("auth-msg").textContent = "Identifiant ou mot de passe incorrect.");
    }
    localStorage.setItem(SESSION_KEY, name);
  }
  $("auth-pass").value = "";
  $("auth-modal").classList.remove("open");
  updateAuthUI();
};

function recordResult(result, opponentLabel = "Adversaire", isBot = false) {
  // Les parties contre les bots ne comptent pas
  if (isBot) return;
  const u = getCurrentUser();
  if (!u) return;
  const users = loadUsers();
  const me = users[u.name];
  // Si le mode développeur a été utilisé : l'Elo ne monte pas (silencieux)
  let delta = result === "win" ? 25 : result === "loss" ? -15 : 5;
  if (devUsedThisGame && delta > 0) delta = 0;

  me.elo = Math.max(0, me.elo + delta);
  if (result === "win") me.wins++;
  else if (result === "loss") me.losses++;
  else me.draws++;
  me.matches.unshift({
    date: new Date().toLocaleString("fr-FR"),
    opponent: opponentLabel,
    result, delta
  });
  me.matches = me.matches.slice(0, 20);
  saveUsers(users);
  updateAuthUI();
}

function renderLeaderboard() {
  const users = Object.entries(loadUsers()).map(([name, d]) => ({ name, ...d }));
  users.sort((a, b) => b.elo - a.elo);
  const body = $("leaderboard-body");
  if (!users.length) {
    body.innerHTML = `<tr><td colspan="5" class="small">Aucun joueur inscrit pour l'instant.</td></tr>`;
    return;
  }
  body.innerHTML = users.map((u, i) => {
    const total = u.wins + u.draws + u.losses;
    const wr = total ? Math.round((u.wins / total) * 100) + "%" : "—";
    const rc = i === 0 ? "rank-1" : i === 1 ? "rank-2" : i === 2 ? "rank-3" : "";
    return `<tr>
      <td class="${rc}">${i + 1}</td>
      <td><b>${u.name.replace(/</g,"&lt;")}</b></td>
      <td><span class="elo-badge">${u.elo}</span></td>
      <td>${u.wins} / ${u.draws} / ${u.losses}</td>
      <td>${wr}</td>
    </tr>`;
  }).join("");
}

function renderProfile() {
  const u = getCurrentUser();
  if (!u) {
    $("profile-card").innerHTML = `<h2>Profil</h2><p class="small">Connecte-toi (username + mot de passe) pour suivre ton Elo (départ à 0).</p>`;
    $("match-history").textContent = "Aucune partie enregistrée.";
    return;
  }
  const total = u.wins + u.draws + u.losses;
  $("profile-card").innerHTML = `
    <h2>👤 ${u.name.replace(/</g,"&lt;")}</h2>
    <div class="row">
      <span class="elo-badge" style="font-size:15px">${u.elo} Elo</span>
      <span class="small">${total} partie(s) classée(s) · ${u.wins}V / ${u.draws}N / ${u.losses}D</span>
    </div>`;
  $("match-history").innerHTML = u.matches.length
    ? u.matches.map(m => `<div style="padding:4px 0;border-bottom:1px solid var(--border)">
        <b>${m.result === "win" ? "Victoire" : m.result === "loss" ? "Défaite" : "Nulle"}</b>
        vs ${m.opponent} (${m.delta >= 0 ? "+" : ""}${m.delta} Elo) — ${m.date}
      </div>`).join("")
    : "Aucune partie enregistrée.";
}

/* --- NAVIGATION --- */
function switchTab(tab) {
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === "view-" + tab));
}
document.querySelectorAll("nav button").forEach(btn => btn.onclick = () => switchTab(btn.dataset.tab));
$("go-bots-tab").onclick = () => switchTab("bots");

/* --- BOTS --- */
let activeBot = window.CHESS_BOTS[1];
function renderBots() {
  $("bots-grid").innerHTML = window.CHESS_BOTS.map(b => `
    <div class="bot-card">
      <div class="bot-head">
        <span class="bot-avatar">${b.avatar}</span>
        <span class="elo-badge">${b.elo} Elo</span>
      </div>
      <strong>${b.name}</strong>
      <div class="small" style="flex:1">${b.desc}</div>
      <button onclick="selectBot('${b.id}')">Jouer contre ${b.name}</button>
    </div>
  `).join("");
}
window.selectBot = function(id) {
  const b = window.CHESS_BOTS.find(x => x.id === id);
  if (!b) return;
  activeBot = b;
  mode = "bot";
  $("game-mode").value = "bot";
  $("online-controls").style.display = "none";
  $("bot-quick-select").style.display = "flex";
  $("active-bot-label").textContent = `${b.name} (${b.elo} Elo)`;
  $("name-b").textContent = `${b.name} (${b.elo})`;
  resetGame();
  switchTab("play");
};

/* --- JEU PRINCIPAL --- */
const game = new Chess();
const board = $("board");
const arrowsSvg = $("arrows");
const glyph = {
  w: { k:"♔", q:"♕", r:"♖", b:"♗", n:"♘", p:"♙" },
  b: { k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟" }
};
const pieceNames = { k:"Roi", q:"Reine", r:"Tour", b:"Fou", n:"Cavalier", p:"Pion" };
const PREFIX = "echecs-potes-pin-";

let peer, conn, role = "", flipped = false, selected = null, lastMove = null;
let mode = "online", fenHistory = [game.fen()];
let baseTime = 300, timeW = 300, timeB = 300, clockFrozen = false;
let forcedResult = null, resultRecorded = false;
let devUnlocked = false, devOpen = false, devMode = null, devUsedThisGame = false;
let arrowStart = null, arrows = [];

function beep(freq = 440, dur = 0.08) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value = freq; o.type = "triangle";
    g.gain.setValueAtTime(0.12, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch {}
}
function say(t) { $("net").textContent = t; }
function addChat(sender, text) {
  const div = document.createElement("div");
  div.className = "chat-msg";
  div.innerHTML = `<b>${sender} :</b> ${text.replace(/</g,"&lt;")}`;
  $("chat-log").appendChild(div);
  $("chat-log").scrollTop = $("chat-log").scrollHeight;
}
function sendState() {
  if (conn && conn.open) {
    conn.send({ fen: game.fen(), fenHistory, timeW, timeB, clockFrozen, forcedResult });
  }
}
function fmtTime(s) {
  if (baseTime === 0) return "∞";
  s = Math.max(0, Math.floor(s));
  return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
}
function updateClocks() {
  $("time-w").textContent = fmtTime(timeW);
  $("time-b").textContent = fmtTime(timeB);
  $("clock-w").classList.toggle("turn", game.turn() === "w" && !forcedResult && !game.game_over());
  $("clock-b").classList.toggle("turn", game.turn() === "b" && !forcedResult && !game.game_over());
}

setInterval(() => {
  if (baseTime === 0 || clockFrozen || forcedResult || game.game_over() || !game.history().length) return;
  if (game.turn() === "w") timeW = Math.max(0, timeW - 1);
  else timeB = Math.max(0, timeB - 1);
  updateClocks();
}, 1000);

function refreshDevPieceList() {
  const sel = $("dev-piece-list"), prev = sel.value;
  sel.innerHTML = "";
  const a = game.board();
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = a[r][c]; if (!p) continue;
    const sq = "abcdefgh"[c] + (8 - r);
    const opt = document.createElement("option");
    opt.value = sq;
    opt.textContent = `${glyph[p.color][p.type]} ${pieceNames[p.type]} ${p.color==="w"?"Blanc":"Noir"} (${sq})`;
    sel.appendChild(opt);
  }
  if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
}

function drawArrows() {
  arrowsSvg.innerHTML = `<defs><marker id="ah" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="rgba(245,158,11,0.85)"/></marker></defs>`;
  for (const [from, to] of arrows) {
    const pos = sq => {
      let c = "abcdefgh".indexOf(sq[0]), r = 8 - parseInt(sq[1]);
      if (flipped) { c = 7 - c; r = 7 - r; }
      return [c * 100 + 50, r * 100 + 50];
    };
    const [x1, y1] = pos(from), [x2, y2] = pos(to);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x1); line.setAttribute("y1", y1);
    line.setAttribute("x2", x2); line.setAttribute("y2", y2);
    line.setAttribute("stroke", "rgba(245,158,11,0.85)");
    line.setAttribute("stroke-width", "12");
    line.setAttribute("stroke-linecap", "round");
    line.setAttribute("marker-end", "url(#ah)");
    arrowsSvg.appendChild(line);
  }
}

function checkGameEnd() {
  if (resultRecorded) return;
  const isBot = mode === "bot";
  const opp = isBot ? activeBot.name : mode === "online" ? "Adversaire en ligne" : "Local";
  if (game.in_checkmate()) {
    resultRecorded = true;
    const winner = game.turn() === "w" ? "b" : "w";
    if (mode === "online" && role) recordResult(winner === role ? "win" : "loss", opp, false);
    else recordResult(winner === "w" ? "win" : "loss", opp, isBot);
  } else if (game.in_draw()) {
    resultRecorded = true;
    recordResult("draw", opp, isBot);
  }
}

function draw() {
  board.innerHTML = "";
  const a = game.board();
  const rows = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const cols = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];

  rows.forEach((r, ri) => cols.forEach((c, ci) => {
    const piece = a[r][c], sq = "abcdefgh"[c] + (8 - r);
    const s = document.createElement("div");
    const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
    s.className = "sq " + ((r + c) % 2 ? "dark" : "light")
      + (selected === sq ? " sel" : "") + (isLast ? " last-move" : "");
    if (ci === 0) s.innerHTML += `<span class="coord coord-r">${8-r}</span>`;
    if (ri === 7) s.innerHTML += `<span class="coord coord-c">${"abcdefgh"[c]}</span>`;
    if (piece) s.innerHTML += `<span class="piece">${glyph[piece.color][piece.type]}</span>`;
    if (!devMode && selected && game.moves({ square: selected, verbose: true }).some(m => m.to === sq)) {
      s.classList.add("hint");
    }
    s.onclick = () => onSquareClick(sq);
    s.oncontextmenu = e => e.preventDefault();
    s.onmousedown = e => { if (e.button === 2) arrowStart = sq; };
    s.onmouseup = e => {
      if (e.button === 2 && arrowStart && arrowStart !== sq) { arrows.push([arrowStart, sq]); drawArrows(); }
      arrowStart = null;
    };
    board.appendChild(s);
  }));

  let msg = forcedResult ? forcedResult
    : (baseTime > 0 && timeW === 0) ? "Temps écoulé ! Noirs gagnent."
    : (baseTime > 0 && timeB === 0) ? "Temps écoulé ! Blancs gagnent."
    : game.in_checkmate() ? "Échec et mat ! " + (game.turn() === "w" ? "Noirs" : "Blancs") + " gagnent."
    : game.in_draw() ? "Partie nulle."
    : (game.turn() === "w" ? "Aux blancs" : "Aux noirs") + (game.in_check() ? " — ÉCHEC !" : "");
  $("status").textContent = msg + (mode === "online" && role ? (game.turn() === role ? " · À toi" : " · À ton pote") : "");

  const hist = game.history();
  if (!hist.length) $("history").textContent = "Aucun coup joué.";
  else {
    let lines = [];
    for (let i = 0; i < hist.length; i += 2) lines.push(`${i/2 + 1}. ${hist[i]} ${hist[i+1] || ""}`);
    $("history").textContent = lines.join("   ");
    $("history").scrollTop = $("history").scrollHeight;
  }
  updateClocks(); drawArrows(); refreshDevPieceList(); checkGameEnd();
}

function canMoveNow() {
  if (forcedResult || game.game_over() || (baseTime > 0 && (timeW === 0 || timeB === 0))) return false;
  if (mode === "online") return role && game.turn() === role;
  if (mode === "bot") return game.turn() === "w";
  return true;
}

function maybeBotMove() {
  if (mode !== "bot" || game.turn() !== "b" || game.game_over() || forcedResult) return;
  setTimeout(() => {
    const chosen = window.pickBotMove(game, activeBot);
    if (!chosen) return;
    lastMove = game.move(chosen);
    fenHistory.push(game.fen());
    beep(chosen.captured ? 520 : 340, 0.08);
    draw();
  }, 350);
}

function onSquareClick(sq) {
  arrows = []; drawArrows();
  if (devMode) {
    devUsedThisGame = true;
    if (devMode === "del") {
      if (game.get(sq)) { game.remove(sq); fenHistory.push(game.fen()); sendState(); draw(); }
      return;
    }
    if (devMode === "place") {
      game.put({ color: $("dev-new-color").value, type: $("dev-new-type").value }, sq);
      fenHistory.push(game.fen()); sendState(); draw(); return;
    }
    if (devMode === "move") {
      if (selected) {
        if (selected !== sq && game.get(selected)) {
          const p = game.get(selected);
          game.remove(selected); game.put(p, sq);
          fenHistory.push(game.fen()); selected = null; sendState(); draw(); return;
        }
        selected = null; draw();
      } else if (game.get(sq)) { selected = sq; draw(); }
      return;
    }
    if (devMode === "swap") {
      if (selected) {
        if (selected !== sq) {
          const p1 = game.get(selected), p2 = game.get(sq);
          game.remove(selected); game.remove(sq);
          if (p1) game.put(p1, sq);
          if (p2) game.put(p2, selected);
          fenHistory.push(game.fen()); selected = null; sendState(); draw(); return;
        }
        selected = null; draw();
      } else if (game.get(sq)) { selected = sq; draw(); }
      return;
    }
  }

  if (!canMoveNow()) return;
  const piece = game.get(sq);
  if (selected) {
    const m = game.move({ from: selected, to: sq, promotion: "q" });
    if (m) {
      lastMove = m; selected = null; fenHistory.push(game.fen());
      beep(m.captured ? 580 : 440, 0.08);
      sendState(); draw(); maybeBotMove(); return;
    }
  }
  const myColor = mode === "online" ? role : game.turn();
  selected = (piece && piece.color === myColor) ? sq : null;
  draw();
}

function resetGame() {
  game.reset(); fenHistory = [game.fen()];
  baseTime = parseInt($("time-control").value, 10);
  timeW = baseTime; timeB = baseTime;
  clockFrozen = false; forcedResult = null;
  resultRecorded = false; devUsedThisGame = false;
  selected = null; lastMove = null; arrows = [];
  sendState(); draw();
}

$("game-mode").onchange = e => {
  mode = e.target.value;
  $("online-controls").style.display = mode === "online" ? "block" : "none";
  $("bot-quick-select").style.display = mode === "bot" ? "flex" : "none";
  $("name-b").textContent = mode === "bot" ? `${activeBot.name} (${activeBot.elo})` : "Noirs";
  if (mode !== "online") { role = ""; flipped = false; }
  draw();
};
$("time-control").onchange = () => resetGame();
$("theme").onchange = e => { document.body.className = e.target.value; };
$("flip").onclick = () => { flipped = !flipped; draw(); };
$("undo").onclick = () => {
  if (fenHistory.length <= 1) return;
  fenHistory.pop(); game.load(fenHistory[fenHistory.length - 1]);
  forcedResult = null; resultRecorded = false; selected = null;
  sendState(); draw();
};
$("reset").onclick = resetGame;
$("resign").onclick = () => {
  if (forcedResult || game.game_over()) return;
  forcedResult = "Abandon !";
  recordResult("loss", mode === "bot" ? activeBot.name : "Adversaire", mode === "bot");
  sendState(); draw();
};

/* --- PEERJS ONLINE --- */
$("host").onclick = () => {
  if (peer) peer.destroy();
  const pin = String(Math.floor(1000 + Math.random() * 9000));
  role = "w"; flipped = false;
  peer = new Peer(PREFIX + pin);
  peer.on("open", () => { $("code").textContent = pin; say(`Salon créé ! PIN : ${pin}.`); });
  peer.on("connection", c => { if (conn) conn.close(); conn = c; wire(); });
  peer.on("error", e => say("Erreur : " + e.type));
};
$("join").onclick = () => {
  const pin = $("room").value.trim();
  if (!/^\d{4}$/.test(pin)) return say("Entre un PIN valide à 4 chiffres.");
  if (peer) peer.destroy();
  role = "b"; flipped = true;
  peer = new Peer();
  peer.on("open", () => { conn = peer.connect(PREFIX + pin); wire(); });
  peer.on("error", e => say("Connexion impossible : " + e.type));
};
function wire() {
  conn.on("open", () => {
    say("Connecté ! La partie commence.");
    if (role === "w") sendState(); else conn.send({ hello: true });
  });
  conn.on("data", d => {
    if (d.chat) addChat(d.sender || "Pote", d.chat);
    if (d.fen) {
      game.load(d.fen);
      if (d.fenHistory) fenHistory = d.fenHistory;
      if (typeof d.timeW === "number") timeW = d.timeW;
      if (typeof d.timeB === "number") timeB = d.timeB;
      if (typeof d.clockFrozen === "boolean") clockFrozen = d.clockFrozen;
      forcedResult = d.forcedResult || null;
      selected = null; draw();
    }
  });
  conn.on("close", () => say("Connexion fermée."));
  draw();
}

function sendChat() {
  const txt = $("chat-input").value.trim();
  if (!txt) return;
  const u = getCurrentUser();
  const me = u ? u.name : "Moi";
  addChat(me, txt);
  if (conn && conn.open) conn.send({ chat: txt, sender: me });
  $("chat-input").value = "";
}
$("chat-send").onclick = sendChat;
$("chat-input").onkeydown = e => { if (e.key === "Enter") sendChat(); };

/* --- MODE DÉVELOPPEUR (CTRL + SHIFT + H + MOT DE PASSE) --- */
document.addEventListener("keydown", e => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "h") {
    e.preventDefault();
    if (!devUnlocked) {
      $("dev-auth-msg").textContent = "";
      $("dev-pass-input").value = "";
      $("dev-auth-modal").classList.add("open");
      return;
    }
    devOpen = !devOpen;
    $("dev-panel").style.display = devOpen ? "block" : "none";
    if (!devOpen) setDevMode(null);
  }
});
$("close-dev-auth").onclick = () => $("dev-auth-modal").classList.remove("open");
$("dev-auth-submit").onclick = () => {
  if (hashStr($("dev-pass-input").value) === DEV_PASS_HASH) {
    devUnlocked = true;
    devOpen = true;
    $("dev-auth-modal").classList.remove("open");
    $("dev-panel").style.display = "block";
    $("dev-info").textContent = "Mode développeur déverrouillé.";
  } else {
    $("dev-auth-msg").textContent = "Mot de passe incorrect.";
  }
};
function setDevMode(m) {
  devMode = devMode === m ? null : m;
  ["move","swap","place","del"].forEach(k => $("mode-"+k).classList.toggle("active", devMode === k));
  $("dev-info").textContent = devMode ? `Mode actif : ${devMode}` : "Sélectionne une action.";
  draw();
}
$("mode-move").onclick = () => setDevMode("move");
$("mode-swap").onclick = () => setDevMode("swap");
$("mode-place").onclick = () => setDevMode("place");
$("mode-del").onclick = () => setDevMode("del");

$("dev-apply-list").onclick = () => {
  const sq = $("dev-piece-list").value; if (!sq) return;
  devUsedThisGame = true;
  game.put({ color: $("dev-new-color").value, type: $("dev-new-type").value }, sq);
  fenHistory.push(game.fen()); sendState(); draw();
};
$("dev-del-list").onclick = () => {
  const sq = $("dev-piece-list").value; if (!sq) return;
  devUsedThisGame = true;
  game.remove(sq); fenHistory.push(game.fen()); sendState(); draw();
};
$("switch-turn").onclick = () => {
  devUsedThisGame = true;
  const parts = game.fen().split(" ");
  parts[1] = parts[1] === "w" ? "b" : "w";
  game.load(parts.join(" ")); fenHistory.push(game.fen()); sendState(); draw();
};
$("invert-colors").onclick = () => {
  devUsedThisGame = true;
  const a = game.board();
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = a[r][c]; if (!p) continue;
    game.put({ color: p.color === "w" ? "b" : "w", type: p.type }, "abcdefgh"[c] + (8 - r));
  }
  fenHistory.push(game.fen()); sendState(); draw();
};
$("queen-army").onclick = () => {
  devUsedThisGame = true;
  const turn = game.turn(), a = game.board();
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = a[r][c];
    if (p && p.color === turn && p.type === "p") game.put({ color: turn, type: "q" }, "abcdefgh"[c] + (8 - r));
  }
  fenHistory.push(game.fen()); sendState(); draw();
};
$("armageddon").onclick = () => {
  devUsedThisGame = true;
  const a = game.board();
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = a[r][c]; if (p && p.type !== "k") game.remove("abcdefgh"[c] + (8 - r));
  }
  fenHistory.push(game.fen()); sendState(); draw();
};
$("time-w-plus").onclick = () => { devUsedThisGame = true; timeW += 30; sendState(); updateClocks(); };
$("time-b-plus").onclick = () => { devUsedThisGame = true; timeB += 30; sendState(); updateClocks(); };
$("freeze-clock").onclick = () => {
  devUsedThisGame = true;
  clockFrozen = !clockFrozen;
  $("freeze-clock").classList.toggle("active", clockFrozen);
  sendState();
};
$("force-win-w").onclick = () => { devUsedThisGame = true; forcedResult = "Victoire des Blancs !"; recordResult("win", "Forcé", mode==="bot"); sendState(); draw(); };
$("force-win-b").onclick = () => { devUsedThisGame = true; forcedResult = "Victoire des Noirs !"; recordResult("loss", "Forcé", mode==="bot"); sendState(); draw(); };
$("force-draw").onclick = () => { devUsedThisGame = true; forcedResult = "Partie nulle !"; recordResult("draw", "Forcé", mode==="bot"); sendState(); draw(); };

/* --- PROBLÈMES TACTIQUES --- */
let pIdx = 0, pGame = new Chess(), pSelected = null, pSolved = new Set();
function loadPuzzle(i) {
  pIdx = (i + window.CHESS_PUZZLES.length) % window.CHESS_PUZZLES.length;
  const pz = window.CHESS_PUZZLES[pIdx];
  pGame.load(pz.fen); pSelected = null;
  $("puzzle-title").textContent = `Problème #${pz.id} — ${pz.title}`;
  $("puzzle-rating").textContent = `${pz.rating} Elo`;
  $("puzzle-theme").textContent = `Thème : ${pz.theme}`;
  $("puzzle-desc").textContent = pz.desc;
  $("puzzle-status").textContent = "À toi de jouer !";
  drawPuzzleBoard();
  renderPuzzleList();
}
function drawPuzzleBoard() {
  const pb = $("puzzle-board"); pb.innerHTML = "";
  const a = pGame.board();
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const piece = a[r][c], sq = "abcdefgh"[c] + (8 - r);
    const s = document.createElement("div");
    s.className = "sq " + ((r + c) % 2 ? "dark" : "light") + (pSelected === sq ? " sel" : "");
    if (c === 0) s.innerHTML += `<span class="coord coord-r">${8-r}</span>`;
    if (r === 7) s.innerHTML += `<span class="coord coord-c">${"abcdefgh"[c]}</span>`;
    if (piece) s.innerHTML += `<span class="piece">${glyph[piece.color][piece.type]}</span>`;
    s.onclick = () => onPuzzleClick(sq);
    pb.appendChild(s);
  }
}
function onPuzzleClick(sq) {
  const pz = window.CHESS_PUZZLES[pIdx];
  if (pSelected) {
    const m = pGame.move({ from: pSelected, to: sq, promotion: "q" });
    if (m) {
      const uci = m.from + m.to;
      if (pz.solution.includes(uci)) {
        pSolved.add(pz.id);
        $("puzzle-status").textContent = "✅ Bravo ! C'est le bon coup.";
        $("puzzle-progress").textContent = `Résolus : ${pSolved.size} / ${window.CHESS_PUZZLES.length}`;
        beep(660, 0.12);
      } else {
        $("puzzle-status").textContent = "❌ Pas le bon coup, essaie encore.";
        pGame.undo();
      }
      pSelected = null;
      drawPuzzleBoard();
      renderPuzzleList();
      return;
    }
  }
  const p = pGame.get(sq);
  pSelected = (p && p.color === pGame.turn()) ? sq : null;
  drawPuzzleBoard();
}
function renderPuzzleList() {
  $("puzzle-list").innerHTML = window.CHESS_PUZZLES.map((pz, i) =>
    `<button class="${i===pIdx ? '' : 'alt'} btn-sm" onclick="loadPuzzle(${i})">${pSolved.has(pz.id) ? '✓ ' : ''}#${pz.id}</button>`
  ).join("");
}
$("puzzle-hint").onclick = () => { $("puzzle-status").textContent = "💡 Indice : " + window.CHESS_PUZZLES[pIdx].hint; };
$("puzzle-reset").onclick = () => loadPuzzle(pIdx);
$("puzzle-next").onclick = () => loadPuzzle(pIdx + 1);

/* --- ENTRAÎNEUR --- */
$("coach-analyze-btn").onclick = () => { $("coach-report").innerHTML = window.analyzePosition(game); };
$("coach-lessons").innerHTML = window.COACH_LESSONS.map(l => `
  <div class="lesson-card">
    <div class="row between"><strong>${l.title}</strong><span class="elo-badge">${l.level}</span></div>
    <div class="small">${l.body}</div>
  </div>
`).join("");

/* --- INIT --- */
renderBots();
loadPuzzle(0);
updateAuthUI();
draw();
