// Frogger Game - P5.js Implementation

let frog;
let cars = [];
let logs = [];
let turtles = [];
let gameState = 'playing'; // 'playing', 'win', 'lose'
let lives = 3;
let score = 0;
let timer = 60; // seconds
let lastTime = 0;

// Asset variables
let frogImg, carImg, logImg, turtleImg, backgroundImg;

// Game dimensions
const CELL_SIZE = 30;
const ROWS = 14;
const COLS = 13;
const CANVAS_WIDTH = COLS * CELL_SIZE;
const CANVAS_HEIGHT = ROWS * CELL_SIZE;


function preload() {
    // Load assets
    frogImg = loadImage('assets/frog.png');
    carImg = loadImage('assets/cars/car1.png');
    logImg = loadImage('assets/logs/log.png');
    turtleImg = loadImage('assets/logs/turtle.png');
    backgroundImg = loadImage('assets/background.png');
}

function setup() {
    createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
    initGame();
}

function initGame() {
    // Initialize frog at starting position
    frog = new Frog();

    // Initialize traffic lanes (rows 1-5)
    cars = [];
    const carSpeeds = [1, -1.5, 2, -2];
    const carCounts = [2, 3, 2, 1];

    for (let lane = 0; lane < 5; lane++) {
        const row = lane + 7;
        const speed = carSpeeds[lane];
        const count = carCounts[lane];

        for (let i = 0; i < count; i++) {
            const x = (i * CANVAS_WIDTH) / count;
            cars.push(new Car(x, row * CELL_SIZE, speed, lane));
        }
    }

    // Initialize river obstacles (rows 7-11)
    logs = [];
    turtles = [];
    // Logs on rows 7, 9, 11
    const logRows = [2, 4];
    const logSpeeds = [1, -1.5];

    logRows.forEach((row, idx) => {
        const speed = logSpeeds[idx];
        const count = 3;
        for (let i = 0; i < count; i++) {
            const x = (i * CANVAS_WIDTH) / count;
            const width = random(80, 160);
            logs.push(new Log(x, row * CELL_SIZE, width, speed));
        }
    });
    const turtleRows = [3, 5];
    const turtleSpeeds = [-0.8, 1.2];

    turtleRows.forEach((row, idx) => {
        const speed = turtleSpeeds[idx];
        const count = 4;
        for (let i = 0; i < count; i++) {
            const x = (i * CANVAS_WIDTH) / count;
            turtles.push(new Turtle(x, row * CELL_SIZE, speed));
        }
    });

    gameState = 'playing';
    score = 0;
    lives = 3;
    timer = 60;
    lastTime = millis();
}

