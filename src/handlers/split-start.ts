import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import {
  registerMainMenuItem,
  inlineButton,
  inlineKeyboard,
} from "../toolkit/index.js";

registerMainMenuItem({ label: "Split Video", data: "split:start", order: 30 });

const composer = new Composer<Ctx>();

composer.callbackQuery("split:start", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (!ctx.session.videoFileId) {
    await ctx.reply("No video uploaded yet. Tap Upload Video to start.", {
      reply_markup: inlineKeyboard([
        [inlineButton("Upload Video", "upload:start")],
        [inlineButton("Back to menu", "menu:main")],
      ]),
    });
    return;
  }
  ctx.session.step = "selecting_split";
  await ctx.reply("How many parts should I split the video into?", {
    reply_markup: inlineKeyboard([
      [inlineButton("2 parts", "upload:split:2"), inlineButton("3 parts", "upload:split:3")],
      [inlineButton("4 parts", "upload:split:4"), inlineButton("5 parts", "upload:split:5")],
      [inlineButton("Back to menu", "menu:main")],
    ]),
  });
});

export default composer;
