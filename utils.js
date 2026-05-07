import * as cheerio from "cheerio";
import OpenAI from "openai"

export const fetchArticle = async (url) => {
    const html = await fetch(url).then(res => res.text());
    const $ = cheerio.load(html);
    const text = $("article").text() || $("main").text() || $("body").text();

    return text.replace(/\s+/g, " ").trim().slice(0, 12000);
}

const client = new OpenAI({
    apiKey: process.env.AI_KEY,
    baseURL: process.env.AI_URL
});

export const summarize = async (text) => {
    const response = await client.chat.completions.create({
        model: process.env.AI_MODEL,
        messages: [
            {
                role: "system",
                content: 'Ты помогаешь решить, стоит ли читать статью. Ответь строго в формате:\n' +
                    '\n' +
                    ' О чём статья (одно предложение)\n' +
                    ' Главная мысль\n' +
                    ' 3–5 ключевых выводов (буллетами)\n' +
                    ' Время чтения оригинала\n' +
                    ' Стоит ли читать целиком (да / нет / по диагонали) и почему\n' +
                    '\n' +
                    'Без воды, без вступлений, без "в этой статье автор рассказывае'
            },
            {
                role: "user",
                content: text
            }
        ]
    })
    return response.choices[0].message.content
}