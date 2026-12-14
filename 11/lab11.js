// ============================================================================
// ЛАБОРАТОРНАЯ РАБОТА №11: ФОРМЫ, ВАЛИДАЦИЯ, JSON, LOCALSTORAGE
// ============================================================================

const STORAGE_KEY = 'soundwave_98_state_v1';

// Коллекции согласно требованиям ЛР №11
const playlists = new Map();
const favoriteTrackIds = new Set();
let activePlaylistId = null;

// Расширяем состояние фильтров из ЛР №10 флагом избранного
catalogState.onlyFavorites = false;

// ============================================================================
// 1. ВОССТАНОВЛЕНИЕ И СОХРАНЕНИЕ СОСТОЯНИЯ (localStorage + JSON)
// ============================================================================

function restorePlaylist(data, catalog) {
    return Playlist.fromJSON(data, catalog);
}

function saveState() {
    const serializedPlaylists = Array.from(playlists.values()).map(pl => ({
        id: pl.id,
        name: pl.name,
        description: pl.description,
        access: pl.access,
        trackIds: pl.items.map(t => t.id)
    }));

    const stateToSave = {
        playlists: serializedPlaylists,
        activePlaylistId: activePlaylistId,
        favoriteTrackIds: Array.from(favoriteTrackIds),
        volume: player.volume,
        sortBy: catalogState.sortBy
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
}

function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    playlists.clear();
    favoriteTrackIds.clear();

    if (raw) {
        try {
            const parsed = JSON.parse(raw);

            // Восстанавливаем избранное (Set) с проверкой наличия трека в каталоге
            if (Array.isArray(parsed.favoriteTrackIds)) {
                parsed.favoriteTrackIds.forEach(id => {
                    if (player.tracks.some(t => t.id === id)) {
                        favoriteTrackIds.add(id);
                    }
                });
            }

            // Восстанавливаем плейлисты (Map) через restorePlaylist
            if (Array.isArray(parsed.playlists)) {
                parsed.playlists.forEach(plData => {
                    const restored = restorePlaylist(plData, player.tracks);
                    playlists.set(restored.id, restored);
                });
            }

            // Восстанавливаем громкость и сортировку
            if (typeof parsed.volume === 'number') {
                player.volume = parsed.volume;
            }
            if (typeof parsed.sortBy === 'string') {
                catalogState.sortBy = parsed.sortBy;
            }

            activePlaylistId = parsed.activePlaylistId;
        } catch (err) {
            console.error('Ошибка чтения данных из localStorage:', err);
        }
    }

    // Если плейлистов нет (первый запуск или повреждены данные) — создаём базовый
    if (playlists.size === 0) {
        const defaultPl = new Playlist('Мой плейлист', 'Основной список', 'private');
        playlists.set(defaultPl.id, defaultPl);
        activePlaylistId = defaultPl.id;
        saveState();
    } else if (!playlists.has(activePlaylistId)) {
        activePlaylistId = playlists.keys().next().value;
    }
}

function getActivePlaylist() {
    return playlists.get(activePlaylistId);
}

// ============================================================================
// 2. СИНХРОНИЗАЦИЯ ИНТЕРФЕЙСА ПЛЕЙЛИСТОВ И ФИЛЬТРОВ
// ============================================================================

function renderPlaylistSelector() {
    const select = document.getElementById('playlist-select');
    if (!select) return;

    select.innerHTML = '';
    playlists.forEach(pl => {
        const option = document.createElement('option');
        option.value = pl.id;
        const accessLabel = pl.access === 'public' ? 'Публ.' : 'Личн.';
        option.textContent = `${pl.name} [${accessLabel}] (${pl.items.length})`;
        if (pl.id === activePlaylistId) {
            option.selected = true;
        }
        select.append(option);
    });
}

function refreshAllUI() {
    renderPlaylistSelector();
    renderPlaylist(getActivePlaylist());
    applyFiltersAndSort();
}

// Переопределяем applyFiltersAndSort с учётом фильтра "Только избранное"
applyFiltersAndSort = function () {
    let processedTracks = player.tracks.filter(track => {
        const query = catalogState.searchQuery.toLowerCase();
        const matchesQuery =
            track.title.toLowerCase().includes(query) ||
            track.artist.toLowerCase().includes(query);

        const matchesGenre =
            catalogState.selectedGenre === 'all' ||
            track.genre.toLowerCase() === catalogState.selectedGenre.toLowerCase();

        const matchesFav =
            !catalogState.onlyFavorites || favoriteTrackIds.has(track.id);

        return matchesQuery && matchesGenre && matchesFav;
    });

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
};

// ============================================================================
// 3. ВАЛИДАЦИЯ И ОБРАБОТЧИКИ СОБЫТИЙ ЛР №11
// ============================================================================

function showFormError(message) {
    const errorEl = document.getElementById('form-error');
    if (errorEl) errorEl.textContent = message;
}

