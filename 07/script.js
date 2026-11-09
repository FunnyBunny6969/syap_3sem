// ============================================================================
// ЗАДАНИЕ 1. Базовый класс медиаконтента
// ============================================================================
class MediaContent {
    // Статическое свойство (счётчик объектов)
    static createdCount = 0;

    constructor(id, title, duration, filePath) {
        if (!title || typeof title !== 'string' || title.trim() === "") {
            throw new Error("Название контента не должно быть пустым.");
        }
        if (typeof duration !== 'number' || duration <= 0) {
            throw new Error("Продолжительность должна быть положительным числом.");
        }

        this.id = id;
        this.title = title;
        this.duration = duration; // в секундах
        this.filePath = filePath;
        this._isAvailable = true;

        // Инкрементируем статический счётчик при создании каждого объекта
        MediaContent.createdCount++;
    }

    // Статический метод получения количества созданных объектов
    static getCreatedCount() {
        return MediaContent.createdCount;
    }

    // Геттер форматирования времени (например, 125 секунд -> 02:05)
    get formattedDuration() {
        const minutes = Math.floor(this.duration / 60);
        const seconds = this.duration % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    // Геттер и сеттер доступности
    get isAvailable() {
        return this._isAvailable;
    }
    set isAvailable(value) {
        if (typeof value === 'boolean') {
            this._isAvailable = value;
        }
    }

    getInfo() {
        return `Медиа: ${this.title} [${this.formattedDuration}] (Доступен: ${this._isAvailable ? 'Да' : 'Нет'})`;
    }
}

// --- БЛОК ЗАПУСКА И ПРОВЕРКИ ЗАДАНИЯ 1 ---
console.log("=== ПРОВЕРКА ЗАДАНИЯ 1 ===");
const baseMedia = new MediaContent(1, "Тестовый звук", 205, "/audio/test.mp3");
console.log(baseMedia.getInfo());
console.log("Форматированное время (ожидаем 03:25 для 205с):", baseMedia.formattedDuration);

baseMedia.isAvailable = false;
console.log("После изменения доступности:", baseMedia.getInfo());
console.log("Всего медиа-объектов создано:", MediaContent.getCreatedCount());


// ============================================================================
// ЗАДАНИЕ 2. Классы композиций и подкастов (Наследование)
// ============================================================================
class Track extends MediaContent {
    constructor(id, title, duration, filePath, artist, album, genre) {
        // Вызов конструктора родительского класса
        super(id, title, duration, filePath);
        this.artist = artist;
        this.album = album;
        this.genre = genre;
    }

    // Переопределение метода getInfo()
    getInfo() {
        return `Композиция: ${this.title} — ${this.artist}, ${this.formattedDuration} (Альбом: ${this.album}, Жанр: ${this.genre})`;
    }
}

class PodcastEpisode extends MediaContent {
    constructor(id, title, duration, filePath, author, podcastName, episodeNumber) {
        // Вызов конструктора родительского класса
        super(id, title, duration, filePath);
        this.author = author;
        this.podcastName = podcastName;
        this.episodeNumber = episodeNumber;
    }

