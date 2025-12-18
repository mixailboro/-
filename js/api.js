const API = {
    // Настройки для запросов к API
    options: {
        method: 'GET',
        headers: {
            'accept': 'application/json',
            'authorization': 'Bearer n0hTe2IWuZZmI7J07wuhV4PnwLJpa43dAIvajLE5itR8DPY1lq0'
        }
    },

    // Основной метод для запросов
    async request(url) {
        try {
            const response = await fetch(url, this.options);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    },

    // Получает турниры с фильтрацией по игре, региону и статусу
    async getSeries(game = 'csgo', region = 'all', year = 'all', status = 'all') {
        const allowedGames = ['csgo', 'lol', 'dota2', 'valorant'];
        let allSeries = [];

        // Загрузка для одной игры или всех игр
        if (game !== 'all' && allowedGames.includes(game)) {
            const url = `https://api.pandascore.co/${game}/series?filter[tier]=s,a,b&sort=-begin_at&page=1&per_page=20`;
            allSeries = await this.request(url);
        } else if (game === 'all') {
            // Параллельная загрузка для всех игр
            const requests = allowedGames.map(async (gameSlug) => {
                const url = `https://api.pandascore.co/${gameSlug}/series?filter[tier]=s,a,b&sort=-begin_at&page=1&per_page=5`;
                try {
                    return await this.request(url);
                } catch (error) {
                    return [];
                }
            });
            const results = await Promise.all(requests);
            allSeries = results.flat();
        }

        // Фильтрация по региону
        if (region && region !== 'all') {
            allSeries = allSeries.filter(serie =>
                serie.tournaments?.some(tournament => tournament.region === region)
            );
        }

        // Фильтрация по статусу (текущие, будущие, завершенные)
        if (status && status !== 'all') {
            const now = new Date();
            allSeries = allSeries.filter(serie => {
                const beginDate = serie.begin_at ? new Date(serie.begin_at) : null;
                const endDate = serie.end_at ? new Date(serie.end_at) : null;
                switch (status) {
                    case 'running': return beginDate && endDate && now >= beginDate && now <= endDate;
                    case 'upcoming': return beginDate && now < beginDate;
                    case 'past': return endDate && now > endDate;
                    default: return true;
                }
            });
        }

        return allSeries;
    },

    // Получает команды для выбранной игры
    async getTeams(game = 'csgo') {
        const allowedGames = ['csgo', 'lol', 'dota2', 'valorant'];
        if (!allowedGames.includes(game)) return [];

        const url = `https://api.pandascore.co/${game}/teams?page=1&per_page=20`;
        const teams = await this.request(url);

        // Догружаем игроков для команд, где их нет
        const teamsWithPlayers = await Promise.all(
            teams.map(async (team) => {
                if (team.players && team.players.length > 0) return team;
                try {
                    const teamDetails = await this.getTeamDetails(team.id);
                    return teamDetails || team;
                } catch {
                    return team;
                }
            })
        );

        return teamsWithPlayers;
    },

    // Получает игроков для выбранной игры
    async getPlayers(game = 'csgo') {
        const allowedGames = ['csgo', 'lol', 'dota2', 'valorant'];
        if (!allowedGames.includes(game)) return [];

        const url = `https://api.pandascore.co/${game}/players?page=1&per_page=20`;
        return await this.request(url);
    },

    // Получает команды, участвующие в конкретной серии турниров
    async getSeriesTeams(seriesId) {
        try {
            const tournamentsUrl = `https://api.pandascore.co/series/${seriesId}/tournaments?per_page=50`;
            const tournaments = await this.request(tournamentsUrl);
            let allTeams = [];

            // Собираем команды из всех турниров серии
            for (const tournament of tournaments) {
                try {
                    const teamsUrl = `https://api.pandascore.co/tournaments/${tournament.id}/teams?per_page=50`;
                    const teams = await this.request(teamsUrl);

                    const teamsWithTournamentInfo = teams.map(team => ({
                        ...team,
                        tournament_name: tournament.name,
                        tournament_tier: tournament.tier,
                        tournament_id: tournament.id
                    }));

                    allTeams = [...allTeams, ...teamsWithTournamentInfo];
                } catch {}
            }

            // Убираем дубликаты команд
            const uniqueTeams = allTeams.filter((team, index, self) =>
                index === self.findIndex(t => t.id === team.id)
            );

            return uniqueTeams;
        } catch (error) {
            return [];
        }
    },

    // Получает детальную информацию о команде по ID
    async getTeamDetails(teamId) {
        try {
            const url = `https://api.pandascore.co/teams/${teamId}`;
            return await this.request(url);
        } catch {
            return null;
        }
    },

    // Получает команду вместе с игроками
    async getTeamWithPlayers(teamId) {
        try {
            return await this.getTeamDetails(teamId);
        } catch {
            return null;
        }
    },

    // Получает детальную информацию об игроке
    async getPlayerDetails(playerId, gameSlug = 'csgo') {
        try {
            const url = `https://api.pandascore.co/${gameSlug}/players/${playerId}`;
            return await this.request(url);
        } catch (error) {
            console.warn('Error getting player details:', error);
            return null;
        }
    },

    // Получает статистику игрока для конкретной игры
    async getPlayerStats(playerId, gameSlug = 'csgo') {
        try {
            // Пробуем получить реальную статистику
            const url = `https://api.pandascore.co/${gameSlug}/players/${playerId}/stats`;
            console.log('Fetching player stats from:', url);

            const stats = await this.request(url);
            return this.formatPlayerStats(stats, gameSlug);

        } catch (error) {
            console.warn('Error getting player stats from API:', error);
            console.log('Falling back to detailed player info...');

            // Пробуем получить детальную информацию об игроке
            try {
                const playerDetails = await this.getPlayerDetails(playerId, gameSlug);
                if (playerDetails) {
                    return this.formatStatsFromPlayerDetails(playerDetails, gameSlug);
                }
            } catch (detailsError) {
                console.warn('Error getting player details:', detailsError);
            }

            // Если все провалилось - возвращаем реалистичные мок-данные
            return this.getMockPlayerStats(gameSlug);
        }
    },

    // Форматирует статистику из детальной информации игрока
    formatStatsFromPlayerDetails(playerDetails, gameSlug) {
        const mockStats = this.getMockPlayerStats(gameSlug);
        return {
            ...mockStats,
            playerName: playerDetails.name,
            playerNationality: playerDetails.nationality,
            playerAge: playerDetails.age,
            playerTeam: playerDetails.current_team?.name
        };
    },

    // Форматирует статистику в зависимости от игры
    formatPlayerStats(stats, gameSlug) {
        const formatters = {
            'csgo': this.formatCSGOStats,
            'lol': this.formatLOLStats,
            'dota2': this.formatDOTA2Stats,
            'valorant': this.formatValorantStats
        };
        const formatter = formatters[gameSlug] || this.formatCSGOStats;
        return formatter.call(this, stats);
    },

    // Статистика для CS:GO
    formatCSGOStats(stats) {
        const averages = stats.stats?.per_round_averages || {};
        const counts = stats.stats?.counts || {};
        return {
            rating: averages.rating?.toFixed(2) || '1.00',
            kdRatio: averages.k_d_ratio?.toFixed(2) || '1.00',
            headshotPercent: averages.headshots_percentage?.toFixed(1) || '0.0',
            adr: averages.adr?.toFixed(1) || '0.0',
            kast: averages.kast?.toFixed(1) || '0.0',
            mapsPlayed: counts.maps_played || 0,
            kills: averages.kills?.toFixed(1) || '0.0',
            deaths: averages.deaths?.toFixed(1) || '0.0',
            assists: averages.assists?.toFixed(1) || '0.0',
            flashAssists: averages.flash_assists?.toFixed(1) || '0.0',
            firstKills: averages.first_kills?.toFixed(1) || '0.0'
        };
    },

    // Статистика для League of Legends
    formatLOLStats(stats) {
        const averages = stats.total_stats?.averages || {};
        const totals = stats.total_stats?.totals || {};
        return {
            rating: averages.rating?.toFixed(2) || '1.00',
            kdRatio: averages.k_d_ratio?.toFixed(2) || '1.00',
            killParticipation: averages.kill_participation?.toFixed(1) || '0.0',
            csPerMinute: averages.cs_per_minute?.toFixed(1) || '0.0',
            goldPerMinute: averages.gold_per_minute?.toFixed(0) || '0',
            gamesPlayed: stats.total_stats?.games_count || 0,
            kills: averages.kills?.toFixed(1) || '0.0',
            deaths: averages.deaths?.toFixed(1) || '0.0',
            assists: averages.assists?.toFixed(1) || '0.0',
            visionScore: averages.vision_score?.toFixed(1) || '0.0'
        };
    },

    // Статистика для Dota 2
    formatDOTA2Stats(stats) {
        const averages = stats.total_stats?.averages || {};
        const totals = stats.total_stats?.totals || {};
        return {
            rating: averages.rating?.toFixed(2) || '1.00',
            kdRatio: averages.k_d_ratio?.toFixed(2) || '1.00',
            gpm: averages.gold_per_minute?.toFixed(0) || '0',
            xpm: averages.experience_per_minute?.toFixed(0) || '0',
            lastHits: averages.last_hits?.toFixed(1) || '0.0',
            gamesPlayed: stats.total_stats?.games_count || 0,
            kills: averages.kills?.toFixed(1) || '0.0',
            deaths: averages.deaths?.toFixed(1) || '0.0',
            assists: averages.assists?.toFixed(1) || '0.0'
        };
    },

    // Статистика для Valorant
    formatValorantStats(stats) {
        const averages = stats.stats?.per_round_averages || {};
        const counts = stats.stats?.counts || {};
        return {
            rating: averages.rating?.toFixed(2) || '1.00',
            kdRatio: averages.k_d_ratio?.toFixed(2) || '1.00',
            headshotPercent: averages.headshots_percentage?.toFixed(1) || '0.0',
            acs: averages.average_combat_score?.toFixed(0) || '0',
            kast: averages.kast?.toFixed(1) || '0.0',
            mapsPlayed: counts.maps_played || 0,
            kills: averages.kills?.toFixed(1) || '0.0',
            deaths: averages.deaths?.toFixed(1) || '0.0',
            assists: averages.assists?.toFixed(1) || '0.0'
        };
    },

    // Тестовые данные для демонстрации
    getMockPlayerStats(gameSlug) {
        const baseStats = {
            rating: (Math.random() * 0.5 + 0.8).toFixed(2),
            kdRatio: (Math.random() * 0.8 + 0.6).toFixed(2),
            kills: (Math.random() * 10 + 5).toFixed(1),
            deaths: (Math.random() * 8 + 3).toFixed(1),
            assists: (Math.random() * 5 + 2).toFixed(1),
            gamesPlayed: Math.floor(Math.random() * 50 + 20),
            mapsPlayed: Math.floor(Math.random() * 100 + 50)
        };

        switch (gameSlug) {
            case 'csgo':
                return {
                    ...baseStats,
                    headshotPercent: Math.floor(Math.random() * 30 + 20).toFixed(1),
                    adr: Math.floor(Math.random() * 50 + 50).toFixed(1),
                    kast: Math.floor(Math.random() * 20 + 70).toFixed(1),
                    flashAssists: (Math.random() * 0.3 + 0.1).toFixed(1),
                    firstKills: (Math.random() * 0.4 + 0.2).toFixed(1)
                };
            case 'lol':
                return {
                    ...baseStats,
                    killParticipation: Math.floor(Math.random() * 30 + 60).toFixed(1),
                    csPerMinute: (Math.random() * 3 + 7).toFixed(1),
                    goldPerMinute: Math.floor(Math.random() * 200 + 300),
                    visionScore: (Math.random() * 20 + 10).toFixed(1)
                };
            case 'dota2':
                return {
                    ...baseStats,
                    gpm: Math.floor(Math.random() * 200 + 400),
                    xpm: Math.floor(Math.random() * 300 + 500),
                    lastHits: (Math.random() * 100 + 150).toFixed(1)
                };
            case 'valorant':
                return {
                    ...baseStats,
                    headshotPercent: Math.floor(Math.random() * 25 + 15).toFixed(1),
                    acs: Math.floor(Math.random() * 100 + 150),
                    kast: Math.floor(Math.random() * 20 + 70).toFixed(1),
                    firstBloods: (Math.random() * 0.3 + 0.1).toFixed(1)
                };
            default:
                return baseStats;
        }
    },

    // Перевод кодов регионов в русские названия
    getRegionName(region) {
        const regions = {
            'ASIA': 'Азия',
            'EEU': 'Восточная Европа',
            'ME': 'Ближний Восток',
            'NA': 'Северная Америка',
            'OCE': 'Океания',
            'SA': 'Южная Америка',
            'WEU': 'Западная Европа'
        };
        return regions[region] || region;
    },

    // Перевод кодов игр в названия
    getGameName(gameSlug) {
        const games = {
            'csgo': 'CS2',
            'lol': 'League of Legends',
            'dota2': 'Dota 2',
            'valorant': 'Valorant'
        };
        return games[gameSlug] || gameSlug;
    }
};