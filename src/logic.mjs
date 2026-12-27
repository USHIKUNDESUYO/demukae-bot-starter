/**
 * 出迎えBotの判定・設定・文面整形ロジック（Discord通信に依存しない純粋関数）
 */

const URL_RE = /https?:\/\/\S+/gi;
const CUSTOM_EMOJI_RE = /<a?:\w+:\d+>/g;
const MENTION_RE = /<[@#][!&]?\d+>/g;
const WHITESPACE_RE = /[\s\u3000]+/g;

/**
 * URL・メンション・カスタム絵文字・空白を除いた実質文字数を数える。
 * 「こんにちは」だけの極短投稿やURL貼り付けのみでロールが付くのを防ぐ。
 */
export function countMeaningfulChars(text) {
  const cleaned = String(text ?? "")
    .replace(URL_RE, "")
    .replace(CUSTOM_EMOJI_RE, "")
    .replace(MENTION_RE, "")
    .replace(WHITESPACE_RE, "");
  return [...cleaned].length;
}

/**
 * 環境変数からBot設定を読み込んで検証する。
 */
export function loadConfig(env = process.env) {
  const token = String(env.DISCORD_TOKEN ?? "").trim();
  const introChannelId = String(env.INTRO_CHANNEL_ID ?? "").trim();
  const memberRoleId = String(env.MEMBER_ROLE_ID ?? "").trim();
  const missing = [];
  if (!token) missing.push("DISCORD_TOKEN");
  if (!introChannelId) missing.push("INTRO_CHANNEL_ID");
  if (!memberRoleId) missing.push("MEMBER_ROLE_ID");
  if (missing.length) {
    throw new Error(`必須の環境変数が未設定です: ${missing.join(", ")}`);
  }

  const rawMin = env.MIN_LENGTH === undefined || env.MIN_LENGTH === "" ? 20 : Number(env.MIN_LENGTH);
  if (!Number.isFinite(rawMin) || rawMin < 0) {
    throw new Error(`MIN_LENGTH は 0 以上の数値にしてください（指定値: ${env.MIN_LENGTH}）`);
  }

  return {
    token,
    introChannelId,
    memberRoleId,
    minLength: Math.floor(rawMin),
    welcomeEmoji: env.WELCOME_EMOJI === undefined ? "👋" : String(env.WELCOME_EMOJI).trim(),
    nextChannelId: String(env.NEXT_CHANNEL_ID ?? "").trim(),
    welcomeTemplate:
      env.WELCOME_TEMPLATE === undefined
        ? "{user} さん、自己紹介ありがとうございます！メンバーロールを付与しました。{next}"
        : String(env.WELCOME_TEMPLATE).trim(),
  };
}

/**
 * 投稿が出迎え・ロール付与の対象かを判定する。
 * @returns {{ action: "grant" | "ignore", reason: string, charCount?: number }}
 */
export function evaluateIntro({ channelId, isBot, isSystem, hasRole, content }, config) {
  if (isBot || isSystem) return { action: "ignore", reason: "bot_or_system" };
  if (channelId !== config.introChannelId) return { action: "ignore", reason: "other_channel" };
  if (hasRole) return { action: "ignore", reason: "already_has_role" };

  const charCount = countMeaningfulChars(content);
  if (charCount < config.minLength) {
    return { action: "ignore", reason: "too_short", charCount };
  }
  return { action: "grant", reason: "ok", charCount };
}

/**
 * 出迎え返信メッセージを生成する（テンプレートが空なら null）。
 */
export function formatWelcome({ userId, config }) {
  if (!config.welcomeTemplate) return null;
  const next = config.nextChannelId ? `まずは <#${config.nextChannelId}> をご覧ください。` : "";
  return config.welcomeTemplate
    .replaceAll("{user}", `<@${userId}>`)
    .replaceAll("{next}", next)
    .trim();
}
