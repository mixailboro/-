const UI = {
    showHomePage() {
        const container = document.getElementById('games-grid');
        if (!container) return;

        const games = [
            { id: 'csgo', name: 'CS2', description: 'Counter-Strike 2 - тактический шутер', colorClass: 'cs2' },
            { id: 'lol', name: 'League of Legends', description: 'MOBA игра от Riot Games', colorClass: 'lol' },
            { id: 'dota2', name: 'Dota 2', description: 'MOBA игра от Valve', colorClass: 'dota2' },
            { id: 'valorant', name: 'Valorant', description: 'Тактический шутер от Riot Games', colorClass: 'valorant' }
        ];

        container.innerHTML = games.map(game => `
            <div class="game-card ${game.colorClass}" data-game="${game.id}">
                <div class="game-card-bg"></div>
                <div class="game-card-content">
                    <h3 class="game-card-title">${game.name}</h3>
                    <p class="game-card-desc">${game.description}</p>
                </div>
            </div>
        `).join('');
    },

    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        const pageElement = document.getElementById(pageId);
        if (pageElement) {
            pageElement.classList.add('active');
        }
    },

    showSeries(series, game) {
        const container = document.getElementById('tournaments-list');
        if (!container) return;

        if (!series || series.length === 0) {
            container.innerHTML = '<div class="loading">Турниры не найдены</div>';
            return;
        }

        container.innerHTML = `
            <div class="cards-grid">
                ${series.map((serie, index) => {
            const startDate = serie.begin_at ? new Date(serie.begin_at) : null;
            const endDate = serie.end_at ? new Date(serie.end_at) : null;
            const now = new Date();
            let status = '';

            if (startDate && endDate && now >= startDate && now <= endDate) {
                status = 'running';
            } else if (startDate && now < startDate) {
                status = 'upcoming';
            } else if (endDate && now > endDate) {
                status = 'past';
            }

            const statusText = {
                'running': 'Идет сейчас',
                'upcoming': 'Скоро начнется',
                'past': 'Завершен'
            }[status] || '';

            return `
                        <div class="card-parent" data-index="${index}">
                            <div class="card series-card">
                                <div class="series-logo-container">
                                    ${serie.league?.image_url ?
                `<img src="${serie.league.image_url}" alt="${serie.name}" class="series-logo">` :
                '<div class="series-logo"></div>'}
                                </div>
                                <div class="series-content">
                                    <div class="series-title">${serie.full_name || serie.name || 'Турнир'}</div>
                                    ${statusText ? `<div class="series-status">${statusText}</div>` : ''}
                                    <div class="series-info-grid">
                                        <div class="series-info-item">
                                            <span class="series-info-label">ДАТА НАЧАЛА</span>
                                            <span class="series-info-value">${startDate ? startDate.toLocaleDateString('ru-RU') : 'Не указана'}</span>
                                        </div>
                                        <div class="series-info-item">
                                            <span class="series-info-label">ИГРА</span>
                                            <span class="series-info-value">${this.getGameName(game)}</span>
                                        </div>
                                        <div class="series-info-item">
                                            <span class="series-info-label">ПРИЗОВОЙ ФОНД</span>
                                            <span class="series-info-value">${this.formatPrize(serie.prize)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
        }).join('')}
            </div>
        `;
    },

    showTeams(teams, game) {
        const container = document.getElementById('teams-list');
        if (!container) return;

        if (!teams || teams.length === 0) {
            container.innerHTML = '<div class="loading">Команды не найдены</div>';
            return;
        }

        container.innerHTML = `
            <div class="cards-grid">
                ${teams.map((team, index) => {
            const players = team.players || [];

            return `
                        <div class="card-parent" data-index="${index}">
                            <div class="card team-card">
                                <!-- КВАДРАТНЫЙ ЛОГОТИП - 1/3 ВЫСОТЫ СВЕРХУ -->
                                <div class="team-logo-square">
                                    ${team.image_url ?
                `<img src="${team.image_url}" alt="${team.name}" class="team-logo-square-img">` :
                '<div class="team-logo-square-placeholder">' +
                (team.acronym || team.name?.substring(0, 2) || 'TM') +
                '</div>'}
                                </div>
                                
                                <div class="team-content">
                                    <div class="team-title">${team.name || team.acronym || 'Команда'}</div>
                                    <div class="team-game">${this.getGameName(game)}</div>
                                    ${team.location ? `<div class="team-location">📍 ${team.location}</div>` : ''}
                                </div>
                                
                                <div class="team-players">
                                    <div class="players-title">СОСТАВ</div>
                                    <div class="player-list">
                                        ${players.slice(0, 5).map(player => `
                                            <div class="player-item">
                                                ${player.image_url ?
                `<img src="${player.image_url}" alt="${player.name}" class="player-item-avatar">` :
                '<span class="player-item-initial">' + (player.name?.charAt(0) || '?') + '</span>'}
                                                <span class="player-item-name">${player.name || player.nickname || 'Игрок'}</span>
                                            </div>
                                        `).join('')}
                                        ${players.length === 0 ? '<div class="player-item">Состав не указан</div>' : ''}
                                        ${players.length > 5 ? `<div class="player-item-more">+${players.length - 5} еще</div>` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
        }).join('')}
            </div>
        `;
    },

    showPlayers(players, game) {
        const container = document.getElementById('players-list');
        if (!container) return;

        if (!players || players.length === 0) {
            container.innerHTML = '<div class="loading">Игроки не найдены</div>';
            return;
        }

        container.innerHTML = `
            <div class="cards-grid">
                ${players.map((player, index) => {
            const playerName = player.name || player.nickname || 'Игрок';

            return `
                        <div class="card-parent" data-index="${index}">
                            <div class="card player-card">
                                <div class="player-header">
                                    ${player.image_url ?
                `<img src="${player.image_url}" alt="${playerName}" class="player-avatar">` :
                '<div class="player-avatar">' + (playerName.charAt(0) || '?') + '</div>'}
                                    <div class="player-info">
                                        <div class="player-name">${playerName}</div>
                                        <div class="player-team">
                                            ${player.current_team?.name || 'Свободный агент'}
                                        </div>
                                    </div>
                                </div>
                                <div class="player-details">
                                    <div class="player-detail-item">
                                        <span class="player-detail-label">ИГРА</span>
                                        <span class="player-detail-value">${this.getGameName(game)}</span>
                                    </div>
                                    <div class="player-detail-item">
                                        <span class="player-detail-label">ПОЗИЦИЯ</span>
                                        <span class="player-detail-value">${player.role || 'Не указана'}</span>
                                    </div>
                                    <div class="player-detail-item">
                                        <span class="player-detail-label">НАЦИОНАЛЬНОСТЬ</span>
                                        <span class="player-detail-value">${player.nationality || '—'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
        }).join('')}
            </div>
        `;
    },

    showSeriesTeams(teams, series) {
        const container = document.getElementById('teams-list');
        if (!container) return;

        container.innerHTML = `
            <div class="series-header">
                <button class="back-button" onclick="App.showPage('tournaments')">← Назад к турнирам</button>
                <h2>Команды серии: ${series.name}</h2>
            </div>
            <div class="cards-grid">
                ${teams.map((team, index) => {
            const players = team.players || [];

            return `
                        <div class="card-parent" data-index="${index}">
                            <div class="card team-card">
                                <!-- КВАДРАТНЫЙ ЛОГОТИП - 1/3 ВЫСОТЫ СВЕРХУ -->
                                <div class="team-logo-square">
                                    ${team.image_url ?
                `<img src="${team.image_url}" alt="${team.name}" class="team-logo-square-img">` :
                '<div class="team-logo-square-placeholder">' +
                (team.acronym || team.name?.substring(0, 2) || 'TM') +
                '</div>'}
                                </div>
                                
                                <div class="team-content">
                                    <div class="team-title">${team.name || team.acronym || 'Команда'}</div>
                                    <div class="team-game">${team.tournament_name || 'Турнир'}</div>
                                    <div class="team-tournament-tier">Тир: ${team.tournament_tier || 'Не указан'}</div>
                                </div>
                                
                                <div class="team-players">
                                    <div class="players-title">СОСТАВ</div>
                                    <div class="player-list">
                                        ${players.slice(0, 5).map(player => `
                                            <div class="player-item">
                                                ${player.image_url ?
                `<img src="${player.image_url}" alt="${player.name}" class="player-item-avatar">` :
                '<span class="player-item-initial">' + (player.name?.charAt(0) || '?') + '</span>'}
                                                <span class="player-item-name">${player.name || 'Игрок'}</span>
                                            </div>
                                        `).join('')}
                                        ${players.length === 0 ? '<div class="player-item">Состав не указан</div>' : ''}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
        }).join('')}
            </div>
        `;
    },

    showTeamDetails(team, players) {
        const container = document.getElementById('team-details-content');
        if (!container) return;

        container.innerHTML = `
            <div class="team-details-header">
                <button class="back-button" onclick="App.showPage('teams')">← Назад к командам</button>
                <div class="team-info-detailed">
                    <div class="team-details-logo-square">
                        ${team.image_url ?
            `<img src="${team.image_url}" alt="${team.name}" class="team-details-logo-img">` :
            '<div class="team-details-logo-placeholder">' +
            (team.acronym || team.name?.substring(0, 2) || 'TM') +
            '</div>'}
                    </div>
                    <div class="team-details">
                        <h2>${team.name || 'Команда'}</h2>
                        <div class="team-meta-detailed">
                            ${team.acronym ? `<span>Акроним: ${team.acronym}</span>` : ''}
                            ${team.location ? `<span>📍 ${team.location}</span>` : ''}
                            ${team.current_videogame?.name ? `<span>🎮 ${team.current_videogame.name}</span>` : ''}
                        </div>
                    </div>
                </div>
            </div>
            ${players && players.length > 0 ? `
                <div class="players-section-detailed">
                    <h3>Состав команды (${players.length})</h3>
                    <div class="cards-grid">
                        ${players.map((player, index) => `
                            <!-- Добавляем класс team-player-card и data-player-id -->
                            <div class="card-parent" data-index="${index}">
                                <div class="card player-card team-player-card" data-player-id="${player.id}">
                                    <div class="player-header">
                                        ${player.image_url ?
            `<img src="${player.image_url}" alt="${player.name}" class="player-avatar">` :
            '<div class="player-avatar">' + (player.name?.charAt(0) || '?') + '</div>'}
                                        <div class="player-info">
                                            <div class="player-name">${player.name || player.nickname || 'Игрок'}</div>
                                            <div class="player-team">
                                                <span>${team.name}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="player-details">
                                        <div class="player-detail-item">
                                            <span class="player-detail-label">ПОЗИЦИЯ</span>
                                            <span class="player-detail-value">${player.role || 'Не указана'}</span>
                                        </div>
                                        <div class="player-detail-item">
                                            <span class="player-detail-label">НАЦИОНАЛЬНОСТЬ</span>
                                            <span class="player-detail-value">${player.nationality || '—'}</span>
                                        </div>
                                        <div class="player-detail-item">
                                            <span class="player-detail-label">ВОЗРАСТ</span>
                                            <span class="player-detail-value">${player.age || '—'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : `
                <div class="no-results">
                    <i class="fas fa-users"></i>
                    <h3>Состав команды не указан</h3>
                    <p>Информация об игроках временно недоступна</p>
                </div>
            `}
        `;
    },

    showPlayerStats(player, stats, gameSlug) {
        const container = document.getElementById('player-stats-content');
        if (!container) return;

        const gameName = this.getGameName(gameSlug);
        const playerName = player.name || player.nickname || 'Неизвестно';
        const playerNationality = player.nationality || 'Не указана';
        const playerAge = player.age ? `${player.age} лет` : 'Возраст не указан';
        const playerTeam = player.current_team?.name || 'Свободный агент';

        container.innerHTML = `
            <div class="player-stats-container">
                <header class="player-stats-header">
                    <button class="back-button" onclick="App.showPage('players')">← Назад к игрокам</button>
                    <h1 class="stats-match-title">${playerName} - Статистика</h1>
                    <p class="stats-match-info">Игра: ${gameName} • Команда: ${playerTeam} • ${playerAge}</p>
                </header>
                
                <div class="stats-player-info">
                    ${player.image_url ?
            `<img src="${player.image_url}" alt="${playerName}" class="stats-player-avatar">` :
            `<div class="stats-player-avatar">${playerName.charAt(0)}</div>`}
                    <div class="stats-player-details">
                        <h2 class="stats-player-name">${playerName}</h2>
                        <p class="stats-player-age">${playerNationality}</p>
                    </div>
                </div>

                <div class="stats-container">
                    ${this.generateStatsCards(stats, gameSlug)}
                </div>

                <div class="stats-charts-container">
                    ${this.generateChartsHTML(stats, gameSlug)}
                </div>

                <div class="stats-comparison-section">
                    <h3 class="stats-section-title">Сравнение с средними показателями</h3>
                    <div class="comparison-bars">
                        ${this.generateComparisonBars(stats, gameSlug)}
                    </div>
                </div>

                <footer class="stats-footer">
                    <p>Статистика обновлена • Данные предоставлены PandaScore API • ${stats.gamesPlayed || stats.mapsPlayed || 0} ${gameSlug === 'csgo' || gameSlug === 'valorant' ? 'карт' : 'игр'} сыграно</p>
                </footer>
            </div>
        `;

        // Инициализируем графики после рендера
        setTimeout(() => {
            this.initializePlayerCharts(stats, gameSlug);
        }, 100);
    },

    // Генерация карточек со статистикой
    generateStatsCards(stats, gameSlug) {
        const baseStats = [
            { label: 'РЕЙТИНГ', value: stats.rating || '0.00', rating: this.getRatingType(parseFloat(stats.rating || 0), 1.0) },
            { label: 'K/D РАТИО', value: stats.kdRatio || '0.00', rating: this.getRatingType(parseFloat(stats.kdRatio || 0), 1.0) },
            { label: 'УБИЙСТВА', value: stats.kills || '0.0' },
            { label: 'СМЕРТИ', value: stats.deaths || '0.0' },
            { label: 'ПОМОЩИ', value: stats.assists || '0.0' }
        ];

        const gameSpecificStats = this.getGameSpecificStats(stats, gameSlug);
        const allStats = [...baseStats, ...gameSpecificStats];

        return allStats.map(stat => `
            <div class="stat-card">
                <div class="stat-value">${stat.value}</div>
                <div class="stat-label">${stat.label}</div>
                ${stat.rating ? `<div class="stat-rating rating-${stat.rating}">${stat.rating.toUpperCase()}</div>` : ''}
            </div>
        `).join('');
    },

    // Статистика, специфичная для игры
    getGameSpecificStats(stats, gameSlug) {
        switch (gameSlug) {
            case 'csgo':
                return [
                    { label: 'ADR', value: stats.adr || '0.0', rating: this.getRatingType(parseFloat(stats.adr || 0), 80) },
                    { label: 'KAST%', value: stats.kast || '0.0', rating: this.getRatingType(parseFloat(stats.kast || 0), 75) },
                    { label: 'ХЕДШОТ%', value: (stats.headshotPercent || '0.0') + '%' }
                ];
            case 'lol':
                return [
                    { label: 'CS/MIN', value: stats.csPerMinute || '0.0' },
                    { label: 'GOLD/MIN', value: stats.goldPerMinute || '0' },
                    { label: 'УЧАСТИЕ%', value: (stats.killParticipation || '0.0') + '%' }
                ];
            case 'dota2':
                return [
                    { label: 'GPM', value: stats.gpm || '0' },
                    { label: 'XPM', value: stats.xpm || '0' },
                    { label: 'ЛАСТХИТЫ', value: stats.lastHits || '0.0' }
                ];
            case 'valorant':
                return [
                    { label: 'ACS', value: stats.acs || '0', rating: this.getRatingType(parseFloat(stats.acs || 0), 200) },
                    { label: 'KAST%', value: stats.kast || '0.0', rating: this.getRatingType(parseFloat(stats.kast || 0), 75) },
                    { label: 'ХЕДШОТ%', value: (stats.headshotPercent || '0.0') + '%' }
                ];
            default:
                return [];
        }
    },

    // Оценка показателя
    getRatingType(value, threshold = 1.0) {
        if (value >= threshold + 0.2) return 'good';
        if (value >= threshold - 0.1) return 'okay';
        return 'poor';
    },

    // Генерация HTML для графиков
    generateChartsHTML(stats, gameSlug) {
        return `
            <div class="chart-card">
                <h3 class="chart-title">Сравнение основных показателей</h3>
                <div class="chart-container">
                    <canvas id="radarChart"></canvas>
                </div>
            </div>
            
            <div class="chart-card">
                <h3 class="chart-title">Распределение эффективности</h3>
                <div class="chart-container">
                    <canvas id="doughnutChart"></canvas>
                </div>
            </div>
        `;
    },

    // Инициализация графиков
    initializePlayerCharts(stats, gameSlug) {
        // Радар-график для сравнения показателей
        const radarCtx = document.getElementById('radarChart');
        if (radarCtx && window.Chart) {
            const radarData = this.getRadarChartData(stats, gameSlug);
            new Chart(radarCtx.getContext('2d'), {
                type: 'radar',
                data: radarData,
                options: {
                    scales: {
                        r: {
                            beginAtZero: true,
                            max: 1.5,
                            ticks: {
                                display: false,
                                stepSize: 0.3
                            },
                            grid: {
                                color: 'rgba(255, 255, 255, 0.1)'
                            },
                            angleLines: {
                                color: 'rgba(255, 255, 255, 0.1)'
                            },
                            pointLabels: {
                                color: 'white',
                                font: {
                                    size: 12
                                }
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            labels: {
                                color: 'white',
                                font: {
                                    size: 12
                                }
                            }
                        }
                    }
                }
            });
        }

        // Кольцевой график
        const doughnutCtx = document.getElementById('doughnutChart');
        if (doughnutCtx && window.Chart) {
            const doughnutData = this.getDoughnutChartData(stats, gameSlug);
            new Chart(doughnutCtx.getContext('2d'), {
                type: 'doughnut',
                data: doughnutData,
                options: {
                    cutout: '70%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: 'white',
                                padding: 20,
                                font: {
                                    size: 11
                                }
                            }
                        }
                    }
                }
            });
        }
    },

    // Данные для радар-графика
    getRadarChartData(stats, gameSlug) {
        const playerData = this.getPlayerChartValues(stats, gameSlug);

        return {
            labels: ['Рейтинг', 'K/D', 'Эффективность', 'Выживаемость', 'Влияние', 'Точность'],
            datasets: [{
                label: 'Игрок',
                data: playerData,
                backgroundColor: 'rgba(233, 69, 96, 0.2)',
                borderColor: 'rgba(233, 69, 96, 1)',
                pointBackgroundColor: 'rgba(233, 69, 96, 1)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(233, 69, 96, 1)'
            }, {
                label: 'Среднее по лиге',
                data: [1.0, 1.0, 0.8, 0.7, 0.9, 0.6],
                backgroundColor: 'rgba(76, 201, 240, 0.2)',
                borderColor: 'rgba(76, 201, 240, 1)',
                pointBackgroundColor: 'rgba(76, 201, 240, 1)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(76, 201, 240, 1)'
            }]
        };
    },

    // Данные для кольцевого графика
    getDoughnutChartData(stats, gameSlug) {
        return {
            labels: ['Высокая', 'Средняя', 'Низкая'],
            datasets: [{
                data: [40, 35, 25],
                backgroundColor: [
                    'rgba(42, 157, 143, 0.8)',
                    'rgba(252, 163, 17, 0.8)',
                    'rgba(230, 57, 70, 0.8)'
                ],
                borderColor: [
                    'rgba(42, 157, 143, 1)',
                    'rgba(252, 163, 17, 1)',
                    'rgba(230, 57, 70, 1)'
                ],
                borderWidth: 1
            }]
        };
    },

    // Вычисление значений для графика
    getPlayerChartValues(stats, gameSlug) {
        const rating = parseFloat(stats.rating || 0);
        const kd = parseFloat(stats.kdRatio || 0);

        switch (gameSlug) {
            case 'csgo':
                return [
                    rating,
                    kd,
                    parseFloat(stats.adr || 0) / 100,
                    parseFloat(stats.kast || 0) / 100,
                    rating * 0.8 + kd * 0.2,
                    parseFloat(stats.headshotPercent || 0) / 100
                ];
            case 'lol':
                return [
                    rating,
                    kd,
                    parseFloat(stats.killParticipation || 0) / 100,
                    0.7,
                    rating * 0.7 + parseFloat(stats.killParticipation || 0) / 100 * 0.3,
                    0.6
                ];
            default:
                return [rating, kd, 0.8, 0.7, 0.9, 0.6];
        }
    },

    // Генерация прогресс-баров для сравнения
    generateComparisonBars(stats, gameSlug) {
        const comparisons = this.getComparisons(stats, gameSlug);

        return comparisons.map(comp => `
            <div class="comparison-item">
                <div class="comparison-label">
                    <span>${comp.label}</span>
                    <span class="comparison-value">${comp.playerValue}</span>
                </div>
                <div class="comparison-bar-container">
                    <div class="comparison-bar">
                        <div class="comparison-fill player" style="width: ${comp.playerPercent}%"></div>
                        <div class="comparison-fill average" style="width: ${comp.averagePercent}%"></div>
                    </div>
                    <div class="comparison-legend">
                        <span class="legend-player">Игрок</span>
                        <span class="legend-average">Среднее: ${comp.averageValue}</span>
                    </div>
                </div>
            </div>
        `).join('');
    },

    // Получение данных для сравнения
    getComparisons(stats, gameSlug) {
        const rating = parseFloat(stats.rating || 0);
        const kd = parseFloat(stats.kdRatio || 0);

        const comparisons = [
            {
                label: 'РЕЙТИНГ',
                playerValue: rating.toFixed(2),
                averageValue: '1.00',
                playerPercent: Math.min(rating * 70, 100),
                averagePercent: 70
            },
            {
                label: 'K/D РАТИО',
                playerValue: kd.toFixed(2),
                averageValue: '1.00',
                playerPercent: Math.min(kd * 80, 100),
                averagePercent: 80
            }
        ];

        if (gameSlug === 'csgo' && stats.adr) {
            const adr = parseFloat(stats.adr);
            comparisons.push({
                label: 'ADR',
                playerValue: adr.toFixed(1),
                averageValue: '80.0',
                playerPercent: Math.min(adr, 100),
                averagePercent: 80
            });
        }

        if (gameSlug === 'valorant' && stats.acs) {
            const acs = parseFloat(stats.acs);
            comparisons.push({
                label: 'ACS',
                playerValue: acs.toFixed(0),
                averageValue: '200',
                playerPercent: Math.min(acs / 3, 100),
                averagePercent: 67
            });
        }

        return comparisons;
    },

    formatPrize(prize) {
        if (!prize) return 'Не указан';
        if (!isNaN(prize)) {
            return '$' + parseInt(prize).toLocaleString('ru-RU');
        }
        return prize;
    },

    getGameName(gameSlug) {
        const games = {
            'csgo': 'CS2',
            'lol': 'League of Legends',
            'dota2': 'Dota 2',
            'valorant': 'Valorant'
        };
        return games[gameSlug] || gameSlug;
    },

    showLoading(elementId) {
        const container = document.getElementById(elementId);
        if (container) {
            container.innerHTML = '<div class="loading">Загрузка...</div>';
        }
    },

    showError(elementId, message) {
        const container = document.getElementById(elementId);
        if (container) {
            container.innerHTML = `<div class="loading error">${message}</div>`;
        }
    }
};