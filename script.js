var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d");
var resetBtn = document.getElementById("resetBtn");

var state = "canteen";
var dialogueIndex = 0;
var distance = 0;
var obstacles = [];
var clouds = [];
var grassDecor = [];
var lakeDecor = [];
var students = [];
var butterflies = [];
var birds = [];

var flashAlpha = 0;
var health = 3;
var obstacleTimer = 120;
var runSpeed = 3.2;

var monsterDropY = -120;
var monsterLanded = false;
var shakeFrames = 0;
var introRun = true;
var exitRun = false;

var ROAD_LENGTH = 12500;

var dialogues = [
  { speaker: "Bạn", text: "Hm..., không biết hôm nay ăn gì nhỉ..." },
  { speaker: "Bạn", text: "Thôi ăn gà rán vậy, chả muốn ăn cơm." },
  { speaker: "Hệ thống", text: "Bạn đã chọn ăn gà rán ở Ba Râu thay vì cơm tự chọn TPT." },
  { speaker: "???", text: "Khà khà..." },
  { speaker: "Quái vật béo phì", text: "Thì ra ngươi đã chọn thứ đồ ăn thiếu chất dinh dưỡng đó!" },
  { speaker: "Bạn", text: "Á! Phải chạy thôi!" }
];

var endDialogues = [
  { speaker: "Bạn", text: "Thôi vẫn nên ăn uống lành mạnh thì hơn..." },
  { speaker: "Hệ thống", text: "Ăn uống cân bằng giúp cơ thể khỏe mạnh hơn!" }
];

var player = {
  x: 220,
  y: 342,
  vy: 0,
  onGround: true,
  invincible: 0
};

var monster = {
  x: 70,
  y: 342
};

if (resetBtn) {
  resetBtn.onclick = resetGame;
}

initDecor();
makeStudents();

document.addEventListener("keydown", function (e) {
  if (e.code === "Enter") {
    if (state === "canteen") {
      dialogueIndex++;
      if (dialogueIndex >= dialogues.length) state = "tutorial";
    } else if (state === "ending") {
      dialogueIndex++;
      if (dialogueIndex >= endDialogues.length) state = "win";
    } else if (state === "lose" || state === "win") {
      resetGame();
    }
  }

  if (e.code === "Space" && state === "run" && player.onGround && !exitRun) {
    player.vy = -16.5;
    player.onGround = false;
  }

  if (e.code === "Space" && state === "tutorial") {
    startRun();
  }
});

function initDecor() {
  clouds = [];
  grassDecor = [];
  lakeDecor = [];
  butterflies = [];
  birds = [];

  for (var i = 0; i < 6; i++) {
    clouds.push({
      x: i * 190 + 40,
      y: 35 + Math.random() * 70,
      speed: 0.15 + Math.random() * 0.25
    });
  }

  for (var d = 0; d < 45; d++) {
    grassDecor.push({
      x: Math.random() * 1200,
      y: 235 + Math.random() * 120,
      type: Math.floor(Math.random() * 4)
    });
  }

  for (var l = 0; l < 24; l++) {
    lakeDecor.push({
      x: l * 105 + Math.random() * 70,
      kind: Math.floor(Math.random() * 4),
      size: 0.75 + Math.random() * 1.25,
      yOffset: Math.random() * 16
    });
  }

  for (var b = 0; b < 10; b++) {
    butterflies.push({
      x: Math.random() * 1000,
      y: 240 + Math.random() * 120,
      phase: Math.random() * 10
    });
  }

  for (var k = 0; k < 7; k++) {
    birds.push({
      x: 1000 + k * 160 + Math.random() * 100,
      y: 80 + Math.random() * 90,
      speed: 0.8 + Math.random() * 0.8
    });
  }
}

function makeStudents() {
  students = [];

  var positions = [
    [92, 300, "boy"],
    [258, 300, "girl"],
    [474, 300, "boy"],
    [640, 300, "girl"],
    [92, 364, "girl"],
    [258, 364, "boy"],
    [474, 364, "girl"],
    [640, 364, "boy"],
    [790, 255, "girl"],
    [855, 255, "boy"]
  ];

  for (var i = 0; i < positions.length; i++) {
    students.push({
      x: positions[i][0],
      y: positions[i][1],
      type: positions[i][2],
      flee: false,
      dir: positions[i][0] < 480 ? -1 : 1,
      speed: 2 + Math.random() * 1.2
    });
  }
}

