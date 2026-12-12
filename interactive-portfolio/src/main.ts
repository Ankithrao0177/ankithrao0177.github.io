import { dialogueData, isDialogueKey, scaleFactor } from "./constants";
import { k } from "./kaplayCtx"; // the k.ts file from before, renamed
import { displayDialogue, setCamScale } from "./utils";

type Direction = "up" | "down" | "left" | "right";

interface TiledObject {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TiledLayer {
  name: string;
  objects?: TiledObject[]; 
}

interface TiledMap {
  layers: TiledLayer[];
}

k.loadSprite("sprite-0002", "./Sprite-0002.png", {
  sliceX: 39,
  sliceY: 31,
  anims: {
    "idle-down": 936,
    "walk-down": { from: 936, to: 939, loop: true, speed: 8 },
    "idle-side": 975,
    "walk-side": { from: 975, to: 978, loop: true, speed: 8 },
    "idle-up": 1014,
    "walk-up": { from: 1014, to: 1017, loop: true, speed: 8 },
  },
}).then((data) => {console.log("frames:", data.frames.length);} );

k.loadSprite("map", "./map.png");

k.setBackground(k.Color.fromHex("#311047"));

k.loadSprite("title-bg", "./title-bg.png");

k.loadFont("monogram", "./monogram.ttf", {
  outline: {
    width: 2,
    color: k.Color.fromHex("#311047"),
  },
});

k.scene("opening", () => {
  k.setCamPos(k.center());
  k.setCamScale(k.vec2(1));

  const ART_W = 480;
  const ART_H = 240; 

  const bg = k.add([
    k.sprite("title-bg", {
      quad: new k.Quad(0, 0, 1, ART_H / 320),
    }),
    k.pos(k.center()),
    k.anchor("center"),
    k.scale(1),
    k.fixed(),
    k.z(-1),
  ]);

  const title = k.add([
    k.text("My Portfolio", { size: 72, font: "monogram" }),
    k.pos(k.center().x, k.center().y - 40),
    k.anchor("center"),
    k.fixed(),
  ]);

  const prompt = k.add([
    k.text("Press Enter or click to start", { size: 50, font: "monogram" }),
    k.pos(k.center().x, k.center().y + 30),
    k.anchor("center"),
    k.opacity(1),
    k.fixed(),
  ]);

  const fade = k.add([
    k.rect(k.width(), k.height()),
    k.color(0, 0, 0),
    k.opacity(0),
    k.fixed(),
    k.z(100),
  ]);

  function layout() {
    bg.scale = k.vec2(Math.max(k.width() / ART_W, k.height() / ART_H));
    bg.pos = k.center();
    title.pos = k.vec2(k.center().x, k.center().y - 40);
    prompt.pos = k.vec2(k.center().x, k.center().y + 30);
    fade.width = k.width();
    fade.height = k.height();
  }

  layout();
  k.onResize(layout);

  k.onUpdate(() => {
    prompt.opacity = 0.5 + 0.5 * Math.sin(k.time() * 4);
  });

  let starting = false;
  const start = () => {
    if (starting) return;
    starting = true;
    k.tween(0, 1, 0.5, (v) => (fade.opacity = v), k.easings.linear).onEnd(() =>
      k.go("main")
    );
  };

  k.onKeyPress("enter", start);
  k.onClick(start);
});

k.scene("main", async () => {
  document.getElementById("note")?.style.setProperty("display", "block");
  const mapData = (await (await fetch("./map.tmj")).json()) as TiledMap;
  const layers = mapData.layers;

  const map = k.add([k.sprite("map"), k.pos(0), k.scale(scaleFactor)]);

  const player = k.make([
    k.sprite("sprite-0002", { anim: "idle-down" }),
    k.area({
      shape: new k.Rect(k.vec2(0, 3), 10, 10),
    }),
    k.body(),
    k.anchor("center"),
    k.pos(),
    k.scale(scaleFactor),
    {
      speed: 250,
      direction: "down" as Direction,
      isInDialogue: false,
    },
    "player",
  ]);

  for (const layer of layers) {
    if (!layer.objects) continue;

    if (layer.name === "boundaries") {
      for (const boundary of layer.objects) {
        map.add([
            k.area({
            shape: new k.Rect(k.vec2(0), boundary.width, boundary.height),
            }),
            k.body({ isStatic: true }),
            k.pos(boundary.x, boundary.y),
            ...(boundary.name ? [boundary.name] : []),
        ]);

        if (isDialogueKey(boundary.name)) {
            const text = dialogueData[boundary.name];
            player.onCollide(boundary.name, () => {
              if (player.isInDialogue) return;
              player.isInDialogue = true;
              displayDialogue(text, () => {
                player.isInDialogue = false;
                k.canvas.focus();
              });
            });
        }
        }
      continue;
    }

    if (layer.name === "spawnpoint") {
      for (const entity of layer.objects) {
        player.pos = k.vec2(entity.x * scaleFactor, entity.y * scaleFactor);
        k.add(player);
        break;
      }
    }
  }

  setCamScale(k);
  k.onResize(() => setCamScale(k));

  k.onUpdate(() => {
    k.setCamPos(340, 170);
  });

  k.onMouseDown((mouseBtn) => {
    if (mouseBtn !== "left" || player.isInDialogue) return;

    const worldMousePos = k.toWorld(k.mousePos());
    player.moveTo(worldMousePos, player.speed);

    const mouseAngle = player.pos.angle(worldMousePos);

    const lowerBound = 50;
    const upperBound = 125;

    if (
      mouseAngle > lowerBound &&
      mouseAngle < upperBound &&
      player.getCurAnim()?.name !== "walk-up"
    ) {
      player.play("walk-up");
      player.direction = "up";
      return;
    }

    if (
      mouseAngle < -lowerBound &&
      mouseAngle > -upperBound &&
      player.getCurAnim()?.name !== "walk-down"
    ) {
      player.play("walk-down");
      player.direction = "down";
      return;
    }

    if (Math.abs(mouseAngle) > upperBound) {
      player.flipX = false;
      if (player.getCurAnim()?.name !== "walk-side") player.play("walk-side");
      player.direction = "right";
      return;
    }

    if (Math.abs(mouseAngle) < lowerBound) {
      player.flipX = true;
      if (player.getCurAnim()?.name !== "walk-side") player.play("walk-side");
      player.direction = "left";
    }
  });

  function stopAnims() {
    if (player.direction === "down") {
      player.play("idle-down");
      return;
    }
    if (player.direction === "up") {
      player.play("idle-up");
      return;
    }
    player.play("idle-side");
  }

  k.onMouseRelease(stopAnims);
  k.onKeyRelease(stopAnims);

  k.onKeyDown(() => {
    const keyMap = [
      k.isKeyDown("right") || k.isKeyDown("d"),
      k.isKeyDown("left") || k.isKeyDown("a"),
      k.isKeyDown("up") || k.isKeyDown("w"),
      k.isKeyDown("down") || k.isKeyDown("s"),
    ];

    const nbOfKeyPressed = keyMap.filter(Boolean).length;
    if (nbOfKeyPressed > 1 || player.isInDialogue) return;

    if (keyMap[0]) {
      player.flipX = false;
      if (player.getCurAnim()?.name !== "walk-side") player.play("walk-side");
      player.direction = "right";
      player.move(player.speed, 0);
      return;
    }

    if (keyMap[1]) {
      player.flipX = true;
      if (player.getCurAnim()?.name !== "walk-side") player.play("walk-side");
      player.direction = "left";
      player.move(-player.speed, 0);
      return;
    }

    if (keyMap[2]) {
      if (player.getCurAnim()?.name !== "walk-up") player.play("walk-up");
      player.direction = "up";
      player.move(0, -player.speed);
      return;
    }

    if (keyMap[3]) {
      if (player.getCurAnim()?.name !== "walk-down") player.play("walk-down");
      player.direction = "down";
      player.move(0, player.speed);
    }
  });
});

k.go("opening");