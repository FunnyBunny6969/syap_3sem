// Конструктор композиции (в стиле TASK01: Product)
function Track(id, title, artist, album, genre, duration, cover) {
    this.id = id;
    this.title = title;
    this.artist = artist;
    this.album = album || '';
    this.genre = genre || 'Без жанра';
    this.duration = typeof duration === 'number' && duration > 0 ? duration : 0;
    this.cover = cover || '';
}

// Конструктор плейлиста (в стиле TASK02: ShoppingCart)
function Playlist(name) {
    this.name = name || 'Мой плейлист';
    this.items = [];

    this.addTrack = function (track) {
        const exists = this.items.some(item => item.id === track.id);
        if (!exists) {
            this.items.push(track);
        }
    };

    this.removeTrack = function (trackId) {
        this.items = this.items.filter(item => item.id !== trackId);
    };

    this.getTotalDuration = function () {
        return this.items.reduce((sum, track) => sum + track.duration, 0);
    };
}

// Объект проигрывателя из TASK05 (дополнен полями для карточек каталога)
const player = {
    tracks: [
        new Track(1, 'Midnight City', 'M83', "Hurry Up, We're Dreaming", 'Electronic', 243, 'https://unsplash.com'),
        new Track(2, 'Instant Crush', 'Daft Punk', 'Random Access Memories', 'Electronic', 337, ''), // Без обложки
        new Track(3, 'Intro', 'The xx', '', 'Indie', 127, 'https://unsplash.com'), // Без альбома
        new Track(4, 'Demo Tape', 'Unknown', '', 'Rock', 185, '') // Без обложки и альбома
    ],
    _currentTrackIndex: 0,
    _volume: 50,
    isPlaying: false,

    get currentTrack() { return this.tracks[this._currentTrackIndex]; },

    get volume() { return this._volume; },
    set volume(value) {
        if (typeof value === 'number' && value >= 0 && value <= 100 && Number.isInteger(value)) {
            this._volume = value;
        }
    },

    get status() {
        const state = this.isPlaying ? 'Воспроизведение' : 'Пауза';
        const track = this.currentTrack;
        if (!track) return 'Статус: Ожидание | Трек не выбран';
        return `Статус: ${state} | Трек: ${track.artist} - ${track.title} | Громкость: ${this._volume}%`;
    },

    play() { this.isPlaying = true; },
    pause() { this.isPlaying = false; },

    next() {
        if (this._currentTrackIndex === this.tracks.length - 1) {
            this._currentTrackIndex = 0;
        } else {
            this._currentTrackIndex++;
        }
    },

    previous() {
        if (this._currentTrackIndex === 0) {
            this._currentTrackIndex = this.tracks.length - 1;
        } else {
            this._currentTrackIndex--;
        }
    }
};

// ============================================================================
// ЛАБОРАТОРНАЯ РАБОТА №9: РАБОТА С DOM
// ============================================================================

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// Задание 2: Карточка композиции
function createTrackCard(track) {
    const card = document.createElement('article');
    card.className = 'track-card';
    card.dataset.trackId = track.id;

    // Состояние: обложка отсутствует -> стандартная заглушка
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

    // Состояние: альбом не указан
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

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.textContent = 'В плейлист';

    actions.append(playBtn, addBtn);
    card.append(coverElement, title, artist, meta, actions);

    return card;
}

// Задание 3: Вывод каталога через DocumentFragment
function renderCatalog(tracks) {
    const catalogContainer = document.getElementById('catalog-list');
    const countBadge = document.getElementById('catalog-count');

    catalogContainer.innerHTML = '';
    countBadge.textContent = `ВСЕГО: ${tracks.length}`;

    // Состояние: каталог пуст
    if (!tracks || tracks.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.className = 'empty-message';
        emptyMsg.textContent = 'В каталоге пока нет композиций';
        catalogContainer.append(emptyMsg);
        return;
    }

    const fragment = document.createDocumentFragment();
    tracks.forEach(track => {
        fragment.append(createTrackCard(track));
    });

    catalogContainer.append(fragment);
}

// Задание 4: Вывод плейлиста
function renderPlaylist(playlist) {
    const playlistContainer = document.getElementById('playlist-list');
    const countEl = document.getElementById('playlist-count');
    const durationEl = document.getElementById('playlist-duration');

    playlistContainer.innerHTML = '';

    const items = playlist.items || [];
    const totalSeconds = playlist.getTotalDuration();

    countEl.textContent = `ТРЕКОВ: ${items.length}`;
    durationEl.textContent = `ВРЕМЯ: ${formatTime(totalSeconds)}`;

    // Состояние: плейлист пуст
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

        item.append(info, removeBtn);
        fragment.append(item);
    });

    playlistContainer.append(fragment);
}

// ============================================================================
// ИНИЦИАЛИЗАЦИЯ СТРАНИЦЫ
// ============================================================================

const myPlaylist = new Playlist('Избранное');
myPlaylist.addTrack(player.tracks[0]);
myPlaylist.addTrack(player.tracks[1]);

document.addEventListener('DOMContentLoaded', () => {
    // Выводим статус из геттера player.status (TASK05)
    document.getElementById('player-status').textContent = player.status;

    // Отрисовываем каталог и плейлист
    renderCatalog(player.tracks);
    renderPlaylist(myPlaylist);
});
