import { Client, Events, GatewayIntentBits } from "discord.js";
import { evaluateIntro, formatWelcome, loadConfig } from "./logic.mjs";

const config = loadConfig(process.env);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`[demukae-bot] ログイン完了: ${readyClient.user.tag}`);
  console.log(
    `[demukae-bot] 監視チャンネル=${config.introChannelId} / 付与ロール=${config.memberRoleId} / 最小文字数=${config.minLength}`,
  );
});

client.on(Events.MessageCreate, async (message) => {
  if (!message.guild || !message.member) return;

  const decision = evaluateIntro(
    {
      channelId: message.channelId,
      isBot: message.author.bot,
      isSystem: message.system,
      hasRole: message.member.roles.cache.has(config.memberRoleId),
      content: message.content,
    },
    config,
  );
  if (decision.action !== "grant") return;

  try {
    await message.member.roles.add(config.memberRoleId, "自己紹介投稿による自動ロール付与");
  } catch (err) {
    console.error(
      `[demukae-bot] ロール付与に失敗しました（user=${message.author.id}）。Botの「ロールの管理」権限と、Bot自身のロールが対象ロールより上位にあるかを確認してください:`,
      err?.message ?? err,
    );
    return;
  }

  if (config.welcomeEmoji) {
    await message.react(config.welcomeEmoji).catch((err) => {
      console.warn(`[demukae-bot] リアクション追加に失敗: ${err?.message ?? err}`);
    });
  }

  const replyText = formatWelcome({ userId: message.author.id, config });
  if (replyText) {
    await message.reply({
      content: replyText,
      allowedMentions: { users: [message.author.id], repliedUser: false },
    }).catch((err) => {
      console.warn(`[demukae-bot] 返信送信に失敗: ${err?.message ?? err}`);
    });
  }
});

client.login(config.token);
