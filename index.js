import { Bot } from 'grammy';
import "dotenv/config";
import {fetchArticle, summarize} from "./utils.js";

const bot = new Bot(process.env.API_KEY);

bot.command("start", ctx => {
    ctx.reply("Кинь сслыку на статью - пришлю выжимку")
});

bot.on("message:text", async ctx => {
    const url = ctx.message.text;

    if(!url.startsWith("http")) {
        return ctx.reply("Это не похоже на ссылку");
    }

    const status = await  ctx.reply("Читаю статью...");
    try {
        const article = await fetchArticle(url);
        await ctx.api.editMessageText(ctx.chat.id, status.message_id, "Думаю...");
        const summary = await summarize(article);
        await ctx.api.editMessageText(ctx.chat.id, status.message_id, summary, {
            parse_mode: "Markdown",
        })
    } catch (e) {
        await  ctx.api.editMessageText(ctx.chat.id, status.message_id, "Не получилось прочитать. Возможно, сайт блокирует парсинг")
    }
})

bot.start();