function resetGame() {
  state = "canteen";
  dialogueIndex = 0;
  distance = 0;
  obstacles = [];
  health = 3;
  obstacleTimer = 120;
  flashAlpha = 0;
  runSpeed = 3.2;

  monsterDropY = -120;
  monsterLanded = false;
  shakeFrames = 0;
  introRun = true;
  exitRun = false;

  initDecor();
  makeStudents();

  player.x = 220;
  player.y = 342;
  player.vy = 0;
  player.onGround = true;
  player.invincible = 0;

  monster.x = 70;
}

function startRun() {
  state = "run";
  dialogueIndex = 0;
  distance = 0;
  obstacles = [];
  health = 3;
  obstacleTimer = 120;
  flashAlpha = 0;
  runSpeed = 0;
  introRun = true;
  exitRun = false;

  player.x = -140;
  player.y = 342;
  player.vy = 0;
  player.onGround = true;
  player.invincible = 0;

  monster.x = -330;
  monster.y = 342;
}

function drawPanel(x, y, w, h, border, bg) {
  ctx.fillStyle = border || "#6b3f1d";
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);

  ctx.fillStyle = bg || "#f3c56f";
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = "#8b5a2b";
  ctx.fillRect(x, y, w, 7);
  ctx.fillRect(x, y + h - 7, w, 7);
  ctx.fillRect(x, y, 7, h);
  ctx.fillRect(x + w - 7, y, 7, h);

  ctx.fillStyle = "#fff0bd";
  ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
}

function drawNameTag(text, x, y, color, width) {
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(x - width / 2 - 4, y - 4, width + 8, 32);

  ctx.fillStyle = color;
  ctx.fillRect(x - width / 2, y, width, 24);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px Courier New";
  ctx.textAlign = "center";
  ctx.fillText(text, x, y + 16);
  ctx.textAlign = "left";

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 31);
  ctx.lineTo(x + 7, y + 31);
  ctx.lineTo(x, y + 44);
  ctx.fill();
}

function drawPixelPerson(x, y, tired) {
  drawNameTag("TÔI", x + 20, y - 78, "#4caf50", 58);

  ctx.fillStyle = "#3ca844";
  ctx.fillRect(x + 3, y - 10, 34, 34);

  ctx.fillStyle = "#63d96b";
  ctx.fillRect(x - 2, y - 17, 12, 12);
  ctx.fillRect(x + 30, y - 17, 12, 12);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 1, y - 14, 5, 5);
  ctx.fillRect(x + 34, y - 14, 5, 5);

  ctx.fillStyle = "#ff9bb2";
  ctx.fillRect(x + 3, y - 1, 5, 4);
  ctx.fillRect(x + 32, y - 1, 5, 4);

  ctx.fillStyle = "#ffd6b3";
  ctx.fillRect(x + 9, y + 3, 22, 21);

  ctx.fillStyle = "#222";
  if (tired) {
    ctx.fillRect(x + 13, y + 13, 8, 2);
    ctx.fillRect(x + 23, y + 13, 8, 2);
  } else {
    ctx.fillRect(x + 13, y + 13, 3, 3);
    ctx.fillRect(x + 24, y + 13, 3, 3);
  }

  ctx.fillStyle = "#ff9bb2";
  ctx.fillRect(x + 10, y + 16, 4, 3);
  ctx.fillRect(x + 27, y + 16, 4, 3);

  ctx.fillStyle = "#ff7a00";
  ctx.fillRect(x + 8, y + 24, 24, 24);

  ctx.fillStyle = "#fff2b2";
  ctx.fillRect(x + 14, y + 30, 12, 6);

  ctx.fillStyle = "#ffcf9f";
  ctx.fillRect(x + 4, y + 29, 5, 13);
  ctx.fillRect(x + 31, y + 29, 5, 13);

  ctx.fillStyle = "#374151";
  ctx.fillRect(x + 10, y + 48, 7, 10);
  ctx.fillRect(x + 23, y + 48, 7, 10);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 9, y + 58, 9, 4);
  ctx.fillRect(x + 22, y + 58, 9, 4);
}

function drawCryingFullPerson(x, y) {
  drawPixelPerson(x, y, true);

  var t = Math.floor(Date.now() / 120);

  ctx.fillStyle = "#5fc4ff";
  ctx.fillRect(x + 14, y + 18, 3, 18 + (t % 6));
  ctx.fillRect(x + 25, y + 18, 3, 20 + ((t + 3) % 6));

  ctx.fillStyle = "#7ac7ff";
  ctx.fillRect(x + 9, y + 7 + (t % 8), 3, 6);
  ctx.fillRect(x + 31, y + 8 + ((t + 4) % 8), 3, 6);
}

