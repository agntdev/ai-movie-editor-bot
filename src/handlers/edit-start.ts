import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import {
  registerMainMenuItem,
  inlineButton,
  inlineKeyboard,
} from "../toolkit/index.js";

registerMainMenuItem({ label: "Edit Video", data: "edit:start", order: 20 });

const composer = new Composer<Ctx>();

composer.callbackQuery("edit:start", async (ctx) => {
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
  ctx.session.step = "selecting_resolution";
  await ctx.reply(
    `Current resolution: ${ctx.session.resolution ?? "1080p"}\n\nPick a new resolution:`,
    {
      reply_markup: inlineKeyboard([
        [inlineButton("1080p", "edit:res:1080p")],
        [inlineButton("720p", "edit:res:720p")],
        [inlineButton("480p", "edit:res:480p")],
        [inlineButton("Back to menu", "menu:main")],
      ]),
    },
  );
});

composer.callbackQuery(/^edit:res:(.+)$/, async (ctx) => {
  await ctx.answerCallbackQuery();
  if (ctx.session.step !== "selecting_resolution") return;
  const res = ctx.match![1];
  ctx.session.resolution = res;
  ctx.session.step = "idle";
  await ctx.reply(`Resolution updated to ${res}.`, {
    reply_markup: inlineKeyboard([
      [inlineButton("Back to menu", "menu:main")],
    ]),
  });
});

export default composer;
