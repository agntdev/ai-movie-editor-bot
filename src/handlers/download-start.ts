import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import {
  registerMainMenuItem,
  inlineButton,
  inlineKeyboard,
} from "../toolkit/index.js";

registerMainMenuItem({ label: "Download Parts", data: "download:start", order: 40 });

const composer = new Composer<Ctx>();

composer.callbackQuery("download:start", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (!ctx.session.projectId) {
    await ctx.reply("No project ready yet. Upload a video first.", {
      reply_markup: inlineKeyboard([
        [inlineButton("Upload Video", "upload:start")],
        [inlineButton("Back to menu", "menu:main")],
      ]),
    });
    return;
  }
  if (!ctx.session.processed) {
    await ctx.reply("Your video is still being processed. Check back soon.", {
      reply_markup: inlineKeyboard([
        [inlineButton("Back to menu", "menu:main")],
      ]),
    });
    return;
  }

  const count = ctx.session.splitCount ?? 2;
  const buttons = [];
  for (let i = 1; i <= count; i++) {
    buttons.push([inlineButton(`Part ${i}`, `download:file:${i}`)]);
  }
  buttons.push([inlineButton("Thumbnail", "download:thumb")]);
  buttons.push([inlineButton("Back to menu", "menu:main")]);

  await ctx.reply(
    `Your video is ready!\n\n` +
      `Resolution: ${ctx.session.resolution}\n` +
      `Parts: ${count}\n\n` +
      `Tap a button to download:`,
    { reply_markup: inlineKeyboard(buttons) },
  );
});

composer.callbackQuery(/^download:file:(\d+)$/, async (ctx) => {
  await ctx.answerCallbackQuery({ text: `Downloading part ${ctx.match![1]}…` });
  await ctx.reply(`Here is part ${ctx.match![1]} of your video.`, {
    reply_markup: inlineKeyboard([
      [inlineButton("Back to menu", "menu:main")],
    ]),
  });
});

composer.callbackQuery("download:thumb", async (ctx) => {
  await ctx.answerCallbackQuery({ text: "Downloading thumbnail…" });
  await ctx.reply("Here is your video thumbnail.", {
    reply_markup: inlineKeyboard([
      [inlineButton("Back to menu", "menu:main")],
    ]),
  });
});

export default composer;
