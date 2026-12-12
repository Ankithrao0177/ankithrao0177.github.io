export const scaleFactor = 2;
export const dialogueData: Record<string, string> = {
  pc: "This is my PC! Even though I actually use a gaming laptop in the real world, hehe. I mostly work on angular and typescript these days. I've worked on a thesis project using it, in which I'm proud of. Here is my <a href='https://github.com/arroyoricasofia'>Github link</a>!",
  "sofa": "I love to sit on the sofa and watch TV or play video games. I usually spend my free time doing this, and I feel more relaxed when I do it.",
  "ref": "I love to eat! I feel more productive when I have a good meal. Also, don't forget to drink water!",
  "table": "The table is where me and my family usually gather to eat and talk. I love to spend time with my family, and I feel more relaxed when I'm with them.",
  "plant1": "I love plants! I usually take care of them and water them. I feel more relaxed when I'm around them.",
  "plant2": "I love plants! I usually take care of them and water them. I feel more relaxed when I'm around them.",
  "cs-degree": "I currently study Computer Science and I'm passionate about designing and testing softwares. I am soon to be graduated and I am looking for a job in the field. I have experience in web development, and I am always eager to learn new technologies.",
  "tv": "Hi! I am Rica Sofia Arroyo, a Computer Science student and a web developer. Welcome to my portfolio!",
  "bed1": "I love to sleep! I usually sleep 7-8 hours a day, and I feel more productive when I have a good rest.",
  "bed2": "I love to sleep! I usually sleep 7-8 hours a day, and I feel more productive when I have a good rest.",
  "chair1": "I love to sit on the chair and read books or play video games. I usually spend my free time doing this, and I feel more relaxed when I do it.",
  "chair2": "I love to sit on the chair and read books or play video games. I usually spend my free time doing this, and I feel more relaxed when I do it.",
  "bedside table": "This is my bedside table! I usually keep my phone and a book on it. I also keep my skincare products there because I have a skincare routine before going to bed. I feel more relaxed when I do my skincare routine.",
};

export type DialogueKey = keyof typeof dialogueData;

export function isDialogueKey(name: string): name is DialogueKey {
  return Object.hasOwn(dialogueData, name);
}