function isDuplicatePlaylistName(name, ignoreId = null) {
    const normalized = name.trim().toLowerCase();
    for (const pl of playlists.values()) {
        if (pl.id !== ignoreId && pl.name.trim().toLowerCase() === normalized) {
            return true;
        }
    }
    return false;
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Загружаем состояние при открытии страницы
    loadState();

    // Синхронизируем контролы плеера и сортировки с восстановленными данными
    const volumeSlider = document.getElementById('volume-slider');
    const volumeValue = document.getElementById('volume-value');
    const sortSelect = document.getElementById('sort-select');

    if (volumeSlider && volumeValue) {
        volumeSlider.value = player.volume;
        volumeValue.textContent = `${player.volume}%`;
    }
    if (sortSelect) {
        sortSelect.value = catalogState.sortBy;
    }
    updatePlayerUI();
    refreshAllUI();

    // 2. Отправка формы создания плейлиста
    const createForm = document.getElementById('create-playlist-form');
    createForm.addEventListener('submit', (event) => {
        event.preventDefault();
        showFormError('');

        const formData = new FormData(createForm);
        const name = (formData.get('name') || '').trim();
        const description = (formData.get('description') || '').trim();
        const access = formData.get('access') || 'private';

        if (!name) {
            showFormError('Ошибка: введите название плейлиста.');
            return;
        }
        if (name.length < 2 || name.length > 40) {
            showFormError('Ошибка: название должно быть от 2 до 40 символов.');
            return;
        }
        if (isDuplicatePlaylistName(name)) {
            showFormError('Ошибка: плейлист с таким названием уже существует.');
            return;
        }

        const newPlaylist = new Playlist(name, description, access);
        playlists.set(newPlaylist.id, newPlaylist);
        activePlaylistId = newPlaylist.id;

        createForm.reset();
        saveState();
        refreshAllUI();
    });

    // 3. Переключение, переименование и удаление плейлистов
    document.getElementById('playlist-select').addEventListener('change', (event) => {
        activePlaylistId = event.target.value;
        showFormError('');
        saveState();
        renderPlaylist(getActivePlaylist());
    });

    document.getElementById('rename-playlist-btn').addEventListener('click', () => {
        const current = getActivePlaylist();
        if (!current) return;

        const nextName = prompt('Введите новое название плейлиста (2-40 символов):', current.name);
        if (nextName === null) return;

        const trimmed = nextName.trim();
        if (trimmed.length < 2 || trimmed.length > 40) {
            showFormError('Ошибка: название должно быть от 2 до 40 символов.');
            return;
        }
        if (isDuplicatePlaylistName(trimmed, current.id)) {
            showFormError('Ошибка: плейлист с таким названием уже существует.');
            return;
        }

        showFormError('');
        current.name = trimmed;
        saveState();
        renderPlaylistSelector();
    });

    document.getElementById('delete-playlist-btn').addEventListener('click', () => {
        if (!activePlaylistId) return;

        playlists.delete(activePlaylistId);
        showFormError('');

        if (playlists.size === 0) {
            const fallback = new Playlist('Новый плейлист', '', 'private');
            playlists.set(fallback.id, fallback);
            activePlaylistId = fallback.id;
        } else {
            activePlaylistId = playlists.keys().next().value;
        }

        saveState();
        refreshAllUI();
    });

    // 4. Действия в каталоге (добавление в активный плейлист и в избранное)
    document.getElementById('catalog-list').addEventListener('click', (event) => {
        const actionBtn = event.target.closest('button[data-action]');
        if (!actionBtn) return;

        const action = actionBtn.dataset.action;
        if (action !== 'add' && action !== 'favorite') return;

        const card = actionBtn.closest('[data-track-id]');
        if (!card) return;

        const trackId = Number(card.dataset.trackId);
        const targetTrack = player.tracks.find(t => t.id === trackId);
        if (!targetTrack) return;
        if (action === 'add') {
            const currentPl = getActivePlaylist();
            if (currentPl.hasItem(trackId)) {
                showFormError('Трек "' + targetTrack.title + '" уже есть в плейлисте "' + currentPl.name + '".');
                return;
            }
            showFormError('');
            currentPl.addItem(targetTrack);
            saveState();
            renderPlaylistSelector();
            renderPlaylist(currentPl);
        } else if (action === 'favorite') {
            if (favoriteTrackIds.has(trackId)) {
                favoriteTrackIds.delete(trackId);
            } else {
                favoriteTrackIds.add(trackId);
            }
            saveState();
            applyFiltersAndSort();
        }
    });
    // 5. Удаление трека из активного плейлиста
    document.getElementById('playlist-list').addEventListener('click', (event) => {
        const removeBtn = event.target.closest('button[data-action="remove"]');
        if (!removeBtn) return;
        const item = removeBtn.closest('[data-track-id]');
        if (!item) return;
        const trackId = Number(item.dataset.trackId);
        const currentPl = getActivePlaylist();
        if (currentPl) {
            currentPl.removeItem(trackId);
            saveState();
            renderPlaylistSelector();
            renderPlaylist(currentPl);
        }
    });
    // 6. Фильтр "Только избранное" и автосохранение сортировки / громкости
    document.getElementById('favorites-only').addEventListener('change', (event) => {
        catalogState.onlyFavorites = event.target.checked;
        applyFiltersAndSort();
    });
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            saveState();
        });
    }
    if (volumeSlider) {
        volumeSlider.addEventListener('input', () => {
            saveState();
        });
    }
});