function drawMonster(x, y) {
  drawNameTag("QUÁI VẬT BÉO PHÌ", x + 42, y - 92, "#b30000", 170);

  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(x + 8, y + 76, 74, 12);

  ctx.fillStyle = "#f1c1a1";
  ctx.fillRect(x + 10, y + 18, 68, 58);
  ctx.fillRect(x + 2, y + 36, 18, 26);
  ctx.fillRect(x + 68, y + 36, 18, 26);

  ctx.fillStyle = "#ffd8bf";
  ctx.fillRect(x + 18, y + 2, 52, 38);

  ctx.fillStyle = "#b30000";
  ctx.fillRect(x + 28, y + 15, 8, 4);
  ctx.fillRect(x + 52, y + 15, 8, 4);

  ctx.fillStyle = "#111";
  ctx.fillRect(x + 26, y + 11, 12, 3);
  ctx.fillRect(x + 50, y + 11, 12, 3);

  ctx.fillStyle = "#7a0000";
  ctx.fillRect(x + 36, y + 28, 18, 5);

  ctx.fillStyle = "#e4a98b";
  ctx.fillRect(x + 20, y + 52, 48, 14);

  ctx.fillStyle = "#c8896c";
  ctx.fillRect(x + 16, y + 76, 14, 10);
  ctx.fillRect(x + 56, y + 76, 14, 10);
}

function drawStudent(s) {
  ctx.fillStyle = s.type === "girl" ? "#6b2f1a" : "#2f2f2f";
  ctx.fillRect(s.x + 7, s.y - 2, 22, 7);

  ctx.fillStyle = "#ffd6b3";
  ctx.fillRect(s.x + 9, s.y + 4, 20, 18);

  ctx.fillStyle = "#222";
  ctx.fillRect(s.x + 13, s.y + 12, 3, 3);
  ctx.fillRect(s.x + 23, s.y + 12, 3, 3);

  ctx.fillStyle = "#ff9bb2";
  ctx.fillRect(s.x + 10, s.y + 15, 4, 3);
  ctx.fillRect(s.x + 26, s.y + 15, 4, 3);

  ctx.fillStyle = "#ff7a00";
  ctx.fillRect(s.x + 8, s.y + 22, 22, 22);

  ctx.fillStyle = "#374151";
  ctx.fillRect(s.x + 8, s.y + 44, 8, 9);
  ctx.fillRect(s.x + 22, s.y + 44, 8, 9);
}

function drawDialogue(d) {
  var bg = "#fff0bd";
  var border = "#8b5a2b";

  if (d.speaker === "Bạn") {
    bg = "#ffe1a8";
    border = "#ff7a00";
  } else if (d.speaker === "Quái vật béo phì" || d.speaker === "???") {
    bg = "#ffd1d1";
    border = "#8b2f2f";
  } else if (d.speaker === "Hệ thống") {
    bg = "#d7ecff";
    border = "#2f91d0";
  }

  ctx.fillStyle = "#6b3f1d";
  ctx.fillRect(51, 371, 858, 138);

  ctx.fillStyle = border;
  ctx.fillRect(55, 375, 850, 130);

  ctx.fillStyle = bg;
  ctx.fillRect(67, 387, 826, 106);

  ctx.fillStyle = "#3f2a14";
  ctx.font = "bold 21px Courier New";
  ctx.fillText(d.speaker + ":", 90, 415);

  ctx.font = "18px Courier New";
  wrapText(d.text, 90, 450, 760, 25);
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  var words = text.split(" ");
  var line = "";

  for (var n = 0; n < words.length; n++) {
    var testLine = line + words[n] + " ";

    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + " ";
      y += lineHeight;
    } else {
      line = testLine;
    }
  }

  ctx.fillText(line, x, y);
}

function drawCanteenFloor() {
  ctx.fillStyle = "#d9b36c";
  ctx.fillRect(0, 0, 960, 540);

  for (var y = 0; y < 540; y += 48) {
    for (var x = 0; x < 960; x += 48) {
      ctx.fillStyle = (x + y) % 96 === 0 ? "#e6c884" : "#cfa45f";
      ctx.fillRect(x, y, 48, 48);
    }
  }
}

function drawFastFoodSet(x, y) {
  ctx.fillStyle = "#d93636";
  ctx.fillRect(x, y, 34, 28);

  ctx.fillStyle = "#ffcc33";
  ctx.fillRect(x + 5, y - 10, 5, 14);
  ctx.fillRect(x + 13, y - 13, 5, 17);
  ctx.fillRect(x + 21, y - 9, 5, 13);

  ctx.fillStyle = "#b86b2b";
  ctx.fillRect(x + 55, y + 6, 42, 18);

  ctx.fillStyle = "#f6c15b";
  ctx.fillRect(x + 58, y, 36, 10);

  ctx.fillStyle = "#f08a24";
  ctx.fillRect(x + 115, y + 2, 32, 26);
}

