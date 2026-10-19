// making a game with p5.js

//text Holders
let countdownDiv;
let edgeClip = false;

let maxTime = 30;
let Timeleft = maxTime;

let itImageHolder;
let ItImage = "Assets/EvilFace.png";

let tagTimer = 0;
let tagDowntime = 1000; // 1 second

let Width = 0;
let Height = 0;

let playerSpace = 100;

let players = [];
let playerAmount = 2;

let ItPlayer = Math.floor(Math.random() * playerAmount) + 1;;

let playerInfo;

const DECELERATION = 0.1;
const MAX_SPEED = 5;
const MAXIT_SPEED = 5.5;
const STARTING_SPEED = 0.4;
const STARTING_RADIUS = 50;



class Player {
  constructor(x, y, radius, color, Left, Right, Up, Down, speed, Number) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.color = color;
    this.Left = Left;
    this.Right = Right;
    this.Up = Up;
    this.Down = Down;
    this.OriginalSpeed = speed;
    this.speed = speed;
    this.velocity = [0, 0];
    this.Number = Number;
    this.max_speed = MAX_SPEED;
  }

  ItCheck() {
    if (this.Number === ItPlayer) {
      if (millis() < tagTimer) {
        this.color = "grey";
      }
      else {
        this.color = color(...playerInfo[`Ply${this.Number}`].color);
      }

      this.max_speed = MAXIT_SPEED;
    }
    else {
      this.color = color(...playerInfo[`Ply${this.Number}`].color);
      this.max_speed = MAX_SPEED;
    }

    //check if the player is touching the other player
    //add a small timer so that the player doesn't get tagged multiple times in a row
    for (let player of players) {
      if (millis() < tagTimer && tagTimer !== 0) {
        return;
      }
      for (let player of players) {
        if (this.Number !== player.Number) {
          let distance = dist(this.x, this.y, player.x, player.y);
          if (distance < this.radius + player.radius) {
            if (this.Number === ItPlayer) {
              ItPlayer = player.Number;
              tagTimer = millis() + tagDowntime;
            }
          }
        }
      }
    }
  }

  create() {
    fill(this.color);
    ellipse(this.x, this.y, this.radius * 2);
  }

  update() {

    //if going diagonally, reduce speed by 1/sqrt(2)

    //if edge clipping is not enabled, then the player should not be able to move outside of the canvas
    if (!edgeClip) {
      this.x = constrain(this.x, this.radius, width - this.radius);
      this.y = constrain(this.y, this.radius, height - this.radius);
    }

    if ((keyIsDown(this.Left) || keyIsDown(this.Right)) && (keyIsDown(this.Up) || keyIsDown(this.Down))) {
      this.speed = this.OriginalSpeed / Math.sqrt(2);
    }
    else {
      this.speed = this.OriginalSpeed;
    }

    if (!(keyIsDown(this.Left) && keyIsDown(this.Right)) && Math.abs(this.velocity[0]) < this.max_speed) {
      if (keyIsDown(this.Left)) {
        this.velocity[0] += -this.speed;
      }
      if (keyIsDown(this.Right)) {
        this.velocity[0] += this.speed;
      }
    }

    if (!(keyIsDown(this.Up) && keyIsDown(this.Down)) && Math.abs(this.velocity[1]) < this.max_speed) {
      if (keyIsDown(this.Up)) {
        this.velocity[1] += -this.speed;
      }
      if (keyIsDown(this.Down)) {
        this.velocity[1] += this.speed;
      }
    }

    this.x += this.velocity[0];
    this.y += this.velocity[1];

    if (this.velocity[0] > 0) {
      this.velocity[0] -= DECELERATION;
    } 
    else if (this.velocity[0] < 0) {
      this.velocity[0] += DECELERATION;
    }

    if (this.velocity[1] > 0) {
      this.velocity[1] -= DECELERATION;
    }
    else if (this.velocity[1] < 0) {
      this.velocity[1] += DECELERATION;
    }
  }

  edgeClip() {
    if (edgeClip) {
      if (this.x + this.radius < 0) {
        this.x = width + this.radius;
      }
      else if (this.x - this.radius > width) {
        this.x = 0 - this.radius;
      }

      if (this.y + this.radius < 0) {
        this.y = height + this.radius;
      }
      else if (this.y - this.radius > height) {
        this.y = 0 - this.radius;
      }
    }
  }
}

