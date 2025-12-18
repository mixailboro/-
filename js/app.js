const App = {
    currentFilters: {
        series: { game: 'csgo', region: 'all', status: 'all' },
        teams: { game: 'csgo' },
        players: { game: 'csgo' }
    },

    currentSeriesData: null,
    currentTeamsData: null,
    currentPlayersData: null,
    currentTeamPlayersData: null, // Для игроков команды

    init() {
        console.log('🟢 App initialized');
        this.setupNavigation();
        this.setupFilters();
        this.loadInitialData();
        CardEffects.init();
        this.showHomePage();

        // Инициализируем обработчики кликов
        this.setupCardClicks();
    },

    showHomePage() {
        this.showPage('home');
        UI.showHomePage();
    },

    showGamePage(gameSlug) {
        this.currentFilters.series.game = gameSlug;
        this.currentFilters.teams.game = gameSlug;
        this.currentFilters.players.game = gameSlug;

        document.getElementById('tournament-game-filter').value = gameSlug;
        document.getElementById('team-game-filter').value = gameSlug;
        document.getElementById('player-game-filter').value = gameSlug;

        this.showPage('tournaments');
        this.loadSeries();
    },

    setupNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageId = e.target.dataset.page;

                if (pageId === 'home') {
                    this.showHomePage();
                } else {
                    this.showPage(pageId);

                    if (pageId === 'tournaments') this.loadSeries();
                    if (pageId === 'teams') this.loadTeams();
                    if (pageId === 'players') this.loadPlayers();
                }
            });
        });
    },

    setupFilters() {
        const tournamentGameFilter = document.getElementById('tournament-game-filter');
        if (tournamentGameFilter) {
            tournamentGameFilter.addEventListener('change', (e) => {
                this.currentFilters.series.game = e.target.value;
                this.loadSeries();
            });
        }

        const tournamentRegionFilter = document.getElementById('tournament-region-filter');
        if (tournamentRegionFilter) {
            tournamentRegionFilter.addEventListener('change', (e) => {
                this.currentFilters.series.region = e.target.value;
                this.loadSeries();
            });
        }

        const tournamentStatusFilter = document.getElementById('tournament-status-filter');
        if (tournamentStatusFilter) {
            tournamentStatusFilter.addEventListener('change', (e) => {
                this.currentFilters.series.status = e.target.value;
                this.loadSeries();
            });
        }

        const teamGameFilter = document.getElementById('team-game-filter');
        if (teamGameFilter) {
            teamGameFilter.addEventListener('change', (e) => {
                this.currentFilters.teams.game = e.target.value;
                this.loadTeams();
            });
        }

        const playerGameFilter = document.getElementById('player-game-filter');
        if (playerGameFilter) {
            playerGameFilter.addEventListener('change', (e) => {
                this.currentFilters.players.game = e.target.value;
                this.loadPlayers();
            });
        }
    },

    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        const activeLink = document.querySelector(`[data-page="${pageId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        const pageElement = document.getElementById(pageId);
        if (pageElement) {
            pageElement.classList.add('active');
        }

        setTimeout(() => CardEffects.setupCardEffects(), 100);
    },

    loadInitialData() {
        this.loadSeries();
        this.loadTeams();
        this.loadPlayers();
    },

    async loadSeries() {
        const container = document.getElementById('tournaments-list');
        if (container) UI.showLoading('tournaments-list');

        try {
            const series = await API.getSeries(
                this.currentFilters.series.game,
                this.currentFilters.series.region,
                'all',
                this.currentFilters.series.status
            );
            this.currentSeriesData = series;

            if (container) UI.showSeries(series, this.currentFilters.series.game);
        } catch (error) {
            console.error('Error loading series:', error);
            if (container) UI.showError('tournaments-list', 'Ошибка загрузки турниров');
        }
    },

    async loadTeams() {
        const container = document.getElementById('teams-list');
        if (container) UI.showLoading('teams-list');

        try {
            const teams = await API.getTeams(this.currentFilters.teams.game);
            this.currentTeamsData = teams;

            if (container) UI.showTeams(teams, this.currentFilters.teams.game);
        } catch (error) {
            console.error('Error loading teams:', error);
            if (container) {
                const mockTeams = [
                    {
                        id: 1,
                        name: 'Team Spirit',
                        acronym: 'TS',
                        players: [
                            {id: 1, name: 'donk'},
                            {id: 2, name: 'magixx'},
                            {id: 3, name: 'chopper'}
                        ]
                    },
                    {
                        id: 2,
                        name: 'NAVI',
                        acronym: 'NAVI',
                        players: [
                            {id: 4, name: 's1mple'},
                            {id: 5, name: 'electronic'},
                            {id: 6, name: 'Perfecto'}
                        ]
                    }
                ];
                UI.showTeams(mockTeams, this.currentFilters.teams.game);
            }
        }
    },

    async loadPlayers() {
        const container = document.getElementById('players-list');
        if (container) UI.showLoading('players-list');

        try {
            const players = await API.getPlayers(this.currentFilters.players.game);
            this.currentPlayersData = players;

            if (container) UI.showPlayers(players, this.currentFilters.players.game);
        } catch (error) {
            console.error('Error loading players:', error);
            if (container) {
                const mockPlayers = [
                    {
                        id: 1,
                        name: 's1mple',
                        nickname: 's1mple',
                        current_team: { name: 'NAVI' },
                        nationality: 'Украина',
                        role: 'AWP',
                        age: 26
                    },
                    {
                        id: 2,
                        name: 'donk',
                        nickname: 'donk',
                        current_team: { name: 'Team Spirit' },
                        nationality: 'Россия',
                        role: 'Rifler',
                        age: 17
                    }
                ];
                this.currentPlayersData = mockPlayers;
                UI.showPlayers(mockPlayers, this.currentFilters.players.game);
            }
        }
    },

    // Обработка кликов по карточкам
    setupCardClicks() {
        document.addEventListener('click', (e) => {
            console.log('🔥 Click detected on:', e.target);

            // Клик по карточке турнира
            const seriesCard = e.target.closest('.series-card');
            if (seriesCard) {
                const cardParent = seriesCard.closest('.card-parent');
                if (cardParent) {
                    const index = cardParent.dataset.index;
                    console.log('Tournament card clicked, index:', index);
                    if (index !== undefined && this.currentSeriesData && this.currentSeriesData[index]) {
                        this.showSeriesTeams(this.currentSeriesData[index]);
                    }
                }
            }

            // Клик по карточке команды (в общем списке команд)
            const teamCard = e.target.closest('.team-card');
            if (teamCard) {
                const cardParent = teamCard.closest('.card-parent');
                if (cardParent) {
                    const index = cardParent.dataset.index;
                    console.log('Team card clicked, index:', index);
                    if (index !== undefined && this.currentTeamsData && this.currentTeamsData[index]) {
                        this.showTeamDetails(this.currentTeamsData[index]);
                    }
                }
            }

            // Клик по карточке игрока в ОБЩЕМ списке игроков
            const generalPlayerCard = e.target.closest('.player-card:not(.team-player-card)');
            if (generalPlayerCard) {
                const cardParent = generalPlayerCard.closest('.card-parent');
                if (cardParent) {
                    const index = cardParent.dataset.index;
                    console.log('General player card clicked, index:', index);
                    if (index !== undefined && this.currentPlayersData && this.currentPlayersData[index]) {
                        this.showPlayerStats(this.currentPlayersData[index]);
                    }
                }
            }

            // Клик по карточке игрока в КОМАНДЕ
            const teamPlayerCard = e.target.closest('.team-player-card');
            if (teamPlayerCard) {
                const playerId = teamPlayerCard.dataset.playerId;
                console.log('🔥 Team player card clicked, ID:', playerId);
                console.log('Current team players:', this.currentTeamPlayersData);

                if (playerId && this.currentTeamPlayersData) {
                    // Ищем игрока по ID
                    const player = this.currentTeamPlayersData.find(p => p.id == playerId);
                    if (player) {
                        console.log('✅ Found player in team:', player);
                        this.showPlayerStats(player);
                    } else {
                        console.log('⚠️ Player not found by ID, trying index...');
                        // Если не нашли по ID, пробуем по индексу
                        const cardParent = teamPlayerCard.closest('.card-parent');
                        if (cardParent) {
                            const index = cardParent.dataset.index;
                            if (index !== undefined && this.currentTeamPlayersData && this.currentTeamPlayersData[index]) {
                                this.showPlayerStats(this.currentTeamPlayersData[index]);
                            }
                        }
                    }
                }
            }
        });
    },

    async showSeriesTeams(series) {
        console.log('📊 Loading teams for series:', series.name);
        UI.showLoading('teams-list');
        try {
            const teams = await API.getSeriesTeams(series.id);
            this.currentTeamsData = teams;
            UI.showSeriesTeams(teams, series);
            this.showPage('teams');
            setTimeout(() => CardEffects.setupCardEffects(), 200);
        } catch (error) {
            console.error('Error loading series teams:', error);
            UI.showError('teams-list', 'Ошибка загрузки команд серии');
        }
    },

    async showTeamDetails(team) {
        console.log('👥 Showing team details:', team.name);

        let container = document.getElementById('team-details-content');
        if (!container) {
            container = document.createElement('div');
            container.id = 'team-details-content';
            document.querySelector('main').appendChild(container);
        }

        UI.showLoading('team-details-content');

        try {
            const teamWithPlayers = await API.getTeamWithPlayers(team.id);
            const teamToShow = teamWithPlayers || team;
            const players = teamToShow.players || [];

            // Сохраняем игроков команды в отдельное свойство
            this.currentTeamPlayersData = players;
            console.log('💾 Team players saved:', players);

            UI.showTeamDetails(teamToShow, players);
            this.showPage('team-details-page');
            setTimeout(() => CardEffects.setupCardEffects(), 200);

        } catch (error) {
            console.error('Error loading team details:', error);
            this.currentTeamPlayersData = team.players || [];
            UI.showTeamDetails(team, team.players || []);
            this.showPage('team-details-page');
            setTimeout(() => CardEffects.setupCardEffects(), 200);
        }
    },

    async showPlayerStats(player) {
        console.log('🎯 showPlayerStats called!');
        console.log('Player data:', player);

        // Проверяем, что у игрока есть ID
        if (!player || !player.id) {
            console.error('❌ No player ID provided!');
            alert('Ошибка: данные игрока не загружены');
            return;
        }

        // Убедимся, что контейнер существует
        let container = document.getElementById('player-stats-content');
        if (!container) {
            console.log('Creating player stats container...');
            container = document.createElement('div');
            container.id = 'player-stats-content';
            document.querySelector('main').appendChild(container);
        }

        UI.showLoading('player-stats-content');

        try {
            const gameSlug = this.getPlayerGameSlug(player);
            console.log(`📈 Getting stats for player ${player.id} (${gameSlug})...`);

            const playerStats = await API.getPlayerStats(player.id, gameSlug);
            console.log('✅ Player stats received:', playerStats);

            UI.showPlayerStats(player, playerStats, gameSlug);
            this.showPage('player-stats-page');

        } catch (error) {
            console.error('❌ Error loading player stats:', error);

            // Используем мок-данные
            const gameSlug = this.getPlayerGameSlug(player);
            const mockStats = API.getMockPlayerStats(gameSlug);
            console.log('Using mock stats:', mockStats);

            UI.showPlayerStats(player, mockStats, gameSlug);
            this.showPage('player-stats-page');
        }
    },

    getPlayerGameSlug(player) {
        if (player.current_videogame?.name) {
            const gameName = player.current_videogame.name;
            if (gameName.includes('Counter-Strike')) return 'csgo';
            if (gameName.includes('League of Legends')) return 'lol';
            if (gameName.includes('Dota')) return 'dota2';
            if (gameName.includes('Valorant')) return 'valorant';
        }
        return this.currentFilters.players.game || 'csgo';
    }
};

const CardEffects = {
    init() {
        this.setupCardEffects();
    },

    setupCardEffects() {
        document.querySelectorAll('.card').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                this.handleCardMove(e, card);
            });

            card.addEventListener('mouseleave', () => {
                this.handleCardLeave(card);
            });
        });
    },

    handleCardMove(e, card) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateY = (x - centerX) / 25;
        const rotateX = (centerY - y) / 25;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    },

    handleCardLeave(card) {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(-5px)';
    }
};

// Запуск приложения
document.addEventListener('DOMContentLoaded', () => {
    App.init();

    // Обработка кликов по карточкам игр
    document.addEventListener('click', (e) => {
        if (e.target.closest('.game-card')) {
            const gameCard = e.target.closest('.game-card');
            const gameId = gameCard.dataset.game;
            App.showGamePage(gameId);
        }
    });
});