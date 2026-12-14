// ============================================================================
// МОДЕЛИ ДАННЫХ И ОБЪЕКТ ПРОИГРЫВАТЕЛЯ
// ============================================================================

function Track(id, title, artist, album, genre, duration, cover) {
    this.id = id;
    this.title = title;
    this.artist = artist;
    this.album = album || '';
    this.genre = genre || 'Без жанра';
    this.duration = typeof duration === 'number' && duration > 0 ? duration : 0;
    this.cover = cover || '';
}

function Playlist(name, description, access, id) {
    this.id = id || `pl_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    this.name = name || 'Мой плейлист';
    this.description = description || '';
    this.access = access === 'public' ? 'public' : 'private';
    this.items = [];

    this.hasItem = function (trackId) {
        return this.items.some(item => item.id === trackId);
    };

    this.addItem = function (track) {
        if (!this.hasItem(track.id)) {
            this.items.push(track);
            return true;
        }
        return false;
    };

    this.removeItem = function (trackId) {
        this.items = this.items.filter(item => item.id !== trackId);
    };

    // Псевдонимы для совместимости с кодом ЛР №10
    this.addTrack = this.addItem;
    this.removeTrack = this.removeItem;

    this.getTotalDuration = function () {
        return this.items.reduce((sum, track) => sum + track.duration, 0);
    };
}

// Статический метод восстановления экземпляра Playlist из JSON (Задача 5 ЛР №11)
Playlist.fromJSON = function (data, catalog) {
    const playlist = new Playlist(data.name, data.description, data.access, data.id);
    if (Array.isArray(data.trackIds)) {
        data.trackIds.forEach(trackId => {
            const track = catalog.find(t => t.id === trackId);
            if (track) {
                playlist.addItem(track);
            }
        });
    }
    return playlist;
};

const player = {
    tracks: [
        new Track(1, 'Midnight City', 'M83', "Hurry Up, We're Dreaming", 'Electronic', 243, ''),
        new Track(2, 'Instant Crush', 'Daft Punk', 'Random Access Memories', 'Electronic', 337, ''),
        new Track(3, 'Intro', 'The xx', '', 'Indie', 127, ''),
        new Track(4, 'Demo Tape', 'Unknown', '', 'Rock', 185, ''),
        new Track(5, 'Blinding Lights', 'The Weeknd', 'After Hours', 'Pop', 200, '')
    ],
    _currentTrackIndex: 0,
    _volume: 50,
    isPlaying: false,
    currentTime: 0,      // Добавлено для ЛР №10
    _timerId: null,      // Добавлено для ЛР №10
    onTimeUpdate: null,  // Коллбэк для синхронизации UI

    get currentTrack() { return this.tracks[this._currentTrackIndex]; },

    get volume() { return this._volume; },
    set volume(value) {
        const num = Number(value);
        if (!Number.isNaN(num)) {
            this._volume = Math.max(0, Math.min(100, Math.round(num)));
        }
    },

    get status() {
        const state = this.isPlaying ? 'Воспроизведение' : 'Пауза';
        const track = this.currentTrack;
        if (!track) return 'Статус: Ожидание | Трек не выбран';
        const timeProgress = `${formatTime(this.currentTime)} / ${formatTime(track.duration)}`;
        return `Статус: ${state} | Трек: ${track.artist} - ${track.title} (${timeProgress}) | Громкость: ${this._volume}%`;
    },

    play() {
        if (!this.currentTrack) return;
        this.isPlaying = true;
    },

    pause() {
        this.isPlaying = false;
    },

    next() {
        if (this._currentTrackIndex === this.tracks.length - 1) {
            this._currentTrackIndex = 0;
        } else {
            this._currentTrackIndex++;
        }
        this.currentTime = 0;
    },

    previous() {
        if (this._currentTrackIndex === 0) {
            this._currentTrackIndex = this.tracks.length - 1;
        } else {
            this._currentTrackIndex--;
        }
        this.currentTime = 0;
    }
};

// ============================================================================
// ФУНКЦИИ ОТРИСОВКИ DOM (ЛАБОРАТОРНАЯ РАБОТА №9)
// ============================================================================

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function createTrackCard(track) {
    const card = document.createElement('article');
    card.className = 'track-card';
    card.dataset.trackId = track.id;

    let coverElement;
    if (track.cover) {
        coverElement = document.createElement('img');
        coverElement.className = 'track-cover';
        coverElement.src = track.cover;
        coverElement.alt = track.title;
    } else {
        coverElement = document.createElement('div');
        coverElement.className = 'track-cover track-cover--placeholder';
        coverElement.textContent = '[ NO COVER ]';
    }

    const title = document.createElement('h3');
    title.className = 'track-title';
    title.textContent = track.title;

    const artist = document.createElement('p');
    artist.className = 'track-artist';
    artist.textContent = track.artist;

    const meta = document.createElement('div');
    meta.className = 'track-meta';
    const albumText = track.album ? track.album : 'Альбом не указан';
    meta.innerHTML = `
        <div>АЛЬБОМ: ${albumText}</div>
        <div>ЖАНР: ${track.genre} | ${formatTime(track.duration)}</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'track-actions';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.textContent = 'Играть';
    playBtn.dataset.action = 'play'; // Для делегирования в ЛР №10

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.textContent = 'В плейлист';
    addBtn.dataset.action = 'add'; // Для делегирования в ЛР №10

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    const isFav = typeof favoriteTrackIds !== 'undefined' && favoriteTrackIds.has(track.id);
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.title = isFav ? 'Убрать из избранного' : 'Добавить в избранное';
    favBtn.dataset.action = 'favorite'; // Для делегирования в ЛР №11

    actions.append(playBtn, addBtn, favBtn);
    card.append(coverElement, title, artist, meta, actions);

    return card;
}