function drawHealthyMealSet(x, y) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y, 46, 30);

  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(x + 8, y + 6, 18, 18);

  ctx.fillStyle = "#4caf50";
  ctx.fillRect(x + 28, y + 7, 10, 10);

  ctx.fillStyle = "#b85c38";
  ctx.fillRect(x + 29, y + 18, 12, 7);

  ctx.fillStyle = "#77b255";
  ctx.fillRect(x + 65, y + 4, 34, 24);

  ctx.fillStyle = "#fff06a";
  ctx.fillRect(x + 73, y + 10, 8, 8);

  ctx.fillStyle = "#7ac7ff";
  ctx.fillRect(x + 115, y + 7, 32, 20);
}

function drawTrashBins(x, y) {
  var colors = ["#2f91d0", "#4caf50", "#f2c94c"];

  for (var i = 0; i < 3; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillRect(x + i * 34, y, 28, 42);

    ctx.fillStyle = "#333";
    ctx.fillRect(x + i * 34 + 4, y - 6, 20, 6);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + i * 34 + 9, y + 15, 10, 10);
  }
}

function drawShopStaff(x, y) {
  ctx.fillStyle = "#222";
  ctx.fillRect(x + 8, y - 4, 22, 7);

  ctx.fillStyle = "#ffd6b3";
  ctx.fillRect(x + 9, y + 4, 20, 16);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 8, y + 22, 22, 22);

  ctx.fillStyle = "#222";
  ctx.fillRect(x + 13, y + 12, 3, 3);
  ctx.fillRect(x + 23, y + 12, 3, 3);
}

function updateCanteenMonsterEvent() {
  if (dialogueIndex >= 4 && !monsterLanded) {
    monsterDropY += 22;

    if (monsterDropY >= 230) {
      monsterDropY = 230;
      monsterLanded = true;
      shakeFrames = 18;

      for (var i = 0; i < students.length; i++) {
        students[i].flee = true;
      }
    }
  }

  if (shakeFrames > 0) shakeFrames--;

  for (var s = 0; s < students.length; s++) {
    if (students[s].flee) {
      students[s].x += students[s].dir * students[s].speed;
    }
  }
}

function drawCanteenTables() {
  for (var row = 0; row < 3; row++) {
    for (var col = 0; col < 4; col++) {
      var tableX = 120 + col * 190;
      var tableY = 280 + row * 62;

      ctx.fillStyle = "#9ca3af";
      ctx.fillRect(tableX, tableY, 115, 30);

      ctx.fillStyle = "#d1d5db";
      ctx.fillRect(tableX + 8, tableY + 6, 99, 8);

      ctx.fillStyle = "#6b7280";
      ctx.fillRect(tableX + 10, tableY + 30, 12, 22);
      ctx.fillRect(tableX + 92, tableY + 30, 12, 22);

      ctx.fillStyle = "#8b5a2b";
      ctx.fillRect(tableX - 22, tableY + 5, 18, 22);
      ctx.fillRect(tableX + 119, tableY + 5, 18, 22);
    }
  }
}

function drawCanteen() {
  updateCanteenMonsterEvent();

  var sx = 0;
  var sy = 0;

  if (shakeFrames > 0) {
    sx = Math.random() * 10 - 5;
    sy = Math.random() * 8 - 4;
  }

  ctx.save();
  ctx.translate(sx, sy);

  drawCanteenFloor();

  drawPanel(55, 55, 380, 155, "#3f8f5b", "#fff0bd");
  ctx.fillStyle = "#3f8f5b";
  ctx.fillRect(80, 82, 330, 82);

  ctx.fillStyle = "#fff2b2";
  ctx.font = "bold 22px Courier New";
  ctx.fillText("TPT - CƠM TỰ CHỌN", 95, 122);

  drawHealthyMealSet(125, 160);
  drawShopStaff(345, 128);

  drawPanel(525, 55, 380, 155, "#a14f27", "#fff0bd");
  ctx.fillStyle = "#a14f27";
  ctx.fillRect(550, 82, 330, 82);

  ctx.fillStyle = "#fff2b2";
  ctx.font = "bold 23px Courier New";
  ctx.fillText("BA RÂU - GÀ RÁN", 575, 122);

  drawFastFoodSet(595, 160);
  drawShopStaff(815, 128);

  drawTrashBins(820, 235);
  drawCanteenTables();

  for (var i = 0; i < students.length; i++) {
    if (students[i].x > -50 && students[i].x < 1010) {
      drawStudent(students[i]);
    }
  }

  drawPixelPerson(450, 235, dialogueIndex >= 4);

  if (dialogueIndex >= 4) {
    drawMonster(620, monsterDropY);
  }

  ctx.restore();

  drawDialogue(dialogues[dialogueIndex]);
}

