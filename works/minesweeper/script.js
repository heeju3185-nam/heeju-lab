// ================================
// 게임 설정
// ================================

const ROWS = 10;
const COLS = 10;
const MINES = 10;

let board = [];
let gameOver = false;
let gameStarted = false;
let flags = 0;
let time = 0;
let timerInterval;


// ================================
// HTML 요소 가져오기
// ================================

const gameBoard = document.getElementById("game-board");
const mineCount = document.getElementById("mine-count");
const timer = document.getElementById("timer");
const message = document.getElementById("message");
const restartButton = document.getElementById("restart-button");


// ================================
// 게임 시작
// ================================

function startGame() {

    board = [];
    gameOver = false;
    gameStarted = false;
    flags = 0;
    time = 0;

    clearInterval(timerInterval);

    timer.textContent = "0";
    mineCount.textContent = MINES;
    message.textContent = "";

    createBoard();
    placeMines();
    calculateNumbers();
    drawBoard();
}


// ================================
// 보드 만들기
// ================================

function createBoard() {

    for (let row = 0; row < ROWS; row++) {

        board[row] = [];

        for (let col = 0; col < COLS; col++) {

            board[row][col] = {
                mine: false,
                revealed: false,
                flagged: false,
                number: 0
            };
        }
    }
}


// ================================
// 지뢰 배치
// ================================

function placeMines() {

    let minesPlaced = 0;

    while (minesPlaced < MINES) {

        const row = Math.floor(Math.random() * ROWS);
        const col = Math.floor(Math.random() * COLS);

        if (!board[row][col].mine) {

            board[row][col].mine = true;
            minesPlaced++;
        }
    }
}


// ================================
// 주변 지뢰 개수 계산
// ================================

function calculateNumbers() {

    for (let row = 0; row < ROWS; row++) {

        for (let col = 0; col < COLS; col++) {

            if (board[row][col].mine) {
                continue;
            }

            let count = 0;

            for (let dr = -1; dr <= 1; dr++) {

                for (let dc = -1; dc <= 1; dc++) {

                    if (dr === 0 && dc === 0) {
                        continue;
                    }

                    const newRow = row + dr;
                    const newCol = col + dc;

                    if (
                        newRow >= 0 &&
                        newRow < ROWS &&
                        newCol >= 0 &&
                        newCol < COLS &&
                        board[newRow][newCol].mine
                    ) {
                        count++;
                    }
                }
            }

            board[row][col].number = count;
        }
    }
}


// ================================
// 화면에 보드 그리기
// ================================

function drawBoard() {

    gameBoard.innerHTML = "";

    for (let row = 0; row < ROWS; row++) {

        for (let col = 0; col < COLS; col++) {

            const cell = document.createElement("div");

            cell.classList.add("cell");

            const data = board[row][col];

            if (data.revealed) {

                cell.classList.add("revealed");

                if (data.mine) {

                    cell.classList.add("mine");
                    cell.textContent = "💣";

                } else if (data.number > 0) {

                    cell.textContent = data.number;
                    cell.classList.add(`number-${data.number}`);
                }

            } else if (data.flagged) {

                cell.classList.add("flag");
                cell.textContent = "🚩";
            }

            // 왼쪽 클릭
            cell.addEventListener("click", () => {

                revealCell(row, col);

            });

            // 오른쪽 클릭
            cell.addEventListener("contextmenu", (event) => {

                event.preventDefault();

                toggleFlag(row, col);

            });

            gameBoard.appendChild(cell);
        }
    }
}


// ================================
// 칸 열기
// ================================

function revealCell(row, col) {

    if (gameOver) {
        return;
    }

    const cell = board[row][col];

    if (cell.revealed || cell.flagged) {
        return;
    }

    // 첫 클릭하면 타이머 시작
    if (!gameStarted) {

        gameStarted = true;

        timerInterval = setInterval(() => {

            time++;
            timer.textContent = time;

        }, 1000);
    }

    cell.revealed = true;

    // 지뢰를 밟았다면 게임 종료
    if (cell.mine) {

        gameOver = true;

        clearInterval(timerInterval);

        revealAllMines();

        message.textContent = "💥 지뢰를 밟았습니다!";

        drawBoard();

        return;
    }

    // 주변에 지뢰가 없으면 자동으로 열기
    if (cell.number === 0) {

        revealEmptyCells(row, col);
    }

    drawBoard();

    checkWin();
}


// ================================
// 빈 공간 주변 자동 열기
// ================================

function revealEmptyCells(row, col) {

    for (let dr = -1; dr <= 1; dr++) {

        for (let dc = -1; dc <= 1; dc++) {

            const newRow = row + dr;
            const newCol = col + dc;

            if (
                newRow < 0 ||
                newRow >= ROWS ||
                newCol < 0 ||
                newCol >= COLS
            ) {
                continue;
            }

            const cell = board[newRow][newCol];

            if (
                !cell.revealed &&
                !cell.flagged &&
                !cell.mine
            ) {

                cell.revealed = true;

                if (cell.number === 0) {

                    revealEmptyCells(newRow, newCol);
                }
            }
        }
    }
}


// ================================
// 깃발 설치 / 제거
// ================================

function toggleFlag(row, col) {

    if (gameOver) {
        return;
    }

    const cell = board[row][col];

    if (cell.revealed) {
        return;
    }

    if (!cell.flagged) {

        if (flags >= MINES) {
            return;
        }

        cell.flagged = true;
        flags++;

    } else {

        cell.flagged = false;
        flags--;
    }

    mineCount.textContent = MINES - flags;

    drawBoard();
}


// ================================
// 모든 지뢰 보여주기
// ================================

function revealAllMines() {

    for (let row = 0; row < ROWS; row++) {

        for (let col = 0; col < COLS; col++) {

            if (board[row][col].mine) {

                board[row][col].revealed = true;
            }
        }
    }
}


// ================================
// 승리 확인
// ================================

function checkWin() {

    let revealedSafeCells = 0;
    const totalSafeCells = ROWS * COLS - MINES;

    for (let row = 0; row < ROWS; row++) {

        for (let col = 0; col < COLS; col++) {

            if (
                board[row][col].revealed &&
                !board[row][col].mine
            ) {

                revealedSafeCells++;
            }
        }
    }

    if (revealedSafeCells === totalSafeCells) {

        gameOver = true;

        clearInterval(timerInterval);

        message.textContent = "🎉 성공! 모든 지뢰를 찾았습니다!";

        // 남은 지뢰에 자동으로 깃발 표시
        for (let row = 0; row < ROWS; row++) {

            for (let col = 0; col < COLS; col++) {

                if (board[row][col].mine) {

                    board[row][col].flagged = true;
                }
            }
        }

        mineCount.textContent = "0";

        drawBoard();
    }
}


// ================================
// 다시 시작 버튼
// ================================

restartButton.addEventListener("click", startGame);


// ================================
// 최초 게임 실행
// ================================

startGame();