    // Переопределение метода getInfo()
    getInfo() {
        return `Подкаст: ${this.podcastName}, выпуск ${this.episodeNumber} — ${this.title} (Автор: ${this.author}, ${this.formattedDuration})`;
    }
}

// --- БЛОК ЗАПУСКА И ПРОВЕРКИ ЗАДАНИЯ 2 ---
console.log("\n=== ПРОВЕРКА ЗАДАНИЯ 2 ===");
// Создаем 5 композиций и 2 подкаста согласно финальным требованиям к результату
const track1 = new Track(101, "Night Drive", 205, "/music/t1.mp3", "Neon Lights", "SynthWave 84", "Retrowave");
const track2 = new Track(102, "Starboy", 230, "/music/t2.mp3", "The Weeknd", "Starboy", "Pop");
const track3 = new Track(103, "Numb", 187, "/music/t3.mp3", "Linkin Park", "Meteora", "Rock");
const track4 = new Track(104, "Shape of You", 233, "/music/t4.mp3", "Ed Sheeran", "Divide", "Pop");
const track5 = new Track(105, "Lose Yourself", 326, "/music/t5.mp3", "Eminem", "8 Mile", "Rap");

const podcast1 = new PodcastEpisode(201, "Как работает браузер", 725, "/podcasts/p1.mp3", "Илья", "Web Inside", 12);
const podcast2 = new PodcastEpisode(202, "Тренды Нейросетей 2026", 1240, "/podcasts/p2.mp3", "Анна", "AI Today", 45);

console.log(track1.getInfo());
console.log(podcast1.getInfo());
console.log("Счётчик объектов вырос до:", MediaContent.getCreatedCount());


// ============================================================================
// ЗАДАНИЕ 3. Класс плейлиста (Инкапсуляция)
// ============================================================================
class Playlist {
    // Приватное свойство класса (начинается с #)
    #items = [];

    constructor(id, title) {
        this.id = id;
        this.title = title;
    }

