import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';
import { EchoTuneClient } from '../../bot';
import { container, error, cv2 } from '../../ui/containers';

export default {
  data: new SlashCommandBuilder()
    .setName('replay')
    .setDescription('Replay the current track from the beginning.'),
  category: 'music',
  aliases: ['replay'],

  async prefixExecute(client: EchoTuneClient, message: any, args: string[]) {
    await this.handleAction(client, message);
  },

  async execute(interaction: ChatInputCommandInteraction, client: EchoTuneClient) {
    await this.handleAction(client, interaction);
  },

  async handleAction(client: EchoTuneClient, context: any) {
    const isInteraction = !!context.isCommand;
    const reply = async (content: any) => {
      if (isInteraction) {
        return context.deferred || context.replied ? context.editReply(content) : context.reply(content);
      }
      return context.reply(content);
    };

    const player = client.music.players.get(context.guildId!);
    if (!player || !player.queue.current) {
      return reply(cv2(container('No track currently playing.', { title: 'EchoTune Music', color: 'error' })) as any);
    }

    const member = context.member || await context.guild.members.fetch(isInteraction ? context.user.id : context.author.id).catch(() => null);
    if (!member || !member.voice.channel || member.voice.channel.id !== player.voiceId) {
      return reply(cv2(container('You must be in the same voice channel as the bot.', { title: 'EchoTune Music', color: 'error' })) as any);
    }

    try {
      await player.seek(0);
      await reply(cv2(container('Replaying the current track.', { title: 'EchoTune Music', color: 'default' })) as any);
    } catch (e: any) {
      await reply(cv2(container(`Failed to replay track: ${e.message}`, { title: 'EchoTune Music', color: 'error' })) as any);
    }
  }
};
