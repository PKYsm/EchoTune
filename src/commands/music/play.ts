import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember } from 'discord.js';
import { EchoTuneClient } from '../../bot';
import { container, success, error, ephemeralCV2, cv2 } from '../../ui/containers';
import { GuildPlayer } from '../../managers/PlayerManager';
import { KazagumoTrack } from 'kazagumo';

export default {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Plays a song or playlist')
    .addStringOption(o => o.setName('query').setDescription('The song title or URL').setRequired(true)),
  aliases: ['p'],
  category: 'music',

  async execute(interaction: ChatInputCommandInteraction, client: EchoTuneClient) {
    const query = interaction.options.getString('query', true);
    if (!query) {
      return interaction.reply(ephemeralCV2(error('Please provide a query or URL!')) as any);
    }
    const member = interaction.member as GuildMember;
    const voiceChannel = member.voice.channel;

    if (!voiceChannel) {
      return interaction.reply(ephemeralCV2(error('You need to be in a voice channel to play music!')) as any);
    }

    let player = client.music.players.get(interaction.guildId!);
    if (!player) {
      player = await client.music.createPlayer({
        guildId: interaction.guildId!,
        textId: interaction.channelId,
        voiceId: voiceChannel.id,
        volume: 100,
      });
    }

    let guildPlayer = client.guildPlayers.get(interaction.guildId!);
    if (!guildPlayer) {
      guildPlayer = new GuildPlayer(player);
      client.guildPlayers.set(interaction.guildId!, guildPlayer);
    }
    guildPlayer.textChannelId = interaction.channelId;
    guildPlayer.isStopped = false;

    const userConfig = await client.db.userConfig.findUnique({ where: { userId: interaction.user.id } });
    const dbEngine = userConfig?.searchEngine || 'spsearch';
    
    const engineMap: Record<string, string> = {
      'ytsearch': 'ytsearch',
      'scsearch': 'scsearch',
      'spsearch': 'spsearch',
      'dzsearch': 'dzsearch',
      'jssearch': 'jssearch'
    };
    const primaryEngine = engineMap[dbEngine] || 'spsearch';
    const fallbackOrder = ['spsearch', 'dzsearch', 'youtube_music'];
    const enginesToTry = [primaryEngine, ...fallbackOrder.filter(e => e !== primaryEngine)];

    // --- SHOUKAKU DIRECT FETCH LOGIC (BYPASS KAZAGUMO WRAPPER) ---
    const node = client.music.shoukaku.getIdealNode();
    if (!node) {
        return interaction.reply(ephemeralCV2(error('Music servers are currently unavailable.')) as any);
    }

    let resData: any = null;
    let kazaTracks: KazagumoTrack[] = [];
    const isUrl = /^https?:\/\//.test(query);

    for (const engine of enginesToTry) {
      try {
        const searchQuery = isUrl ? query : `${engine}:${query}`;
        
        // Directly query Lavalink via Shoukaku's REST to prevent engine tampering
        const attempt = await node.rest.resolve(searchQuery);
        
        if (attempt && ['search', 'track', 'playlist'].includes(attempt.loadType)) {
          resData = attempt;
          
          let rawTracks = [];
          if (attempt.loadType === 'playlist') rawTracks = attempt.data.tracks;
          else if (attempt.loadType === 'search') rawTracks = attempt.data;
          else if (attempt.loadType === 'track') rawTracks = [attempt.data];

          if (rawTracks.length > 0) {
            // Convert raw Lavalink tracks to Kazagumo tracks manually
            kazaTracks = rawTracks.map((t: any) => new KazagumoTrack(t, interaction.user));
            break;
          }
        }
      } catch (e) {
        continue;
      }
      
      if (isUrl) break;
    }

    if (!kazaTracks.length) {
      return interaction.reply(ephemeralCV2(error('No results found.')) as any);
    }

    if (resData.loadType === 'playlist') {
      for (const track of kazaTracks) player.queue.add(track);
      await interaction.reply(cv2(success(`Added ${kazaTracks.length} tracks from playlist **${resData.data?.info?.name || 'Unknown'}** to the queue.`)) as any);
    } else {
      player.queue.add(kazaTracks[0]);
      await interaction.reply(cv2(success(`Added **${kazaTracks[0].title}** to the queue.`)) as any);
    }

    if (!player.playing && !player.paused) {
      player.play();
    } else {
      await guildPlayer.resendPanel(client);
    }
  }
};
import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember } from 'discord.js';
import { EchoTuneClient } from '../../bot';
import { container, success, error, ephemeralCV2, cv2 } from '../../ui/containers';
import { GuildPlayer } from '../../managers/PlayerManager';

