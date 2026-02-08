// supabase/functions/estimate-notes/index.ts
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");

if (!GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY is not set in Supabase secrets");
}

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        { status: 405 }
      );
    }

    const { notes } = await req.json();

    if (!notes || typeof notes !== "string" || notes.trim().length === 0) {
      return new Response(
        JSON.stringify({
          extra_cost: 0,
          reason: "Дополнительных задач нет",
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    const prompt = `
Ты ассистент клининговой компании.
Твоя задача — оценить дополнительную стоимость клининга в тенге.

Правила:
- Верни ТОЛЬКО JSON, без текста
- Формат:
  {
    "extra_cost": number,
    "reason": "кратко"
  }
- Минимум: 0
- Максимум: 15000
- Если запрос НЕ относится к клинингу — extra_cost = 0
- Не выдумывай сложные услуги

Примеры:
"убрать за шкафом" -> 1000–3000
"помыть окна" -> 3000–7000
"почистить духовку" -> 1000–3000
"просто привет" -> 0

Примечание клиента:
"${notes}"
`;

    const groqRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          temperature: 0.2,
          messages: [
            { role: "user", content: prompt }
          ],
        }),
      }
    );

    const groqData = await groqRes.json();

    let parsed;
    try {
      parsed = JSON.parse(groqData.choices[0].message.content);
    } catch {
      parsed = { extra_cost: 0, reason: "Не удалось оценить автоматически" };
    }

    const extraCost = Math.min(
      15000,
      Math.max(0, Number(parsed.extra_cost) || 0)
    );

    return new Response(
      JSON.stringify({
        extra_cost: extraCost,
        reason: parsed.reason || "Дополнительные работы",
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (err) {
    return new Response(
      JSON.stringify({
        extra_cost: 0,
        reason: "Ошибка оценки, уточним по телефону",
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  }
});