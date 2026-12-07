const board = document.querySelector(".board");
const startGameBtn = document.querySelector(".btn-start");
const restartGameBtn = document.querySelector(".btn-restart");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const scoreElement = document.querySelector("#score");
const highScoreElement = document.querySelector("#high-score");
const timeElement = document.querySelector("#time");

// Board dimensions
const blockHeight = 50;
const blockWidth = 50;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

// Game variables
let intervalId = null;
let timerId = null;

let direction = "right";
let gameOver = false;

let score = 0;
let seconds = 0;

let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;

// Snake & food
const blocks = [];

const snake = [
    { x: 1, y: 3 }
];

let food = null;

// high score
highScoreElement.innerText = highScore;


// Generate board
function createBoard() {

    board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

    for (let row = 0; row < rows; row++) {

        for (let col = 0; col < cols; col++) {

            const block = document.createElement("div");

            block.classList.add("block");

            board.appendChild(block);

            blocks[`${row},${col}`] = block;
        }
    }
}


// Generate food
function generateFood() {

    const emptyBlocks = [];

    for (let row = 0; row < rows; row++) {

        for (let col = 0; col < cols; col++) {

            const occupied = snake.some(segment =>
                segment.x === row && segment.y === col
            );

            if (!occupied) {
                emptyBlocks.push({ x: row, y: col });
            }
        }
    }

    if (emptyBlocks.length === 0) {
        endGame();
        return;
    }

    const randomIndex = Math.floor(
        Math.random() * emptyBlocks.length
    );

    food = emptyBlocks[randomIndex];
}


// Render game
function render() {

    document.querySelectorAll(".block").forEach(block => {

        block.classList.remove("fill", "food");

    });

    snake.forEach(segment => {

        blocks[`${segment.x},${segment.y}`]
            .classList.add("fill");

    });

    if (food) {
        blocks[`${food.x},${food.y}`]
            .classList.add("food");

    }
}


//Updata
function updateScore() {
    score += 10;
    scoreElement.innerText = score;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem("snakeHighScore", highScore);
        highScoreElement.innerText = highScore;
    }
}


// Update timer
function updateTimer() {
    seconds++;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    timeElement.innerText =
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0");
}


// Move snake
function move() {
    if (gameOver) return;
    let head = { ...snake[0] };

    // Direction
    if (direction === "left") {
        head.y--;
    }
    else if (direction === "right") {
        head.y++;
    }
    else if (direction === "down") {
        head.x++;
    }
    else if (direction === "up") {
        head.x--;
    }


    if (
        head.x < 0 ||
        head.x >= rows ||
        head.y < 0 ||
        head.y >= cols
    ) {

        endGame();
        return;
    }


    const ateFood =
        head.x === food.x &&
        head.y === food.y;


    const bodyToCheck = ateFood
        ? snake
        : snake.slice(0, -1);

    const collision = bodyToCheck.some(segment =>

        segment.x === head.x &&
        segment.y === head.y

    );

    if (collision) {

        endGame();
        return;
    }


    snake.unshift(head);

    if (ateFood) {
        updateScore();
        generateFood();
        if (gameOver) return;
    }
    else {
        snake.pop();

    }
    render();
}

// Game over
function endGame() {
    if (gameOver) return;
    gameOver = true;
    clearInterval(intervalId);
    clearInterval(timerId);
    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
}


// Start game
function startGame() {
    if (intervalId !== null) return;
    gameOver = false;
    modal.style.display = "none";
    startGameModal.style.display = "flex";
    gameOverModal.style.display = "none";
    intervalId = setInterval(move, 200);
    timerId = setInterval(updateTimer, 1000);
}


// Reset game
function resetGame() {

    clearInterval(intervalId);
    clearInterval(timerId);

    intervalId = null;
    timerId = null;


    snake.length = 0;

    snake.push({ x: 1, y: 3 });


    direction = "right";

  
    score = 0;
    seconds = 0;

    scoreElement.innerText = score;
    timeElement.innerText = "00:00";

    gameOver = false;

    //new food
    generateFood();

    // Update 
    render();

    // Start again
    startGame();
}


// controls
addEventListener("keydown", (event) => {
    if (gameOver || intervalId === null) return;
    if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]
        .includes(event.key)
    ) {
        event.preventDefault();
    }
    if (event.key === "ArrowLeft" && direction !== "right") {
        direction = "left";
    }
    else if (event.key === "ArrowRight" && direction !== "left") {
        direction = "right";
    }
    else if (event.key === "ArrowUp" && direction !== "down") {
        direction = "up";
    }
    else if (event.key === "ArrowDown" && direction !== "up") {
        direction = "down";
    }
});

// Button events
startGameBtn.addEventListener("click", startGame);
restartGameBtn.addEventListener("click", resetGame);

// Initialize game
createBoard();
generateFood();
render();
