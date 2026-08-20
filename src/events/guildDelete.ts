import { Guild } from 'discord.js';
import { EchoTuneClient } from '../bot';
import { Logger } from '../utils/logger';

export default {
  name: 'guildDelete',
  once: false,
  async execute(guild: Guild, client: EchoTuneClient) {
    await Logger.logGuild(guild, 'LEAVE');
  }
};
