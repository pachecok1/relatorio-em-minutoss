export async function POST(req) {
  try {
    const { clientName, period, metrics, notes } = await req.json();

    if (!clientName || !metrics || metrics.length === 0) {
      return Response.json({ error: "Faltam dados." }, { status: 400 });
    }

    const metricsList = metrics.map((m) => `${m.label}: ${m.value}`).join("\n");
    const prompt = `Você é um analista de marketing escrevendo um relatório para o cliente final de uma agência/freelancer. Seja claro, direto, sem jargão excessivo, tom profissional e confiante.

Cliente: ${clientName}
Período: ${period || "não informado"}
Métricas brutas:
${metricsList}
Observações do freelancer: ${notes || "nenhuma"}

Responda SOMENTE com um JSON válido, sem markdown, sem crases, no formato exato:
{
  "resumo": "um parágrafo (3-4 frases) resumindo a performance do período em linguagem simples para o cliente",
  "destaques": ["3 a 4 destaques curtos, cada um uma frase, com base nas métricas fornecidas"],
  "proximos_passos": ["2 a 3 próximos passos ou recomendações curtas e acionáveis"]
}`;

    const model = "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    });

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    return Response.json(parsed);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Não deu pra gerar o relatório." }, { status: 500 });
  }
}