function createItImage() {
  itImageHolder = createImg(ItImage, "is it");
  itImageHolder.size(STARTING_RADIUS * 1.5, STARTING_RADIUS * 1.5);
  itImageHolder.style("position", "absolute");
  itImageHolder.style("transform", "translate(-50%, -50%)");
  itImageHolder.style("z-index", "1");
  itImageHolder.position(width / 2, height / 2);
}

function updateItImage() {
  for (let player of players) {
    if (player.Number === ItPlayer) {
      itImageHolder.position(player.x, player.y);
    }
  }
}

function createCountdownDiv() {
  countdownDiv = createDiv("60");
  countdownDiv.style("position", "absolute");
  countdownDiv.style("transform", "translate(-50%, -50%)");
  countdownDiv.style("z-index", "1");

  countdownDiv.style("text-align", "center");
  countdownDiv.style("font-size", "50px");
  countdownDiv.style("color", "white");

  countdownDiv.position(Width / 2, 50);
};

function updateCountdown() {
  if (Timeleft >= -1) {
    Timeleft -= deltaTime / 1000;
    updateCountdownDiv(Math.ceil(Timeleft));
  }

  else {
    restartGame();
  }
}

function updateCountdownDiv(text) {
  countdownDiv.html(text);
}

function restartGame() {
  ItPlayer = Math.floor(Math.random() * playerAmount) + 1;
  Timeleft = maxTime;

  for (let i = 0; i < players.length; i++) {
    players[i].x = playerInfo[`Ply${i + 1}`].X;
    players[i].y = playerInfo[`Ply${i + 1}`].Y;
    players[i].velocity = [0, 0];
  }
}

async function setup() {
  createCanvas(windowWidth, windowHeight);

  
  Width = windowWidth;
  Height = windowHeight;
  
  createCountdownDiv();
  createItImage();

  playerInfo = {
    Ply1: {
      color: [0, 0, 255],
      Left: "a",
      Right: "d",
      Up: "w",
      Down: "s",
      X: playerSpace,
      Y: Height - playerSpace
    },
    Ply2: {
      color: [255, 0, 0],
      Left: "ArrowLeft",
      Right: "ArrowRight",
      Up: "ArrowUp",
      Down: "ArrowDown",
      X: Width - playerSpace,
      Y: playerSpace
    },
    Ply3: {
      color: [0, 255, 0],
      Left: "j",
      Right: "l",
      Up: "i",
      Down: "k",
      X: playerSpace,
      Y: playerSpace
    },
    Ply4: {
      color: [255, 255, 0],
      Left: "4",
      Right: "6",
      Up: "8",
      Down: "5",
      X: Width - playerSpace,
      Y: Height - playerSpace
    }
  };

  for (let i = 1; i <= playerAmount; i++) {
    let player = new Player(playerInfo[`Ply${i}`].X, playerInfo[`Ply${i}`].Y, STARTING_RADIUS, color(...playerInfo[`Ply${i}`].color), playerInfo[`Ply${i}`].Left, playerInfo[`Ply${i}`].Right, playerInfo[`Ply${i}`].Up, playerInfo[`Ply${i}`].Down, STARTING_SPEED, i);
    players.push(player);
  }
}

function draw() {
  //make background a custom color that is a hex color of #582222
  background("#070707");

  // create a circle that acts as a player
  
  for (let player of players) {
    player.ItCheck();
    player.create();
    player.update();
    player.edgeClip();
  }
  updateCountdown();
  updateCountdownDiv(Math.ceil(Timeleft));
  updateItImage();
}
