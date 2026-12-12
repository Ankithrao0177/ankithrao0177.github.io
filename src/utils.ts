import type { KAPLAYCtx } from "kaplay";

function getElement<T extends HTMLElement>(
  id: string,
  type: new () => T
): T {
  const el = document.getElementById(id);
  if (!(el instanceof type)) {
    throw new Error(`Element #${id} not found or not a ${type.name}`);
  }
  return el;
}

export function displayDialogue(
  text: string,
  onDisplayEnd: () => void
): void {
  const dialogueUI = getElement("textbox-container", HTMLElement);
  const dialogue = getElement("dialogue", HTMLElement);
  const closeBtn = getElement("close", HTMLButtonElement);

  dialogueUI.style.display = "block";

  let index = 0;
  let currentText = "";

  const intervalRef = setInterval(() => {
    if (index < text.length) {
      currentText += text[index];
      dialogue.innerHTML = currentText;
      index++;
      return;
    }

    clearInterval(intervalRef);
  }, 1);

  function onCloseBtnClick(): void {
    onDisplayEnd();
    dialogueUI.style.display = "none";
    dialogue.innerHTML = "";
    clearInterval(intervalRef);
    closeBtn.removeEventListener("click", onCloseBtnClick);
    removeEventListener("keypress", onKeyPress);
  }

  function onKeyPress(e: KeyboardEvent): void {
    if (e.code === "Enter") {
      closeBtn.click();
    }
  }

  closeBtn.addEventListener("click", onCloseBtnClick);
  addEventListener("keypress", onKeyPress);
}

export function setCamScale(k: KAPLAYCtx): void {
  const resizeFactor = k.width() / k.height();
  if (resizeFactor < 1) {
    k.setCamScale(k.vec2(1));
  } else {
    k.setCamScale(k.vec2(1.5));
  }
}