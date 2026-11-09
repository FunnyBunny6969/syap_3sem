// ============================================================================
// TASK01: Создание товаров
// ============================================================================
function Product(id, title, price, category) {
    this.id = id;
    this.title = title;
    this.price = typeof price === 'number' && price > 0 ? price : 0;
    this.category = category;
    this.isAvailable = true;

    this.getInfo = function () {
        return `ID: ${this.id}, Название: ${this.title}, Цена: ${this.price}, Категория: ${this.category}, Доступен: ${this.isAvailable ? 'Да' : 'Нет'}`;
    };

    this.changePrice = function (newPrice) {
        if (typeof newPrice === 'number' && newPrice > 0) {
            this.price = newPrice;
        }
    };

    this.applyDiscount = function (percent) {
        if (typeof percent === 'number' && percent >= 0 && percent <= 100) {
            this.price = this.price * (1 - percent / 100);
        }
    };

    this.disable = function () {
        this.isAvailable = false;
    };

    this.enable = function () {
        this.isAvailable = true;
    };
}

// --- БЛОК ЗАПУСКА И ПРОВЕРКИ TASK01 ---
console.log("=== ЗАПУСК TASK01 ===");
const phone = new Product(101, "iPhone 15", 3000, "Смартфоны");
const caseCover = new Product(102, "Чехол MagSafe", 150, "Аксессуары");

console.log("Исходный инфо:", phone.getInfo());
phone.changePrice(-500); // Некорректная цена (игнор)
phone.changePrice(2800); // Изменит на 2800
phone.applyDiscount(10); // Скидка 10% -> 2520
console.log("После изменения цены и скидки (ожидаем 2520):", phone.price);

phone.disable();
console.log("После disable():", phone.getInfo());
phone.enable();


// ============================================================================
// TASK02: Корзины покупателей
// ============================================================================
function ShoppingCart(customerName) {
    this.customerName = customerName;
    this.currency = 'BYN';
    this.items = [];
    this.discount = 0;

    this.addItem = function (product, quantity) {
        if (!product.isAvailable) return;
        if (typeof quantity !== 'number' || quantity <= 0 || !Number.isInteger(quantity)) return;

        const existingItem = this.items.find(item => item.product.id === product.id);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({ product: product, quantity: quantity });
        }
    };

    this.removeItem = function (productId) {
        this.items = this.items.filter(item => item.product.id !== productId);
    };

    this.changeQuantity = function (productId, quantity) {
        if (typeof quantity !== 'number' || quantity <= 0 || !Number.isInteger(quantity)) return;
        const existingItem = this.items.find(item => item.product.id === productId);
        if (existingItem) {
            existingItem.quantity = quantity;
        }
    };

    this.setDiscount = function (percent) {
        if (typeof percent === 'number' && percent >= 0 && percent <= 100) {
            this.discount = percent;
        }
    };

    this.getTotalBeforeDiscount = function () {
        return this.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    };

    this.getTotal = function () {
        const totalBefore = this.getTotalBeforeDiscount();
        return totalBefore * (1 - this.discount / 100);
    };

    this.getSummary = function () {
        return this.items.map(item =>
            `${item.product.title} — ${item.quantity} шт. х ${item.product.price} ${this.currency}`
        );
    };
}

// --- БЛОК ЗАПУСКА И ПРОВЕРКИ TASK02 ---
console.log("\n=== ЗАПУСК TASK02 ===");
const cart = new ShoppingCart("Алексей");

// Используем созданные в TASK01 товары phone (цена 2520) и caseCover (цена 150)
cart.addItem(phone, 2);     // 2 * 2520 = 5040
cart.addItem(caseCover, 1); // 1 * 150 = 150
console.log("Чек до скидки (ожидаем 5190):", cart.getTotalBeforeDiscount());

caseCover.disable();
cart.addItem(caseCover, 5); // Товар недоступен, не добавится

cart.changeQuantity(101, 1); // Изменили количество айфонов с 2 на 1 -> Чек: 2520 + 150 = 2670
cart.setDiscount(10); // Скидка 10%
console.log("Итого со скидкой 10% (ожидаем 2403):", cart.getTotal());
console.log("Сводка строк:", cart.getSummary());

cart.removeItem(102); // Удалили чехол
console.log("После удаления чехла:", cart.getSummary());


