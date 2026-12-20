const searchInput = document.querySelector('.hero__input');
const placeSelect = document.querySelector('.hero__select');
const eventsList = document.querySelector('.events__list');
const eventsMessage = document.querySelector('.events__message');
const pagination = document.querySelector('.pagination');
const backdrop = document.querySelector('.backdrop');
const modalContent = document.querySelector('.modal__content');
const modalClose = document.querySelector('.modal__close');

const PER_PAGE = 20;

let allEvents = [];
let filteredEvents = [];
let currentPage = 1;

// ---------- Запит до API (events.json) ----------
async function getEvents() {
    const response = await fetch('./events.json');

    if (!response.ok) {
        throw new Error('Помилка ' + response.status);
    }

    return response.json();
}

getEvents()
    .then((events) => {
        allEvents = events;
        filteredEvents = events;
        fillPlaces();
        showPage(1);
    })
    .catch((error) => {
        eventsMessage.textContent = 'Не вдалося завантажити події: ' + error.message;
    });

// ---------- Список місць для select ----------
function fillPlaces() {
    const places = [];

    allEvents.forEach((item) => {
        const place = item.location;
        if (!places.includes(place)) {
            places.push(place);
        }
    });

    places.forEach((place) => {
        const option = document.createElement('option');
        option.value = place;
        option.textContent = place;
        placeSelect.append(option);
    });
}

// ---------- Пошук і фільтр ----------
function filterEvents() {
    const text = searchInput.value.trim().toLowerCase();
    const place = placeSelect.value;

    filteredEvents = allEvents.filter((item) => {
        const byName =
            item.event.toLowerCase().includes(text) ||
            item.artists.toLowerCase().includes(text);
        const byPlace = place === '' || item.location === place;
        return byName && byPlace;
    });

    showPage(1);
}

searchInput.addEventListener('input', filterEvents);
placeSelect.addEventListener('change', filterEvents);

document.querySelector('.hero__form').addEventListener('submit', (event) => {
    event.preventDefault();
});

// ---------- Картки ----------
function showPage(page) {
    currentPage = page;

    if (filteredEvents.length === 0) {
        eventsMessage.textContent = 'Нічого не знайдено';
        eventsList.innerHTML = '';
        pagination.innerHTML = '';
        return;
    }

    eventsMessage.textContent = '';

    const start = (page - 1) * PER_PAGE;
    const pageEvents = filteredEvents.slice(start, start + PER_PAGE);

    eventsList.innerHTML = pageEvents
        .map((item) => {
            return `
                <li class="events__item" data-id="${item.id}">
                    <div class="events__thumb">
                        <img src="${item.poster}" alt="${item.event}" class="events__poster" width="190" height="240" loading="lazy">
                    </div>
                    <h2 class="events__title">${item.event}</h2>
                    <p class="events__date">${item.date}</p>
                    <p class="events__location">
                        <svg width="8" height="11" viewBox="0 0 8 11">
                            <path d="M4 0a4 4 0 0 0-4 4c0 3 4 7 4 7s4-4 4-7a4 4 0 0 0-4-4Zm0 5.5A1.5 1.5 0 1 1 4 2.5a1.5 1.5 0 0 1 0 3Z" fill="#FFF"/>
                        </svg>
                        ${item.location}
                    </p>
                </li>`;
        })
        .join('');

    showPagination();
}

// ---------- Пагінація ----------
function showPagination() {
    const pages = Math.ceil(filteredEvents.length / PER_PAGE);
    pagination.innerHTML = '';

    if (pages < 2) {
        return;
    }

    for (let i = 1; i <= pages; i++) {
        const activeClass = i === currentPage ? ' pagination__button--active' : '';
        pagination.insertAdjacentHTML(
            'beforeend',
            `<li><button type="button" class="pagination__button${activeClass}" data-page="${i}">${i}</button></li>`,
        );
    }
}

pagination.addEventListener('click', (event) => {
    const button = event.target.closest('.pagination__button');
    if (!button) {
        return;
    }

    showPage(Number(button.dataset.page));
    document.querySelector('.events').scrollIntoView({ behavior: 'smooth' });
});

// ---------- Модальне вікно ----------
eventsList.addEventListener('click', (event) => {
    const card = event.target.closest('.events__item');
    if (!card) {
        return;
    }

    const item = allEvents.find((event) => event.id === Number(card.dataset.id));
    openModal(item);
});

function openModal(item) {
    modalContent.innerHTML = `
        <img src="${item.poster}" alt="" class="modal__avatar">
        <div class="modal__body">
            <img src="${item.poster}" alt="${item.event}" class="modal__poster">
            <div class="modal__info">
                <h3 class="modal__title">Info</h3>
                <p class="modal__text">${item.description}</p>

                <h3 class="modal__title">When</h3>
                <p class="modal__text">${item.date}<br>${item.time} (Kyiv)</p>

                <h3 class="modal__title">Where</h3>
                <p class="modal__text">${item.city}, Україна<br>${item.location}</p>

                <h3 class="modal__title">Who</h3>
                <p class="modal__text">${item.artists}</p>

                <h3 class="modal__title">Prices</h3>
                <ul class="modal__prices">
                    ${priceTemplate('Standard', item.prices.standard)}
                    ${priceTemplate('VIP', item.prices.vip)}
                </ul>
            </div>
        </div>
        <button type="button" class="modal__more" data-artist="${item.artists}">More from this author</button>`;

    backdrop.classList.remove('backdrop--hidden');
    document.body.classList.add('no-scroll');
}

function priceTemplate(type, price) {
    if (!price) {
        return '';
    }

    return `
        <li class="modal__price">
            <p class="modal__price-text">
                <svg class="modal__barcode" width="24" height="16" viewBox="0 0 24 16">
                    <path d="M0 0h2v16H0zM4 0h1v16H4zM7 0h3v16H7zM12 0h1v16h-1zM15 0h2v16h-2zM19 0h1v16h-1zM22 0h2v16h-2z" fill="currentColor"/>
                </svg>
                ${type} ${price}
            </p>
            <a href="https://karabas.com/" target="_blank" rel="noopener noreferrer" class="modal__buy">Buy tickets</a>
        </li>`;
}

function closeModal() {
    backdrop.classList.add('backdrop--hidden');
    document.body.classList.remove('no-scroll');
}

modalClose.addEventListener('click', closeModal);

backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
        closeModal();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeModal();
    }
});

// "More from this author" - показує всі події цього артиста
modalContent.addEventListener('click', (event) => {
    const button = event.target.closest('.modal__more');
    if (!button) {
        return;
    }

    closeModal();
    searchInput.value = button.dataset.artist;
    placeSelect.value = '';
    filterEvents();
    document.querySelector('.events').scrollIntoView({ behavior: 'smooth' });
});