function drawCanteenBackgroundOnly() {
  drawCanteenFloor();

  drawPanel(55, 55, 380, 155, "#3f8f5b", "#fff0bd");
  ctx.fillStyle = "#3f8f5b";
  ctx.fillRect(80, 82, 330, 82);

  ctx.fillStyle = "#fff2b2";
  ctx.font = "bold 22px Courier New";
  ctx.fillText("TPT - CƠM TỰ CHỌN", 95, 122);

  drawHealthyMealSet(125, 160);
  drawShopStaff(345, 128);

  drawPanel(525, 55, 380, 155, "#a14f27", "#fff0bd");
  ctx.fillStyle = "#a14f27";
  ctx.fillRect(550, 82, 330, 82);

  ctx.fillStyle = "#fff2b2";
  ctx.font = "bold 23px Courier New";
  ctx.fillText("BA RÂU - GÀ RÁN", 575, 122);

  drawFastFoodSet(595, 160);
  drawShopStaff(815, 128);

  drawTrashBins(820, 235);
  drawCanteenTables();
}

function drawTutorial() {
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, 960, 540);

  drawPanel(120, 90, 720, 360, "#ff7a00", "#fff0bd");

  ctx.fillStyle = "#3f2a14";
  ctx.textAlign = "center";

  ctx.font = "bold 34px Courier New";
  ctx.fillText("HƯỚNG DẪN", 480, 155);

  ctx.font = "bold 24px Courier New";
  ctx.fillText("ĐỪNG ĐỂ CHẠM VÀO", 480, 225);
  ctx.fillText("ĐỒ ĂN KHÔNG LÀNH MẠNH", 480, 260);
  ctx.fillText("SPACE ĐỂ NHẢY", 480, 325);
  ctx.fillText("ĐỪNG ĐỂ QUÁI VẬT BÉO PHÌ", 480, 380);
  ctx.fillText("BẮT ĐƯỢC", 480, 410);

  ctx.font = "18px Courier New";
  ctx.fillText("Nhấn SPACE để bắt đầu", 480, 440);

  ctx.textAlign = "left";
}

function drawCloud(x, y) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y + 12, 45, 18);
  ctx.fillRect(x + 22, y, 55, 28);
  ctx.fillRect(x + 65, y + 12, 42, 18);

  ctx.fillStyle = "#d9f0ff";
  ctx.fillRect(x + 8, y + 27, 85, 6);
}

function drawBush(x, y) {
  ctx.fillStyle = "#2f7d32";
  ctx.fillRect(x, y + 10, 36, 18);

  ctx.fillStyle = "#4fa84f";
  ctx.fillRect(x + 6, y, 24, 18);

  ctx.fillStyle = "#7ee36f";
  ctx.fillRect(x + 10, y + 6, 5, 5);
}

function drawFlowerBed(x, y) {
  ctx.fillStyle = "#8b5a2b";
  ctx.fillRect(x, y + 16, 58, 24);

  for (var i = 0; i < 4; i++) {
    ctx.fillStyle = "#3f9f45";
    ctx.fillRect(x + 8 + i * 12, y + 8, 8, 18);

    ctx.fillStyle = i % 2 === 0 ? "#ff7ab8" : "#fff06a";
    ctx.fillRect(x + 7 + i * 12, y + 2, 10, 8);
  }
}

function drawTallGrass(x, y) {
  ctx.fillStyle = "#3d9b42";
  ctx.fillRect(x, y + 12, 6, 22);
  ctx.fillRect(x + 8, y + 5, 6, 29);
  ctx.fillRect(x + 16, y + 12, 6, 22);
}

function drawTallTree(x, y) {
  ctx.fillStyle = "#7b4f2a";
  ctx.fillRect(x + 35, y + 65, 20, 100);

  ctx.fillStyle = "#2f7d32";
  ctx.fillRect(x, y + 30, 90, 65);

  ctx.fillStyle = "#4f9d43";
  ctx.fillRect(x + 15, y, 65, 60);

  ctx.fillStyle = "#ffb347";
  ctx.fillRect(x + 22, y + 38, 10, 10);
  ctx.fillRect(x + 58, y + 52, 10, 10);
}

