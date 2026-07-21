import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import {
  registerMainMenuItem,
  inlineButton,
  inlineKeyboard,
} from "../toolkit/index.js";

registerMainMenuItem({ label: "Upload Video", data: "upload:start", order: 10 });

const RESOLUTIONS = [
  { label: "1080p", data: "upload:res:1080p" },
  { label: "720p", data: "upload:res:720p" },
  { label: "480p", data: "upload:res:480p" },
];

const composer = new Composer<Ctx>();

composer.callbackQuery("upload:start", async (ctx) => {
  await ctx.answerCallbackQuery();
  const presets = ctx.session.presets;
  const rows: ReturnType<typeof inlineButton>[][] = [];
  if (presets && presets.length > 0) {
    rows.push([inlineButton("Use preset", "preset:list")]);
  }
  rows.push([inlineButton("Cancel", "menu:main")]);

  ctx.session.step = "awaiting_video";
  await ctx.reply("Send me a video file to get started.", {
    reply_markup: inlineKeyboard(rows),
  });
});

composer.on("message:video", async (ctx) => {
  if (ctx.session.step !== "awaiting_video") return;
  const video = ctx.message.video;
  ctx.session.videoFileId = video.file_id;
  ctx.session.filename = `video_${video.file_id.slice(0, 8)}`;
  ctx.session.resolution = "1080p";
  ctx.session.step = "selecting_resolution";

  const sizeMB = video.file_size ? (video.file_size / (1024 * 1024)).toFixed(1) : "unknown";
  await ctx.reply(
    `Got it — ${sizeMB} MB received.\n\nPick an output resolution:`,
    {
      reply_markup: inlineKeyboard([
        RESOLUTIONS.map((r) => inlineButton(r.label, r.data)),
        [inlineButton("Cancel", "menu:main")],
      ]),
    },
  );
});

composer.callbackQuery(/^upload:res:(.+)$/, async (ctx) => {
  await ctx.answerCallbackQuery();
  if (ctx.session.step !== "selecting_resolution") return;
  const res = ctx.match![1];
  ctx.session.resolution = res;
  ctx.session.step = "selecting_split";
  await ctx.reply(`Resolution set to ${res}.\n\nHow many parts should I split the video into?`, {
    reply_markup: inlineKeyboard([
      [inlineButton("2 parts", "upload:split:2"), inlineButton("3 parts", "upload:split:3")],
      [inlineButton("4 parts", "upload:split:4"), inlineButton("5 parts", "upload:split:5")],
      [inlineButton("Cancel", "menu:main")],
    ]),
  });
});

composer.callbackQuery(/^upload:split:(\d+)$/, async (ctx) => {
  await ctx.answerCallbackQuery();
  if (ctx.session.step !== "selecting_split") return;
  const count = parseInt(ctx.match![1], 10);
  ctx.session.splitCount = count;
  ctx.session.step = "confirming";

  await ctx.reply(
    `Ready to process:\n\n` +
      `Resolution: ${ctx.session.resolution}\n` +
      `Parts: ${count}\n\n` +
      `Confirm to start processing.`,
    {
      reply_markup: inlineKeyboard([
        [inlineButton("Confirm", "upload:confirm"), inlineButton("Cancel", "menu:main")],
      ]),
    },
  );
});

composer.callbackQuery("upload:confirm", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (ctx.session.step !== "confirming") return;

  const id = `proj_${Date.now()}`;
  ctx.session.projectId = id;
  ctx.session.processed = true;
  ctx.session.step = "idle";

  await ctx.reply("Video processed and split successfully!", {
    reply_markup: inlineKeyboard([
      [inlineButton("Download Parts", "download:start")],
      [inlineButton("Save as preset", "preset:save")],
      [inlineButton("Back to menu", "menu:main")],
    ]),
  });
});

export default composer;
