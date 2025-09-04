const gameBoard = document.querySelector("#gameBoard");
const context = gameBoard.getContext("2d");
const scoreText = document.querySelector("#scoreText");
const resetButton = document.querySelector("#resetButton");
const gameWidth = gameBoard.width;
const gameHeight = gameBoard.height;
const boardBackground = "white";
const paddle1Color = "blue";
const paddle2Color = "red";
const paddleBorder = "black";
const ballColor = "yellow";
const ballBorderColor = "black";
const ballRadius = 12.5;
const paddleSpeed = 75;
const muteButton = document.getElementById("muteButton");
const muteIcon = muteButton.querySelector("i");

let isMuted = false;
let intervalID;
let ballSpeed = 1;
let ballX = gameWidth / 2;
let ballY = gameHeight / 2;
let ballXDirection = 0;
let ballYDirection = 0;
let player1Score = 0;
let player2Score = 0;
let paddle1 = {
    width: 25,
    height: 100,
    x: 0,
    y: 0
};
let paddle2 = {
    width: 25,
    height: 100,
    x: gameWidth - 25,
    y: gameHeight - 100
};

window.addEventListener("keydown", changeDirection);
window.addEventListener("click", unlockAudio, {once: true});
window.addEventListener("keydown", unlockAudio, {once: true});
resetButton.addEventListener("click", resetGame);
muteButton.addEventListener("click", () => {
    isMuted = !isMuted;

    if(isMuted == true) {
        muteIcon.classList.replace("fa-volume-high", "fa-volume-xmark");
    } else {
        muteIcon.classList.replace("fa-volume-xmark", "fa-volume-high");
    }
});
gameStart();

/* All Functions */
function gameStart() {
    createBall();
    nextTick();
};

function nextTick() {
    intervalID = setTimeout(() => {
        clearBoard();
        drawPaddles();
        moveBall();
        drawBall(ballX, ballY);
        checkCollision();
        nextTick();
    }, 10)
};

function clearBoard() {
    context.fillStyle = "rgba(255, 255, 255, 0.2)";
    context.fillRect(0, 0, gameWidth, gameHeight);
};

function drawPaddles() {
    context.strokeStyle = paddleBorder;

    context.fillStyle = paddle1Color;
    context.fillRect(paddle1.x, paddle1.y, paddle1.width, paddle1.height);
    context.strokeRect(paddle1.x, paddle1.y, paddle1.width, paddle1.height);

    context.fillStyle = paddle2Color;
    context.fillRect(paddle2.x, paddle2.y, paddle2.width, paddle2.height);
    context.strokeRect(paddle2.x, paddle2.y, paddle2.width, paddle2.height);
};

function createBall() {
    ballSpeed = 1;

    if(Math.round(Math.random()) == 1) { // 0 or 1
        ballXDirection = 1;
    } else {
        ballXDirection = -1;
    }

    if(Math.round(Math.random()) == 1) { // 0 or 1
        ballYDirection = Math.random() * 1;
    } else {
        ballYDirection = Math.random() * -1;
    }

    ballX = gameWidth / 2;
    ballY = gameHeight / 2;

    drawBall(ballX, ballY);
};

function moveBall() {
    ballX = ballX + (ballSpeed * ballXDirection);
    ballY = ballY + (ballSpeed * ballYDirection);
};

function drawBall(ballX, ballY) {
    context.strokeStyle = ballBorderColor;
    context.lineWidth = 2;

    context.shadowColor = "yellow";
    context.shadowBlur = 15;

    context.fillStyle = ballColor;
    context.beginPath();
    context.arc(ballX, ballY, ballRadius, 0, 2 * Math.PI);
    context.stroke();
    context.fill();

    // Reset shadow so paddles/other elements don’t glow
    context.shadowBlur = 0;
};

function checkCollision() {
    if(ballY <= 0 + ballRadius) { // the X and Y coordinates of the ball is at the center of the ball, which is why we're adding ballRadius
        ballYDirection = ballYDirection * -1;
    }

    if(ballY >= gameHeight - ballRadius) {
        ballYDirection = ballYDirection * -1;
    }

    if(ballX <= 0) {
        player1Score = player1Score + 1;
        updateScore();
        createBall();
        return;
    }

    if(ballX >= gameWidth) {
        player2Score = player2Score + 1;
        updateScore();
        createBall();
        return;
    }

    if(ballX <= (paddle1.x + paddle1.width + ballRadius)) {
        if((ballY > paddle1.y) && (ballY < paddle1.y + paddle1.height)) {
            ballX = (paddle1.x + paddle1.width) + ballRadius; // if ball gets stuck
            ballXDirection = ballXDirection * -1;
            ballSpeed = ballSpeed * 1.2;
            playSound("audio/paddle-hitsound.mp3", 1);
        }
    }

    if(ballX >= (paddle2.x - ballRadius)) {
        if((ballY > paddle2.y) && (ballY < paddle2.y + paddle2.height)) {
            ballX = paddle2.x - ballRadius; // if ball gets stuck
            ballXDirection = ballXDirection * -1;
            ballSpeed = ballSpeed * 1.2;
            playSound("audio/paddle-hitsound.mp3", 1);
        }
    }
};

function changeDirection(event) {
    const keyPressed = event.keyCode;
    const paddle1Up = 87; // W key
    const paddle1Down = 83; // S key
    const paddle2Up = 38; // Up Arrow Key
    const paddle2Down = 40; // Down Arrow Key

    switch(keyPressed) {
        case(paddle1Up):
            if(paddle1.y > 0) {
                paddle1.y = paddle1.y - paddleSpeed;
            }
            break;
        case(paddle1Down):
            if(paddle1.y < (gameHeight - paddle1.height)) {
                paddle1.y = paddle1.y + paddleSpeed;
            }
            break;

        case(paddle2Up):
            if(paddle2.y > 0) {
                paddle2.y = paddle2.y - paddleSpeed;
            }
            break;

        case(paddle2Down):
            if(paddle2.y < (gameHeight - paddle2.height)) {
                paddle2.y = paddle2.y + paddleSpeed;
            }
            break;
    }
};

function updateScore() {
    scoreText.textContent = `${player1Score}:${player2Score}`;
};

function resetGame() {
    player1Score = 0;
    player2Score = 0;
    
    paddle1 = {
        width: 25,
        height: 100,
        x: 0,
        y: 0
        };
    paddle2 = {
        width: 25,
        height: 100,
        x: gameWidth - 25,
        y: gameHeight - 100
    };

    ballSpeed = 1;
    ballX = 0;
    ballY = 0;
    ballXDirection = 0;
    ballYDirection = 0;
    updateScore();
    clearInterval(intervalID);
    gameStart();
};

function playSound(src, volume = 1.0) {
    if(isMuted == true) {
        return;
    }

    const sound = new Audio(src);
    sound.volume = volume;
    sound.play();
}

function unlockAudio() {
    const silent = new Audio();
    silent.play().catch(() => {});
}