function renderCatalog(tracks) {
    const catalogContainer = document.getElementById('catalog-list');
    const countBadge = document.getElementById('catalog-count');

    catalogContainer.innerHTML = '';
    countBadge.textContent = `ВСЕГО: ${tracks.length}`;

    if (!tracks || tracks.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.className = 'empty-message';
        emptyMsg.textContent = 'Композиции не найдены';
        catalogContainer.append(emptyMsg);
        return;
    }

    const fragment = document.createDocumentFragment();
    tracks.forEach(track => {
        fragment.append(createTrackCard(track));
    });

    catalogContainer.append(fragment);
}

function renderPlaylist(playlist) {
    const playlistContainer = document.getElementById('playlist-list');
    const countEl = document.getElementById('playlist-count');
    const durationEl = document.getElementById('playlist-duration');

    playlistContainer.innerHTML = '';

    if (!playlist) return;

    const items = playlist.items || [];
    const totalSeconds = playlist.getTotalDuration();

    countEl.textContent = `ТРЕКОВ: ${items.length}`;
    durationEl.textContent = `ВРЕМЯ: ${formatTime(totalSeconds)}`;

    if (items.length === 0) {
        const emptyItem = document.createElement('li');
        emptyItem.className = 'empty-message';
        emptyItem.textContent = 'В плейлисте пока нет композиций';
        playlistContainer.append(emptyItem);
        return;
    }

    const fragment = document.createDocumentFragment();

    items.forEach((track, index) => {
        const item = document.createElement('li');
        item.className = 'playlist-item';
        item.dataset.trackId = track.id;

        const info = document.createElement('div');
        info.innerHTML = `<strong>${index + 1}. ${track.title}</strong><br>${track.artist} [${formatTime(track.duration)}]`;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.textContent = 'X';
        removeBtn.dataset.action = 'remove'; // Для делегирования в ЛР №10

        item.append(info, removeBtn);
        fragment.append(item);
    });

    playlistContainer.append(fragment);
}