// ============================================================================
// TASK03: Тарифы доставки
// ============================================================================
function DeliveryTariff(title, basePrice, pricePerKilogram, maxWeight) {
    this.title = title;
    this.basePrice = basePrice;
    this.pricePerKilogram = pricePerKilogram;
    this.maxWeight = maxWeight;

    this.canDeliver = function (weight) {
        return typeof weight === 'number' && weight > 0 && weight <= this.maxWeight;
    };

    this.calculate = function (weight) {
        if (!this.canDeliver(weight)) {
            return null;
        }
        const cost = this.basePrice + (weight * this.pricePerKilogram);
        return cost < 0 ? 0 : cost;
    };

    this.getInfo = function (weight) {
        const cost = this.calculate(weight);
        if (cost === null) {
            return `Доставка тарифом "${this.title}" на вес ${weight} кг невозможна.`;
        }
        return `Тариф: ${this.title}. Вес: ${weight} кг. Стоимость доставки: ${cost} BYN.`;
    };
}

// --- БЛОК ЗАПУСКА И ПРОВЕРКИ TASK03 ---
console.log("\n=== ЗАПУСК TASK03 ===");
const courier = new DeliveryTariff("Курьер Экспресс", 10, 2, 15);

console.log("Можно ли доставить 10 кг?:", courier.canDeliver(10)); // true
console.log("Можно ли доставить 20 кг?:", courier.canDeliver(20)); // false (max 15)
console.log("Расчет стоимости для 5 кг (10 + 5*2 = 20):", courier.calculate(5)); 
console.log("Инфо метода getInfo(5):", courier.getInfo(5));
console.log("Инфо метода getInfo(25):", courier.getInfo(25));


// ============================================================================
// TASK04: Настройки интерфейса
// ============================================================================
const interfaceSettings = {
    _theme: 'light',
    _fontSize: 16,
    _language: 'ru',

    get theme() { return this._theme; },
    set theme(value) {
        const validThemes = ['light', 'dark', 'system'];
        if (validThemes.includes(value)) this._theme = value;
    },

    get fontSize() { return this._fontSize; },
    set fontSize(value) {
        if (typeof value === 'number' && value >= 10 && value <= 36) this._fontSize = value;
    },

    get language() { return this._language; },
    set language(value) {
        const validLanguages = ['ru', 'en', 'be'];
        if (validLanguages.includes(value)) this._language = value;
    },

    get cssClasses() {
        return `theme-${this._theme} size-${this._fontSize} lang-${this._language}`;
    },

    get summary() {
        return `Тема: ${this._theme}, Шрифт: ${this._fontSize}px, Язык: ${this._language.toUpperCase()}`;
    },

    reset() {
        this.theme = 'light';
        this.fontSize = 16;
        this.language = 'ru';
    }
};

// --- БЛОК ЗАПУСКА И ПРОВЕРКИ TASK04 ---
console.log("\n=== ЗАПУСК TASK04 ===");
console.log("Дефолтный summary:", interfaceSettings.summary);

interfaceSettings.theme = 'dark'; // Изменит
interfaceSettings.fontSize = 24; // Изменит
interfaceSettings.fontSize = 50; // Некорректный (игнор)
interfaceSettings.language = 'en'; // Изменит

console.log("После изменений:", interfaceSettings.summary);
console.log("Геттер cssClasses:", interfaceSettings.cssClasses);

interfaceSettings.reset();
console.log("После reset():", interfaceSettings.summary);


// ============================================================================
// TASK05: Музыкальный проигрыватель
// ============================================================================
const player = {
    tracks: [
        { id: 1, title: 'Midnight City', artist: 'M83' },
        { id: 2, title: 'Instant Crush', artist: 'Daft Punk' },
        { id: 3, title: 'Intro', artist: 'The xx' },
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

// --- БЛОК ЗАПУСКА И ПРОВЕРКИ TASK05 ---
console.log("\n=== ЗАПУСК TASK05 ===");
console.log("Текущий трек на старте:", player.currentTrack.title); // Midnight City

player.play();
player.volume = 85;
console.log("Геттер status:", player.status);

player.next();
console.log("После next() (ожидаем Instant Crush):", player.currentTrack.title);

player.previous(); 
player.previous(); // Переход назад за левую границу (на последний трек)
console.log("После перехода назад за границы (ожидаем Intro):", player.currentTrack.title);

player.volume = 150; // Некорректный объем (игнор)
console.log("Проверка громкости после сбоя (ожидаем 85):", player.volume);
