import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { inlineButton, inlineKeyboard } from "../toolkit/index.js";

const composer = new Composer<Ctx>();

composer.callbackQuery("preset:save", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (!ctx.session.resolution || !ctx.session.splitCount) {
    await ctx.reply("Nothing to save yet. Process a video first.", {
      reply_markup: inlineKeyboard([
        [inlineButton("Back to menu", "menu:main")],
      ]),
    });
    return;
  }
  ctx.session.step = "awaiting_preset_name";
  await ctx.reply("What should I call this preset?", {
    reply_markup: {
      force_reply: true,
      input_field_placeholder: "Type a preset name…",
    },
  });
});

composer.on("message:text", async (ctx, next) => {
  if (ctx.session.step !== "awaiting_preset_name") return next();
  const name = ctx.message.text.trim();
  if (name.length < 1 || name.length > 32) {
    await ctx.reply("Name must be 1–32 characters. Try again.");
    return;
  }
  if (!ctx.session.presets) ctx.session.presets = [];
  ctx.session.presets.push({
    name,
    resolution: ctx.session.resolution ?? "1080p",
    splitCount: ctx.session.splitCount ?? 2,
  });
  ctx.session.step = "idle";
  await ctx.reply(`Preset "${name}" saved.`, {
    reply_markup: inlineKeyboard([
      [inlineButton("Back to menu", "menu:main")],
    ]),
  });
});

composer.callbackQuery("preset:list", async (ctx) => {
  await ctx.answerCallbackQuery();
  const presets = ctx.session.presets;
  if (!presets || presets.length === 0) {
    await ctx.reply("No presets saved yet. Process a video, then save its settings.", {
      reply_markup: inlineKeyboard([
        [inlineButton("Upload Video", "upload:start")],
        [inlineButton("Back to menu", "menu:main")],
      ]),
    });
    return;
  }
  const buttons = presets.map((p, i) => [
    inlineButton(`${p.name} (${p.resolution}, ${p.splitCount} parts)`, `preset:apply:${i}`),
  ]);
  buttons.push([inlineButton("Back to menu", "menu:main")]);
  await ctx.reply("Pick a preset to apply:", {
    reply_markup: inlineKeyboard(buttons),
  });
});

composer.callbackQuery(/^preset:apply:(\d+)$/, async (ctx) => {
  await ctx.answerCallbackQuery();
  const idx = parseInt(ctx.match![1], 10);
  const presets = ctx.session.presets;
  if (!presets || !presets[idx]) {
    await ctx.reply("Preset not found.", {
      reply_markup: inlineKeyboard([
        [inlineButton("Back to menu", "menu:main")],
      ]),
    });
    return;
  }
  const preset = presets[idx];
  ctx.session.resolution = preset.resolution;
  ctx.session.splitCount = preset.splitCount;
  ctx.session.step = "selecting_split";
  await ctx.reply(
    `Preset "${preset.name}" applied.\n\n` +
      `Resolution: ${preset.resolution}\n` +
      `Parts: ${preset.splitCount}\n\n` +
      `Upload a video to use these settings, or change the split count:`,
    {
      reply_markup: inlineKeyboard([
        [inlineButton("Upload Video", "upload:start")],
        [inlineButton("2 parts", "upload:split:2"), inlineButton("3 parts", "upload:split:3")],
        [inlineButton("4 parts", "upload:split:4"), inlineButton("5 parts", "upload:split:5")],
        [inlineButton("Back to menu", "menu:main")],
      ]),
    },
  );
});

export default composer;