    // Геттер items возвращает копию массива (чтобы нельзя было мутировать массив снаружи)
    get items() {
        return [...this.#items];
    }

    get itemsCount() {
        return this.#items.length;
    }

    addItem(item) {
        // Разрешено добавлять только экземпляры MediaContent (или его наследников)
        if (!(item instanceof MediaContent)) {
            console.log(`Ошибка: Можно добавлять только медиаконтент.`);
            return;
        }
        // Повторное добавление одного и того же объекта по id запрещено
        const hasDuplicate = this.#items.some(existingItem => existingItem.id === item.id);
        if (hasDuplicate) {
            console.log(`Ошибка: Элемент с ID ${item.id} уже есть в плейлисте "${this.title}".`);
            return;
        }
        this.#items.push(item);
    }

    removeItem(id) {
        this.#items = this.#items.filter(item => item.id !== id);
    }

    findItem(id) {
        return this.#items.find(item => item.id === id) || null;
    }

    hasItem(id) {
        return this.#items.some(item => item.id === id);
    }

    clear() {
        this.#items = [];
    }

    getTotalDuration() {
        const totalSeconds = this.#items.reduce((sum, item) => sum + item.duration, 0);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
}

// --- БЛОК ЗАПУСКА И ПРОВЕРКИ ЗАДАНИЯ 3 ---
console.log("\n=== ПРОВЕРКА ЗАДАНИЯ 3 ===");
const playlistFavorites = new Playlist(1, "Любимые треки");
const playlistPodcasts = new Playlist(2, "Вечерние подкасты");

// Добавление контента
playlistFavorites.addItem(track1);
playlistFavorites.addItem(track2);
playlistFavorites.addItem(track3);
playlistFavorites.addItem(track1); // Дубликат — выдаст ошибку в консоль
playlistFavorites.addItem({ title: "Фейк", duration: 100 }); // Не MediaContent — выдаст ошибку

playlistPodcasts.addItem(podcast1);
playlistPodcasts.addItem(podcast2);

console.log(`Количество элементов в плейлисте "${playlistFavorites.title}":`, playlistFavorites.itemsCount);
console.log("Общая продолжительность любимых треков:", playlistFavorites.getTotalDuration());

// Проверка поиска и удаления
console.log("Найден ли трек 102?:", playlistFavorites.findItem(102)?.title);
playlistFavorites.removeItem(102);
console.log("Есть ли трек 102 после удаления?:", playlistFavorites.hasItem(102));


// ============================================================================
// ЗАДАНИЕ 4. Класс проигрывателя
// ============================================================================
class Player {
    #items = []; // Приватный список воспроизведения
    
    constructor() {
        this._currentTrackIndex = 0;
        this._volume = 50;
        this._isPlaying = false;
    }

    get currentItem() {
        if (this.#items.length === 0) return null;
        return this.#items[this._currentTrackIndex];
    }

    get status() {
        if (this.#items.length === 0) return "Список воспроизведения пуст.";
        const state = this._isPlaying ? "Воспроизведение" : "Пауза";
        return `[Плеер] Статус: ${state} | Текущий элемент: ${this.currentItem.title} | Громкость: ${this._volume}%`;
    }

    get volume() {
        return this._volume;
    }
    set volume(value) {
        if (typeof value === 'number' && value >= 0 && value <= 100 && Number.isInteger(value)) {
            this._volume = value;
            console.log(`Громкость изменена на: ${this._volume}%`);
        } else {
            console.log("Ошибка: Громкость должна быть целым числом от 0 до 100.");
        }
    }

    loadPlaylist(playlist) {
        if (!(playlist instanceof Playlist)) {
            console.log("Ошибка: Передан некорректный объект плейлиста.");
            return;
        }
        this.#items = playlist.items; // Считываем копию массива через геттер плейлиста
        this._currentTrackIndex = 0;
        this._isPlaying = false;
        console.log(`Плейлист "${playlist.title}" успешно загружен в плеер. Элементов: ${this.#items.length}`);
    }

    play() {
        if (this.#items.length === 0) return;
        this._isPlaying = true;
        console.log(`Запущено: ${this.currentItem.title}`);
    }

    pause() {
        this._isPlaying = false;
        console.log(`Музыка приостановлена.`);
    }

    next() {
        if (this.#items.length === 0) return;
        if (this._currentTrackIndex === this.#items.length - 1) {
            this._currentTrackIndex = 0; // закольцовывание на первый элемент
        } else {
            this._currentTrackIndex++;
        }
        console.log(`Переключение вперед -> ${this.currentItem.title}`);
    }

    previous() {
        if (this.#items.length === 0) return;
        if (this._currentTrackIndex === 0) {
            this._currentTrackIndex = this.#items.length - 1; // закольцовывание на последний элемент
        } else {
            this._currentTrackIndex--;
        }
        console.log(`Переключение назад <- ${this.currentItem.title}`);
    }
}

// --- БЛОК ЗАПУСКА И ПРОВЕРКИ ЗАДАНИЯ 4 ---
console.log("\n=== ПРОВЕРКА ЗАДАНИЯ 4 ===");
const myPlayer = new Player();

// Создаем полноценный плейлист для теста плеера (включаем туда треки и подкасты из Задания 2)
const mixedPlaylist = new Playlist(3, "Микс");
mixedPlaylist.addItem(track4);
mixedPlaylist.addItem(track5);
mixedPlaylist.addItem(podcast1);

myPlayer.loadPlaylist(mixedPlaylist);
console.log(myPlayer.status);

myPlayer.play();
myPlayer.volume = 75; // Устанавливаем рабочую громкость
myPlayer.volume = 150; // Передаем некорректный объем (сработает валидация сеттера)

myPlayer.next(); // С трека 4 переключит на трек 5
myPlayer.next(); // С трека 5 на подкаст 1
myPlayer.next(); // Плеер закольцуется обратно на трек 4
myPlayer.previous(); // Снова вернется на подкаст 1

myPlayer.pause();
console.log(myPlayer.status);


// ============================================================================
// ЗАДАНИЕ 5. Проверка полиморфизма
// ============================================================================
// --- БЛОК ЗАПУСКА И ПРОВЕРКИ ЗАДАНИЯ 5 ---
console.log("\n=== ПРОВЕРКА ЗАДАНИЯ 5 (ПОЛИМОРФИЗМ) ===");

// Создаем общий массив, содержащий разнородные объекты (класс Track и класс PodcastEpisode)
const mediaLibrary = [track1, track2, podcast1, track3, podcast2];

// Однотипно вызываем метод getInfo() у каждого объекта, не проверяя его конкретный класс
mediaLibrary.forEach((media, index) => {
    console.log(`Элемент #${index + 1}: ${media.getInfo()}`);
});
