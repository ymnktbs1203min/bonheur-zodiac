import { invokeLLM } from "./_core/llm";
import crypto from "crypto";
import type { TextContent } from "./_core/llm";

interface FortuneGenerationInput {
  dateKey: string;
  zodiac: string;
  color: string;
  weather: string;
  intensity: string;
  serverSalt?: string;
}

/**
 * シード値を生成（決定論的な結果生成用）
 */
export function generateSeed(input: FortuneGenerationInput): string {
  const salt = input.serverSalt || process.env.JWT_SECRET || "default-salt";
  const combined = `${input.dateKey}|${input.zodiac}|${input.color}|${input.weather}|${input.intensity}`;
  return crypto.createHmac("sha256", salt).update(combined).digest("hex");
}

/**
 * 占い結果をLLMで生成
 */
export async function generateFortuneMessage(
  input: FortuneGenerationInput
): Promise<string> {
  const prompt = `あなたは占い師です。以下の情報に基づいて、短くて実用的な占いメッセージを生成してください。

【入力情報】
- 星座: ${input.zodiac}
- 気分の色: ${input.color}
- 天気: ${input.weather}
- 強さ: ${input.intensity}
- 日付: ${input.dateKey}

【出力要件】
1. 短い導入（1行）
2. 具体的な行動提案（1-2行）
3. 注意点または励まし（1行）
4. 全体で3-4行程度
5. 詩的かつ実用的なバランスを保つ
6. 医療や金融アドバイスは含めない
7. 個人情報を含めない

占いメッセージを生成してください：`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a mystical fortune teller who creates poetic yet practical daily fortune messages in Japanese. Keep messages concise and inspiring.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const content = response.choices?.[0]?.message?.content;
    const message = typeof content === 'string' ? content : '';
    return message.trim();
  } catch (error) {
    console.error("[Fortune Generator] Failed to generate fortune:", error);
    // フォールバック：テンプレートベースの結果を返す
    return generateFallbackFortune(input);
  }
}

/**
 * LLM生成失敗時のフォールバック占い結果
 */
function generateFallbackFortune(input: FortuneGenerationInput): string {
  const templates = {
    intro: [
      `${input.zodiac}のあなたへ。`,
      `今日の${input.zodiac}は特別な一日。`,
      `${input.zodiac}よ、耳を傾けて。`,
    ],
    action: [
      `${input.weather}の空と「${input.color}」が重なる今日は、小さな選択を丁寧に。5分の整えが運を前に運びます。`,
      `${input.color}の気分で${input.weather}を見つめる。その視点が今日のあなたの力になります。`,
      `${input.intensity}の強さで、${input.weather}の中を歩む。${input.color}の心で新しい道を見つけましょう。`,
    ],
    note: [
      "焦らず、今この瞬間を大切に。",
      "小さな幸せを見逃さないで。",
      "あなたの直感を信じてください。",
    ],
  };

  const intro =
    templates.intro[Math.floor(Math.random() * templates.intro.length)];
  const action =
    templates.action[Math.floor(Math.random() * templates.action.length)];
  const note = templates.note[Math.floor(Math.random() * templates.note.length)];

  return `${intro}\n${action}\n${note}`;
}

/**
 * 占い結果を生成・保存
 */
export async function generateAndSaveFortune(
  input: FortuneGenerationInput,
  createFortuneDb: (fortune: any) => Promise<any>
) {
  const seed = generateSeed(input);
  const message = await generateFortuneMessage(input);

  const fortuneData = {
    dateKey: input.dateKey,
    zodiac: input.zodiac,
    color: input.color,
    weather: input.weather,
    intensity: input.intensity,
    message,
    seed,
    locked: 1, // 生成直後はロック
  };

  const result = await createFortuneDb(fortuneData);
  return { ...fortuneData, id: result?.insertId };
}


/**
 * Gemini APIで占い結果を生成（互換性を持たせるためのラッパー）
 */
export async function generateFortuneWithGemini(
  zodiac: string,
  color: string,
  weather: string,
  intensity: string
): Promise<string> {
  const input: FortuneGenerationInput = {
    dateKey: new Date().toISOString().split('T')[0],
    zodiac,
    color,
    weather,
    intensity,
  };
  return generateFortuneMessage(input);
}
