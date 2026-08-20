import { CommandInteraction, SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';
import { EchoTuneClient } from '../bot';

export interface Command {
  data: any;
  category?: string;
  execute: (interaction: ChatInputCommandInteraction, client: EchoTuneClient) => Promise<void>;
  prefixExecute?: (client: EchoTuneClient, message: any, args: string[]) => Promise<void>;
  aliases?: string[];
  premiumTier?: number;
  djOnly?: boolean;
}
