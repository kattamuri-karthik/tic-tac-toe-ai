document.addEventListener("DOMContentLoaded", () => {

const HUMAN = "X";
const AI = "O";
const EMPTY = "";

let board = new Array(27).fill(EMPTY);
let currentPlayer = HUMAN;
let gameOver = false;
let mode = "AI";

let humanScore = 0;
let aiScore = 0;
let level = 1;
let maxDepth = 1;

let time = 0;
let timer;

/* -------- WIN PATTERNS -------- */
const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [9,10,11],[12,13,14],[15,16,17],
    [18,19,20],[21,22,23],[24,25,26],
    [0,9,18],[1,10,19],[2,11,20],
    [0,13,26],[2,13,24],[6,13,20],[8,13,18]
];

/* -------- INIT BOARD -------- */
function initBoard() {
    const b = document.getElementById("board");
    b.innerHTML = "";
    for (let i = 0; i < 27; i++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.onclick = () => makeMove(i);
        b.appendChild(cell);
    }
}

/* -------- TIMER -------- */
function startTimer() {
    clearInterval(timer);
    time = 0;
    document.getElementById("time").innerText = time;
    timer = setInterval(() => {
        time++;
        document.getElementById("time").innerText = time;
    }, 1000);
}

/* -------- LEVEL SETTINGS -------- */
function updateLevel() {
    if (level <= 2) maxDepth = 1;
    else if (level <= 4) maxDepth = 2;
    else if (level <= 6) maxDepth = 3;
    else maxDepth = Math.min(6, level);
    document.getElementById("level").innerText = level;
}

/* -------- GAME MOVE -------- */
function makeMove(i) {
    if (board[i] !== EMPTY || gameOver) return;
    if (mode === "AI" && currentPlayer !== HUMAN) return;

    placeMove(i);

    if (mode === "AI" && !gameOver) {
        currentPlayer = AI;
        document.getElementById("status").innerText = "AI thinking (5 sec)...";
        setTimeout(aiMove, 5000);
    }
}

/* -------- PLACE MOVE -------- */
function placeMove(i) {
    board[i] = currentPlayer;
    logMove(currentPlayer, i);
    updateBoard();

    if (checkWinner(currentPlayer)) {
        endGame(currentPlayer);
        return;
    }

    if (mode === "FRIEND") {
        currentPlayer = currentPlayer === HUMAN ? AI : HUMAN;
    }
}

/* -------- AI MOVE -------- */
function aiMove() {
    if (gameOver) return;

    let move;
    if (level <= 2) {
        const empty = board.map((v,i)=>v===EMPTY?i:null).filter(v=>v!==null);
        move = empty[Math.floor(Math.random()*empty.length)];
    } else {
        move = bestMove();
    }

    currentPlayer = AI;
    placeMove(move);
    currentPlayer = HUMAN;
    document.getElementById("status").innerText = "Your turn (X)";
}

/* -------- MINIMAX -------- */
function bestMove() {
    let bestScore = -Infinity;
    let move = null;

    for (let i = 0; i < 27; i++) {
        if (board[i] === EMPTY) {
            board[i] = AI;
            let score = minimax(maxDepth, false);
            board[i] = EMPTY;
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(depth, isMax) {
    if (checkWinner(AI)) return 10 + depth;
    if (checkWinner(HUMAN)) return -10 - depth;
    if (depth === 0) return 0;

    if (isMax) {
        let best = -Infinity;
        for (let i = 0; i < 27; i++) {
            if (board[i] === EMPTY) {
                board[i] = AI;
                best = Math.max(best, minimax(depth-1, false));
                board[i] = EMPTY;
            }
        }
        return best;
    } else {
        let best = Infinity;
        for (let i = 0; i < 27; i++) {
            if (board[i] === EMPTY) {
                board[i] = HUMAN;
                best = Math.min(best, minimax(depth-1, true));
                board[i] = EMPTY;
            }
        }
        return best;
    }
}

/* -------- WIN / END -------- */
function checkWinner(p) {
    return wins.some(w => w.every(i => board[i] === p));
}

function endGame(winner) {
    gameOver = true;
    clearInterval(timer);

    if (winner === HUMAN) {
        humanScore += level;
        level++;
    } else {
        aiScore++;
    }

    updateLevel();
    saveScore(`${winner} won in ${time}s (Level ${level})`);

    document.getElementById("humanScore").innerText = humanScore;
    document.getElementById("aiScore").innerText = aiScore;
    document.getElementById("status").innerText = winner + " Wins!";

    highlightWin(winner);
}

/* -------- UI -------- */
function updateBoard() {
    document.querySelectorAll(".cell").forEach((c,i)=>{
        c.innerText = board[i];
        c.className = "cell " + board[i];
    });
}

function highlightWin(p) {
    wins.forEach(w=>{
        if (w.every(i=>board[i]===p)) {
            w.forEach(i=>{
                document.querySelectorAll(".cell")[i].classList.add("sparkle");
            });
        }
    });
}

/* -------- HISTORY -------- */
function logMove(p,i) {
    const li = document.createElement("li");
    li.innerText = `${p} → Cell ${i}`;
    document.getElementById("historyList").appendChild(li);
}

function saveScore(text) {
    const h = JSON.parse(localStorage.getItem("scoreHistory")) || [];
    h.push(text);
    localStorage.setItem("scoreHistory", JSON.stringify(h));
    loadScoreHistory();
}

function loadScoreHistory() {
    const h = JSON.parse(localStorage.getItem("scoreHistory")) || [];
    const ul = document.getElementById("scoreHistory");
    ul.innerHTML = "";
    h.forEach(x=>{
        const li = document.createElement("li");
        li.innerText = x;
        ul.appendChild(li);
    });
}

/* -------- HELP -------- */
window.getHint = function() {
    if (gameOver) return;
    const move = bestMove();
    if (move !== null) {
        const cell = document.querySelectorAll(".cell")[move];
        cell.style.boxShadow = "0 0 30px lime";
        setTimeout(()=>cell.style.boxShadow="",1500);
    }
};

/* -------- RESET & MODE -------- */
window.resetGame = function() {
    board.fill(EMPTY);
    gameOver = false;
    currentPlayer = HUMAN;
    document.getElementById("historyList").innerHTML = "";
    updateBoard();
    startTimer();
};

window.setMode = function(m) {
    mode = m;
    resetGame();
};

/* -------- START -------- */
initBoard();
loadScoreHistory();
updateLevel();
resetGame();

});