export default {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Plays a song or playlist')
    .addStringOption(o => o.setName('query').setDescription('The song title or URL').setRequired(true)),
  aliases: ['p'],
  category: 'music',

  async execute(interaction: ChatInputCommandInteraction, client: EchoTuneClient) {
    const query = interaction.options.getString('query', true);
    if (!query) {
      return interaction.reply(ephemeralCV2(error('Please provide a query or URL!')) as any);
    }
    const member = interaction.member as GuildMember;
    const voiceChannel = member.voice.channel;

    if (!voiceChannel) {
      return interaction.reply(ephemeralCV2(error('You need to be in a voice channel to play music!')) as any);
    }

    let player = client.music.players.get(interaction.guildId!);
    if (!player) {
      player = await client.music.createPlayer({
        guildId: interaction.guildId!,
        textId: interaction.channelId,
        voiceId: voiceChannel.id,
        volume: 100,
      });
    }

    let guildPlayer = client.guildPlayers.get(interaction.guildId!);
    if (!guildPlayer) {
      guildPlayer = new GuildPlayer(player);
      client.guildPlayers.set(interaction.guildId!, guildPlayer);
    }
    guildPlayer.textChannelId = interaction.channelId;
    guildPlayer.isStopped = false;

    const userConfig = await client.db.userConfig.findUnique({ where: { userId: interaction.user.id } });
    const dbEngine = userConfig?.searchEngine || 'spsearch';
    
    // These map straight to the Lavalink node's own search prefixes (as confirmed via
    // `loadtracks?identifier=spsearch:...` etc) — no client-side plugin translation needed.
    const engineMap: Record<string, string> = {
      'ytsearch': 'ytsearch',
      'scsearch': 'scsearch',
      'spsearch': 'spsearch',
      'dzsearch': 'dzsearch',
      'jssearch': 'jssearch'
    };
    const primaryEngine = engineMap[dbEngine] || 'spsearch';

    // Default is Spotify. If it (or whichever engine the user picked) comes up empty,
    // cascade through Deezer, then YouTube Music last since it's the most reliable catch-all.
    const fallbackOrder = ['spsearch', 'dzsearch', 'youtube_music'];
    const enginesToTry = [primaryEngine, ...fallbackOrder.filter(e => e !== primaryEngine)];

    let res: any = null;
    
    // Check if the query is a direct URL (Spotify/YouTube/JioSaavn link)
    const isUrl = /^https?:\/\//.test(query);

    for (const engine of enginesToTry) {
      try {
        // Agar URL hai, toh direct query pass karo. Warna text query ke aage prefix lagao (e.g. spsearch:Vaaste)
        const searchQuery = isUrl ? query : `${engine}:${query}`;
        
        // 'engine' parameter hata diya hai taaki Wrapper/Library default YouTube search force na kare
        const attempt = await client.music.search(searchQuery, { requester: interaction.user });
        
        if (attempt?.tracks?.length) {
          res = attempt;
          break;
        }
      } catch (e) {
        continue;
      }
      
      // Agar input direct URL tha, toh fallback engines try karne ki zaroorat nahi hai
      if (isUrl) break;
    }

    if (!res || !res.tracks.length) {
      return interaction.reply(ephemeralCV2(error('No results found.')) as any);
    }

    if (res.type === 'PLAYLIST') {
      for (const track of res.tracks) player.queue.add(track);
      await interaction.reply(cv2(success(`Added ${res.tracks.length} tracks from playlist **${res.playlistName || 'Unknown'}** to the queue.`)) as any);
      
      if (!player.playing && !player.paused) {
        player.play();
      } else {
        await guildPlayer.resendPanel(client);
      }
    } else {
      player.queue.add(res.tracks[0]);
      await interaction.reply(cv2(success(`Added **${res.tracks[0].title}** to the queue.`)) as any);

      if (!player.playing && !player.paused) {
        player.play();
      } else {
        await guildPlayer.resendPanel(client);
      }
    }
  }
};
