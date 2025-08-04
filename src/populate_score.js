import { OpenAI } from "openai";
import { env } from "./env.js";

export const populateScore = (db) => {
    if (!env.OPENAI_API_KEY) return db;
    const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

    return Promise.all(db.map(async (item) => {
        if (item.score) return item;

        const response = await openai.chat.completions.create(payloadGenerator({ name: item.name, desciption: item.desciption }));
        try {
            const message = response.choices[0].message.content;
            const obj = JSON.parse(message);
            return {
                ...item,
                reward: obj.reward,
            };
        } catch (error) {
            console.error(error);
            return item;
        }
    }));
}

const payloadGenerator = (project) => ({
    model: "gpt-4",
    messages: [
        {
            role: "system",
            content:
                "Eres un asistente que evalúa ejercicios de programación. Devuelve exclusivamente un JSON en español con los campos 'reward'. No expliques nada.",
        },
        {
            role: "user",
            content: `Dado este ejercicio de programación:\n${JSON.stringify(
                project,
                null,
                2
            )}\n\nAsigna una recompensa del 1 al 50 acorde a la dificultad.\n\nDevuelve solo el JSON.`,
        },
    ],
    temperature: 0.2,
})