function draw() {
    // Draw background
    image(backgroundImg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (gameState === 'playing') {
        // Update timer
        if (millis() - lastTime > 1000) {
            timer--;
            lastTime = millis();
            if (timer <= 0) {
                lives--;
                if (lives <= 0) {
                    gameState = 'lose';
                } else {
                    frog.reset();
                    timer = 60;
                }
            }
        }

        // Update and display cars
        for (let car of cars) {
            car.update();
            car.display();
        }

        // Update and display logs
        for (let log of logs) {
            log.update();
            log.display();
        }

        // Update and display frog
        frog.update();
        frog.display();

        // Check collisions
        checkCollisions();

        // Check win condition
        if (frog.row === 0) {
            score += 100 + timer * 10;
            frog.reset();
            timer = 60;
        }
    }

    // Display UI
    displayUI();

    // Display game over or win screen
    if (gameState === 'lose') {
        displayGameOver();
    }
}

function checkCollisions() {
    const frogRow = floor(frog.y / CELL_SIZE);

    for (let car of cars) {
        if (car.hits(frog)) {
            lives--;
            if (lives <= 0) {
                gameState = 'lose';
            } else {
                frog.reset();
                timer = 60;
            }
            return;
        }
    }

    // Check if in river area (rows 1-6)
    if (frogRow >= 1 && frogRow <= 6) {
        let onPlatform = false;

        // Check logs
        for (let log of logs) {
            if (log.supports(frog)) {
                onPlatform = true;
                frog.x += log.speed; // Move with the log
                break;
            }
        }

        // If not on platform, frog drowns
        if (!onPlatform) {
            lives--;
            if (lives <= 0) {
                gameState = 'lose';
            } else {
                frog.reset();
                timer = 60;
            }
        }
    }

    // Check boundaries
    if (frog.x < 0 || frog.x > CANVAS_WIDTH - CELL_SIZE) {
        lives--;
        if (lives <= 0) {
            gameState = 'lose';
        } else {
            frog.reset();
            timer = 60;
        }
    }
}

function displayUI() {
    fill(255);
    textSize(16);
    textAlign(LEFT);
    text(`Lives: ${lives}`, 10, 20);
    text(`Score: ${score}`, 10, 40);
    text(`Time: ${timer}`, CANVAS_WIDTH - 80, 20);
}

function displayGameOver() {
    fill(0, 0, 0, 200);
    rect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    fill(255);
    textSize(32);
    textAlign(CENTER);
    text('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
    textSize(20);
    text(`Final Score: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
    text('Press R to Restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60);
}

function keyPressed() {
    if (gameState === 'playing') {
        if (keyCode === UP_ARROW) {
            frog.move(0, -1);
            score += 10;
        } else if (keyCode === DOWN_ARROW) {
            frog.move(0, 1);
        } else if (keyCode === LEFT_ARROW) {
            frog.move(-1, 0);
        } else if (keyCode === RIGHT_ARROW) {
            frog.move(1, 0);
        }
    }

    if (key === 'r' || key === 'R') {
        initGame();
    }
}

// Frog class
class Frog {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = (COLS / 2 | 0) * CELL_SIZE;
        this.y = (ROWS - 1) * CELL_SIZE;
        this.row = ROWS - 1;
    }

    move(dx, dy) {
        const newX = this.x + dx * CELL_SIZE;
        const newY = this.y + dy * CELL_SIZE;

        if (newX >= 0 && newX < CANVAS_WIDTH && newY >= 0 && newY < CANVAS_HEIGHT) {
            this.x = newX;
            this.y = newY;
            this.row = floor(this.y / CELL_SIZE);
        }
    }

    update() {
        // Constrain to canvas
        this.x = constrain(this.x, 0, CANVAS_WIDTH - CELL_SIZE);
    }

    display() {
        image(frogImg, this.x, this.y, CELL_SIZE, CELL_SIZE);
    }
}

// Car class
class Car {
    constructor(x, y, speed, lane) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.lane = lane;
        this.width = CELL_SIZE * 2;
        this.height = CELL_SIZE * 0.8;
    }

    update() {
        this.x += this.speed;

        // Wrap around
        if (this.speed > 0 && this.x > CANVAS_WIDTH) {
            this.x = -this.width;
        } else if (this.speed < 0 && this.x < -this.width) {
            this.x = CANVAS_WIDTH;
        }
    }

    display() {
        push();
        translate(this.x + this.width / 2, this.y + this.height / 2);
        if (this.speed < 0) {
            scale(-1, 1);
        }
        imageMode(CENTER);
        image(carImg, 0, 0, this.width, this.height);
        pop();
    }

    hits(frog) {
        return (
            frog.x < this.x + this.width &&
            frog.x + CELL_SIZE > this.x &&
            frog.y < this.y + this.height &&
            frog.y + CELL_SIZE > this.y
        );
    }
}

// Log class
class Log {
    constructor(x, y, width, speed) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = CELL_SIZE * 0.6;
        this.speed = speed;
    }

    update() {
        this.x += this.speed;

        // Wrap around
        if (this.speed > 0 && this.x > CANVAS_WIDTH) {
            this.x = -this.width;
        } else if (this.speed < 0 && this.x < -this.width) {
            this.x = CANVAS_WIDTH;
        }
    }

    display() {
        push();
        imageMode(CORNER);
        // Tile the log image
        for (let i = 0; i < this.width; i += CELL_SIZE) {
            image(logImg, this.x + i, this.y, min(CELL_SIZE, this.width - i), this.height);
        }
        pop();
    }

    supports(frog) {
        return (
            frog.x + CELL_SIZE / 2 > this.x &&
            frog.x + CELL_SIZE / 2 < this.x + this.width &&
            abs(frog.y - this.y) < CELL_SIZE / 2
        );
    }
}

// Turtle class
class Turtle {
    constructor(x, y, speed) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.width = CELL_SIZE * 2;
        this.height = CELL_SIZE * 0.6;
    }

    update() {
        this.x += this.speed;

        // Wrap around
        if (this.speed > 0 && this.x > CANVAS_WIDTH) {
            this.x = -this.width;
        } else if (this.speed < 0 && this.x < -this.width) {
            this.x = CANVAS_WIDTH;
        }
    }

    display() {
        image(turtleImg, this.x, this.y, this.width, this.height);
    }
    supports(frog) {
        return (
            frog.x + CELL_SIZE / 2 > this.x &&
            frog.x + CELL_SIZE / 2 < this.x + this.width &&
            abs(frog.y - this.y) < CELL_SIZE / 2
        );
    }
}