// making a game with p5.js
let tagTimer = 0;
let tagDowntime = 1000; // 1 second

let Width = 0;
let Height = 0;

let ItPlayer = 1;

let players = [];
let playerAmount = 2;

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
        this.color = "white";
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
}

async function setup() {
  createCanvas(windowWidth, windowHeight);

  Width = windowWidth;
  Height = windowHeight;

  playerInfo = {
    Ply1: {
      color: [0, 0, 255],
      Left: "a",
      Right: "d",
      Up: "w",
      Down: "s",
      X: 100,
      Y: Height / 2
    },
    Ply2: {
      color: [255, 0, 0],
      Left: "ArrowLeft",
      Right: "ArrowRight",
      Up: "ArrowUp",
      Down: "ArrowDown",
      X: Width - 100,
      Y: Height / 2
    }
  };

  for (let i = 1; i <= playerAmount; i++) {
    let player = new Player(playerInfo[`Ply${i}`].X, playerInfo[`Ply${i}`].Y, STARTING_RADIUS, color(...playerInfo[`Ply${i}`].color), playerInfo[`Ply${i}`].Left, playerInfo[`Ply${i}`].Right, playerInfo[`Ply${i}`].Up, playerInfo[`Ply${i}`].Down, STARTING_SPEED, i);
    players.push(player);
  }
}

function draw() {
  background(0);

  // create a circle that acts as a player
  
  for (let player of players) {
    player.ItCheck();
    player.create();
    player.update();
  }
}
