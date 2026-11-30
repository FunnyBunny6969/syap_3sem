// ============================================================================
// ЛАБОРАТОРНАЯ РАБОТА №10: СОБЫТИЯ, ДЕЛЕГИРОВАНИЕ, ТАЙМЕРЫ, ЗАМЫКАНИЯ
// ============================================================================

// --- Задача 3: Расширение логики таймеров проигрывателя ---
player.startTimer = function () {
    // Защита от запуска нескольких таймеров одновременно
    if (this._timerId !== null) return;

    this._timerId = setInterval(() => {
        this.currentTime++;

        if (this.currentTime >= this.currentTrack.duration) {
            this.next();
            this.currentTime = 0;
        }

        if (typeof this.onTimeUpdate === 'function') {
            this.onTimeUpdate();
        }
    }, 1000);
};

player.stopTimer = function () {
    if (this._timerId !== null) {
        clearInterval(this._timerId);
        this._timerId = null;
    }
};

// Переопределяем play/pause с привязкой к таймерам
const basePlay = player.play.bind(player);
player.play = function () {
    basePlay();
    this.startTimer();
};

const basePause = player.pause.bind(player);
player.pause = function () {
    basePause();
    this.stopTimer();
};

// --- Задача 5: Замыкание debounce ---
function debounce(fn, delay) {
    let timeoutId = null;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            fn.apply(this, args);
        }, delay);
    };
}

// --- Задача 4: Состояние фильтров и сортировки ---
const catalogState = {
    searchQuery: '',
    selectedGenre: 'all',
    sortBy: 'default'
};

function applyFiltersAndSort() {
    // 1. Поиск и фильтрация (метод filter, исходный массив не изменяется)
    let processedTracks = player.tracks.filter(track => {
        const query = catalogState.searchQuery.toLowerCase();
        const matchesQuery =
            track.title.toLowerCase().includes(query) ||
            track.artist.toLowerCase().includes(query);

        const matchesGenre =
            catalogState.selectedGenre === 'all' ||
            track.genre.toLowerCase() === catalogState.selectedGenre.toLowerCase();

        return matchesQuery && matchesGenre;
    });

    // 2. Сортировка (метод sort на копии массива)
    if (catalogState.sortBy === 'title') {
        processedTracks = [...processedTracks].sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    } else if (catalogState.sortBy === 'duration') {
        processedTracks = [...processedTracks].sort((a, b) =>
            a.duration - b.duration
        );
    }

    renderCatalog(processedTracks);
}

// --- Синхронизация интерфейса проигрывателя ---
function updatePlayerUI() {
    const statusEl = document.getElementById('player-status');
    const playPauseBtn = document.getElementById('play-pause-btn');

    statusEl.textContent = player.status;
    playPauseBtn.textContent = player.isPlaying ? 'Пауза' : 'Воспроизвести';
}

// ============================================================================
// ИНИЦИАЛИЗАЦИЯ И ПОДПИСКА НА СОБЫТИЯ
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Связываем тик таймера с обновлением экрана
    player.onTimeUpdate = updatePlayerUI;

    // Первичная отрисовка
    updatePlayerUI();
    renderCatalog(player.tracks);
    renderPlaylist(myPlaylist);

    // Синхронизируем ползунок громкости с начальным состоянием player.volume
    document.getElementById('volume-slider').value = player.volume;
    document.getElementById('volume-value').textContent = `${player.volume}%`;

    // 1. Делегирование событий в каталоге (единый обработчик клика)
    const catalogList = document.getElementById('catalog-list');
    catalogList.addEventListener('click', (event) => {
        const actionBtn = event.target.closest('button[data-action]');
        if (!actionBtn) return;

        const card = actionBtn.closest('[data-track-id]');
        if (!card) return;

        const trackId = Number(card.dataset.trackId);
        const action = actionBtn.dataset.action;

        // Поиск трека через метод find()
        const targetTrack = player.tracks.find(t => t.id === trackId);
        if (!targetTrack) return;

        if (action === 'play') {
            const index = player.tracks.findIndex(t => t.id === trackId);
            player._currentTrackIndex = index;
            player.currentTime = 0;
            player.play();
            updatePlayerUI();
        } else if (action === 'add') {
            myPlaylist.addTrack(targetTrack);
            renderPlaylist(myPlaylist);
        }
    });

    // Делегирование удаления трека в плейлисте
    const playlistList = document.getElementById('playlist-list');
    playlistList.addEventListener('click', (event) => {
        const removeBtn = event.target.closest('button[data-action="remove"]');
        if (!removeBtn) return;

        const item = removeBtn.closest('[data-track-id]');
        if (!item) return;

        const trackId = Number(item.dataset.trackId);
        myPlaylist.removeTrack(trackId);
        renderPlaylist(myPlaylist);
    });

    // 2. Управление проигрывателем
    document.getElementById('play-pause-btn').addEventListener('click', () => {
        if (player.isPlaying) {
            player.pause();
        } else {
            player.play();
        }
        updatePlayerUI();
    });

    document.getElementById('prev-btn').addEventListener('click', () => {
        player.previous();
        updatePlayerUI();
    });

    document.getElementById('next-btn').addEventListener('click', () => {
        player.next();
        updatePlayerUI();
    });

    // 4 & 5. Поиск (с задержкой 400 мс), фильтрация по жанру и сортировка
    const debouncedSearch = debounce((value) => {
        catalogState.searchQuery = value;
        applyFiltersAndSort();
    }, 400);

    document.getElementById('search-input').addEventListener('input', (event) => {
        debouncedSearch(event.target.value.trim());
    });

    document.getElementById('genre-select').addEventListener('change', (event) => {
        catalogState.selectedGenre = event.target.value;
        applyFiltersAndSort();
    });

    document.getElementById('sort-select').addEventListener('change', (event) => {
        catalogState.sortBy = event.target.value;
        applyFiltersAndSort();
    });

    // 6. Регулировка громкости
    const volumeSlider = document.getElementById('volume-slider');
    const volumeValue = document.getElementById('volume-value');

    volumeSlider.addEventListener('input', (event) => {
        player.volume = event.target.value;
        // Синхронизируем ползунок на случай попытки ввести число вне диапазона 0..100
        volumeSlider.value = player.volume;
        volumeValue.textContent = `${player.volume}%`;
        updatePlayerUI();
    });
});
