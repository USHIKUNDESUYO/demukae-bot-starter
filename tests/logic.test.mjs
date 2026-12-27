import test from "node:test";
import assert from "node:assert/strict";
import { countMeaningfulChars, evaluateIntro, formatWelcome, loadConfig } from "../src/logic.mjs";

const baseConfig = loadConfig({
  DISCORD_TOKEN: "dummy-token",
  INTRO_CHANNEL_ID: "100",
  MEMBER_ROLE_ID: "200",
  MIN_LENGTH: "15",
  NEXT_CHANNEL_ID: "300",
});

test("countMeaningfulChars: URL・メンション・空白・カスタム絵文字を除いて数える", () => {
  assert.equal(countMeaningfulChars("https://example.com  <@12345> <:wave:999>"), 0);
  assert.equal(countMeaningfulChars("はじめまして！\nデザインをしています。"), 18);
});

test("loadConfig: 必須環境変数が欠けると明示的にエラーを投げる", () => {
  assert.throws(() => loadConfig({}), /DISCORD_TOKEN, INTRO_CHANNEL_ID, MEMBER_ROLE_ID/);
  assert.throws(
    () => loadConfig({ DISCORD_TOKEN: "t", INTRO_CHANNEL_ID: "1", MEMBER_ROLE_ID: "2", MIN_LENGTH: "-1" }),
    /MIN_LENGTH/,
  );
});

test("evaluateIntro: 条件を満たす自己紹介のみロール付与対象になる", () => {
  assert.equal(
    evaluateIntro({ channelId: "100", isBot: false, isSystem: false, hasRole: false, content: "はじめまして！Web制作をしています。よろしくお願いします！" }, baseConfig).action,
    "grant",
  );
  assert.equal(
    evaluateIntro({ channelId: "100", isBot: true, isSystem: false, hasRole: false, content: "長い自己紹介メッセージです。よろしくお願いします。" }, baseConfig).reason,
    "bot_or_system",
  );
  assert.equal(
    evaluateIntro({ channelId: "999", isBot: false, isSystem: false, hasRole: false, content: "長い自己紹介メッセージです。よろしくお願いします。" }, baseConfig).reason,
    "other_channel",
  );
  assert.equal(
    evaluateIntro({ channelId: "100", isBot: false, isSystem: false, hasRole: true, content: "長い自己紹介メッセージです。よろしくお願いします。" }, baseConfig).reason,
    "already_has_role",
  );
  assert.equal(
    evaluateIntro({ channelId: "100", isBot: false, isSystem: false, hasRole: false, content: "よろしく！" }, baseConfig).reason,
    "too_short",
  );
});

test("formatWelcome: メンションと次チャンネル案内を差し込む", () => {
  assert.equal(
    formatWelcome({ userId: "42", config: baseConfig }),
    "<@42> さん、自己紹介ありがとうございます！メンバーロールを付与しました。まずは <#300> をご覧ください。",
  );
  const silent = loadConfig({ DISCORD_TOKEN: "t", INTRO_CHANNEL_ID: "1", MEMBER_ROLE_ID: "2", WELCOME_TEMPLATE: "" });
  assert.equal(formatWelcome({ userId: "42", config: silent }), null);
});