function drawButterfly(x, y, phase) {
  var flap = Math.sin(distance / 12 + phase) * 3;

  ctx.fillStyle = "#ff7ab8";
  ctx.fillRect(x, y + flap, 6, 6);
  ctx.fillRect(x + 9, y - flap, 6, 6);

  ctx.fillStyle = "#333";
  ctx.fillRect(x + 7, y + 2, 2, 8);
}

function drawBird(x, y, phase) {
  var flap = Math.sin(distance / 15 + phase) * 5;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y, 12, 3);
  ctx.fillRect(x + 10, y - flap, 14, 3);
}

function drawRock(x, y, s) {
  ctx.fillStyle = "#666";
  ctx.fillRect(x, y + 12 * s, 38 * s, 18 * s);

  ctx.fillStyle = "#999";
  ctx.fillRect(x + 8 * s, y + 3 * s, 24 * s, 16 * s);

  ctx.fillStyle = "#555";
  ctx.fillRect(x + 4 * s, y + 25 * s, 30 * s, 6 * s);
}

function drawBigRock(x, y, s) {
  ctx.fillStyle = "#5f6368";
  ctx.fillRect(x, y + 18 * s, 60 * s, 28 * s);

  ctx.fillStyle = "#8b8f94";
  ctx.fillRect(x + 12 * s, y + 4 * s, 42 * s, 24 * s);

  ctx.fillStyle = "#4d5156";
  ctx.fillRect(x + 6 * s, y + 40 * s, 48 * s, 8 * s);
}

function drawLowHill(x, y, s) {
  ctx.fillStyle = "#5fa74d";
  ctx.fillRect(x, y + 25 * s, 90 * s, 22 * s);

  ctx.fillStyle = "#79b75b";
  ctx.fillRect(x + 15 * s, y + 10 * s, 60 * s, 25 * s);

  ctx.fillStyle = "#8fd36a";
  ctx.fillRect(x + 30 * s, y, 30 * s, 18 * s);
}

function drawPineTree(x, y, s) {
  ctx.fillStyle = "#6b3f1d";
  ctx.fillRect(x + 19 * s, y + 60 * s, 12 * s, 38 * s);

  ctx.fillStyle = "#1f6b3a";
  ctx.beginPath();
  ctx.moveTo(x + 25 * s, y);
  ctx.lineTo(x - 5 * s, y + 45 * s);
  ctx.lineTo(x + 55 * s, y + 45 * s);
  ctx.fill();

  ctx.fillStyle = "#2f8f4f";
  ctx.beginPath();
  ctx.moveTo(x + 25 * s, y + 22 * s);
  ctx.lineTo(x - 8 * s, y + 70 * s);
  ctx.lineTo(x + 58 * s, y + 70 * s);
  ctx.fill();
}

function spawnObstacle() {
  var foods = ["🍔", "🍟", "🍕", "🍗", "🌭"];

  obstacles.push({
    x: 980,
    y: 382,
    w: 42,
    h: 42,
    emoji: foods[Math.floor(Math.random() * foods.length)]
  });

  obstacleTimer = 105 + Math.random() * 145;
}

function drawMovingForest(sceneMove) {
  for (var i = 0; i < grassDecor.length; i++) {
    var decoX = (grassDecor[i].x - sceneMove) % 1100;
    if (decoX < -90) decoX += 1100;

    if (grassDecor[i].type === 0) drawBush(decoX, grassDecor[i].y);
    if (grassDecor[i].type === 1) drawFlowerBed(decoX, grassDecor[i].y);
    if (grassDecor[i].type === 2) drawTallGrass(decoX, grassDecor[i].y);
    if (grassDecor[i].type === 3) drawTallTree(decoX, 155);
  }

  for (var b = 0; b < butterflies.length; b++) {
    var bx = (butterflies[b].x - sceneMove * (8 / 10)) % 1100;
    if (bx < -40) bx += 1100;

    drawButterfly(bx, butterflies[b].y, butterflies[b].phase);
  }
}

function drawLeavingForest(lakeProgress) {
  var move = lakeProgress * 1200;

  for (var i = 0; i < grassDecor.length; i++) {
    var baseX = grassDecor[i].x % 960;
    var decoX = baseX - move;

    if (decoX > -130 && decoX < 980) {
      if (grassDecor[i].type === 0) drawBush(decoX, grassDecor[i].y);
      if (grassDecor[i].type === 1) drawFlowerBed(decoX, grassDecor[i].y);
      if (grassDecor[i].type === 2) drawTallGrass(decoX, grassDecor[i].y);
      if (grassDecor[i].type === 3) drawTallTree(decoX, 155);
    }
  }
}

