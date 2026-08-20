import { ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } from 'discord.js';
import emojis from '../utils/emojis';


export function createMusicButtons(guildId: string, isPlaying: boolean, loopMode: number, autoplay: boolean = false) {
  const row1 = [
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:autoplay:${guildId}`)
      .setEmoji(emojis.music.autoplay)
      .setStyle(autoplay ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:prev:${guildId}`)
      .setEmoji(emojis.music.prev)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:pause:${guildId}`)
      .setEmoji(isPlaying ? emojis.music.pause : emojis.music.play)
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:skip:${guildId}`)
      .setEmoji(emojis.music.next)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:loop:${guildId}`)
      .setEmoji(emojis.music.loop)
      .setStyle(loopMode > 0 ? ButtonStyle.Success : ButtonStyle.Secondary),
  ];

  const row2 = [
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:shuffle:${guildId}`)
      .setEmoji(emojis.music.shuffle)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:rewind:${guildId}`)
      .setEmoji(emojis.music.back)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:stop:${guildId}`)
      .setEmoji(emojis.music.stop)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:forward:${guildId}`)
      .setEmoji(emojis.music.forward)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`EchoTuneX:heart:${guildId}`)
      .setEmoji(emojis.music.like)
      .setStyle(ButtonStyle.Secondary),
  ];

  return { row1, row2 };
}