function drawLakeSurroundings(lakeX, lakeWidth) {
  if (lakeWidth < 950) return;

  var lakeFullDistance = ROAD_LENGTH * 0.7;
  var lakeSceneMove = Math.max(0, distance - lakeFullDistance) * (55 / 100);

  for (var i = 0; i < lakeDecor.length; i++) {
    var item = lakeDecor[i];
    var x = 980 + item.x - lakeSceneMove;

    if (x > -180 && x < 1120) {
      var s = item.size;

      if (item.kind === 0) drawLowHill(x - 30, 178 + item.yOffset, s);
      if (item.kind === 1) drawPineTree(x, 115 + item.yOffset, s);
      if (item.kind === 2) drawRock(x, 372 + item.yOffset * (1 / 5), s);
      if (item.kind === 3) drawBigRock(x, 366 + item.yOffset * (1 / 5), s);
    }
  }
}

function drawLake(lakeProgress) {
  var lakeWidth = Math.min(960, lakeProgress * 960);
  var lakeX = 960 - lakeWidth;

  drawLakeSurroundings(lakeX, lakeWidth);

  ctx.fillStyle = "#2f91d0";
  ctx.fillRect(lakeX, 210, lakeWidth, 155);

  ctx.fillStyle = "#5fc4ff";
  ctx.fillRect(lakeX, 222, lakeWidth, 12);
  ctx.fillRect(lakeX + 30, 285, Math.max(0, lakeWidth - 80), 6);
  ctx.fillRect(lakeX + 70, 330, Math.max(0, lakeWidth - 150), 5);

  ctx.fillStyle = "#1d6fa8";
  ctx.fillRect(lakeX, 352, lakeWidth, 13);

  if (lakeWidth >= 950) {
    for (var i = 0; i < birds.length; i++) {
      birds[i].x -= birds[i].speed;

      if (birds[i].x < -40) {
        birds[i].x = 980 + Math.random() * 80;
      }

      drawBird(birds[i].x, birds[i].y, i);
    }
  }
}

function drawRunBackground() {
  var lakeProgress = Math.max(
    0,
    Math.min(1, (distance - ROAD_LENGTH * 0.45) / (ROAD_LENGTH * 0.25))
  );

  var sceneMove = distance * 0.75;

  ctx.fillStyle = "#77c8ee";
  ctx.fillRect(0, 0, 960, 540);

  ctx.fillStyle = "#fff2a6";
  ctx.beginPath();
  ctx.arc(820, 70, 38, 0, Math.PI * 2);
  ctx.fill();

  for (var c = 0; c < clouds.length; c++) {
    clouds[c].x -= clouds[c].speed;

    if (clouds[c].x < -130) {
      clouds[c].x = 980 + Math.random() * 100;
      clouds[c].y = 35 + Math.random() * 75;
    }

    drawCloud(clouds[c].x, clouds[c].y);
  }

  ctx.fillStyle = "#79b75b";
  ctx.fillRect(0, 205, 960, 195);

  if (lakeProgress <= 0) {
    drawMovingForest(sceneMove);
  } else {
    drawLeavingForest(lakeProgress);
    drawLake(lakeProgress);
  }

  ctx.fillStyle = "#8b5a2b";
  ctx.fillRect(0, 405, 960, 25);

  ctx.fillStyle = "#c9974f";
  ctx.fillRect(0, 430, 960, 110);

  for (var p = 0; p < 40; p++) {
    var px = (p * 34 - distance * 1.1) % 1000;
    if (px < -40) px += 1000;

    ctx.fillStyle = p % 2 === 0 ? "#d3a45a" : "#b9813c";
    ctx.fillRect(px, 455 + (p % 3) * 22, 24, 8);
  }
}

function drawRunUI(progress) {
  drawPanel(20, 18, 330, 145, "#8b5a2b", "#fff0bd");

  ctx.fillStyle = "#5b3418";
  ctx.font = "bold 21px Courier New";
  ctx.fillText("Chạy khỏi quái vật", 45, 52);

  ctx.font = "19px Courier New";
  ctx.fillText("Máu:", 45, 88);

  for (var i = 0; i < 3; i++) {
    ctx.fillStyle = i < health ? "#d93636" : "#8b7a5a";
    ctx.fillRect(112 + i * 32, 69, 22, 22);

    if (i < health) {
      ctx.fillStyle = "#ff9b9b";
      ctx.fillRect(116 + i * 32, 72, 6, 6);
    }
  }

  ctx.fillStyle = "#5b3418";
  ctx.fillText("Tốc độ: " + runSpeed.toFixed(1), 45, 120);

  ctx.fillStyle = "#8b5a2b";
  ctx.fillRect(45, 135, 250, 14);

  ctx.fillStyle = "#5fbf5f";
  ctx.fillRect(45, 135, 250 * progress, 14);
}

function drawRun() {
  runSpeed = Math.min(8.2, 2.1 + distance / 2600);
  distance += runSpeed * 1.32;

  drawRunBackground();

  if (introRun) {
    player.x += 5.8;
    monster.x += 4.8;

    if (player.x >= 220) {
      player.x = 220;
      monster.x = 70;
      introRun = false;
    }
  }

  if (distance >= ROAD_LENGTH) exitRun = true;

  if (exitRun) {
    player.x += 4.2;
    monster.x += 3.4;

    if (player.x > 990) {
      state = "exitflash";
      flashAlpha = 0;
    }
  }

  player.vy += 0.85;
  player.y += player.vy;

  if (player.y >= 342) {
    player.y = 342;
    player.vy = 0;
    player.onGround = true;
  }

  if (player.invincible > 0) player.invincible--;

  if (!exitRun) {
    obstacleTimer--;

    if (obstacleTimer <= 0 && distance < ROAD_LENGTH - 1100) {
      spawnObstacle();
    }
  }

  for (var i = 0; i < obstacles.length; i++) {
    var o = obstacles[i];

    o.x -= 4 + runSpeed;

    ctx.font = "38px Arial";
    ctx.fillText(o.emoji, o.x, o.y + 35);

    var hit =
      player.x < o.x + o.w &&
      player.x + 30 > o.x &&
      player.y < o.y + o.h &&
      player.y + 60 > o.y;

    if (hit && player.invincible <= 0 && !exitRun) {
      health--;
      player.invincible = 70;
      o.x = -100;

      if (health <= 0) state = "lose";
    }
  }

  obstacles = obstacles.filter(function (o) {
    return o.x > -80;
  });

  drawMonster(monster.x, monster.y);

  if (player.invincible <= 0 || player.invincible % 10 < 5) {
    drawPixelPerson(player.x, player.y, false);
  }

  var progress = Math.min(distance / ROAD_LENGTH, 1);
  drawRunUI(progress);
}

function drawExitFlash() {
  drawRunBackground();

  flashAlpha += 0.035;
  ctx.fillStyle = "rgba(255,255,255," + flashAlpha + ")";
  ctx.fillRect(0, 0, 960, 540);

  if (flashAlpha >= 1) {
    state = "ending";
    dialogueIndex = 0;
  }
}

function drawEnding() {
  drawCanteenBackgroundOnly();
  drawCryingFullPerson(445, 225);
  drawDialogue(endDialogues[dialogueIndex]);
}

function drawLose() {
  ctx.fillStyle = "#2b1d16";
  ctx.fillRect(0, 0, 960, 540);

  drawPanel(230, 145, 500, 260, "#8b2f2f", "#fff0bd");

  ctx.fillStyle = "#8b2f2f";
  ctx.font = "bold 40px Courier New";
  ctx.fillText("BẠN ĐÃ THUA", 320, 225);

  ctx.fillStyle = "#5b3418";
  ctx.font = "19px Courier New";
  wrapText("Bạn đã va vào quá nhiều đồ ăn nhanh trên đường.", 285, 280, 390, 25);
  wrapText("Nhấn ENTER hoặc RESET để chơi lại.", 285, 345, 390, 25);
}

function drawWin() {
  ctx.fillStyle = "#3f8f5b";
  ctx.fillRect(0, 0, 960, 540);

  drawPanel(230, 145, 500, 260, "#2f7045", "#fff0bd");

  ctx.fillStyle = "#2f7045";
  ctx.font = "bold 40px Courier New";
  ctx.fillText("CHIẾN THẮNG!", 300, 225);

  ctx.fillStyle = "#5b3418";
  ctx.font = "19px Courier New";
  wrapText("Ăn uống lành mạnh giúp cơ thể khỏe hơn.", 285, 280, 390, 25);
  wrapText("Nhấn ENTER hoặc RESET để chơi lại.", 285, 345, 390, 25);
}

function loop() {
  ctx.clearRect(0, 0, 960, 540);

  if (state === "canteen") drawCanteen();
  if (state === "tutorial") drawTutorial();
  if (state === "run") drawRun();
  if (state === "exitflash") drawExitFlash();
  if (state === "ending") drawEnding();
  if (state === "lose") drawLose();
  if (state === "win") drawWin();

  requestAnimationFrame(loop);
}

loop();