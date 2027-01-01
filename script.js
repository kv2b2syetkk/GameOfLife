
const playerCount = document.getElementById("playerCount");
const playerNames = document.getElementById("playerNames");
const startButton = document.getElementById("startButton");
const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const board = document.getElementById("board");
const playersPanel = document.getElementById("playersPanel");
const turnInfo = document.getElementById("turnInfo");
const dice = document.getElementById("dice");
const rollButton = document.getElementById("rollButton");
const modal = document.getElementById("modal");
const modalContent = document.getElementById("modalContent");
const closeModal = document.getElementById("closeModal");

let players = [];
let currentPlayer = 0;
let gameFinished = false;
let waitingForChoice = false;

const pawnColors = [
    "#ff4545",
    "#398cff",
    "#ffdc35",
    "#38d978"
];

const jobs = [
    { name: "Lekarz", salary: 8000, education: true },
    { name: "Programista", salary: 6500, education: true },
    { name: "Architekt", salary: 7000, education: true },
    { name: "Kucharz", salary: 4000, education: false },
    { name: "Policjant", salary: 5000, education: false },
    { name: "Mechanik", salary: 4500, education: false },
    { name: "Nauczyciel", salary: 5500, education: true },
    { name: "Przedsiebiorca", salary: 9000, education: false },
    { name: "Prawnik", salary: 8500, education: true },
    { name: "Inzynier", salary: 7500, education: true },
    { name: "Kelner", salary: 3000, education: false },
    { name: "Projektant", salary: 6000, education: false }
];

const houses = [
    { name: "Maly dom", price: 20000, happiness: 5 },
    { name: "Rodzinny dom", price: 45000, happiness: 12 },
    { name: "Willa", price: 90000, happiness: 20 }
];

// Pola specjalne
const specialFields = {
    60: "education",
    120: "job",
    170: "house",
    200: "gift",
    250: "gift"
};

// Wybór liczby graczy i wyświetlanie pól na nicki
function updateNameInputs() {
    playerNames.innerHTML = "";

    const count = Number(playerCount.value);

    for (let i = 0; i < count; i++) {
        const input = document.createElement("input");

        input.className = "player-input";
        input.placeholder = `Nazwa gracza ${i + 1}`;
        input.value = `Gracz ${i + 1}`;
        input.maxLength = 18;
        input.id = `playerName${i}`;

        playerNames.appendChild(input);
    }
}

playerCount.addEventListener("change", updateNameInputs);
updateNameInputs();

// Rozpoczęcie gry
startButton.addEventListener("click", () => {
    const count = Number(playerCount.value);

    players = [];

    for (let i = 0; i < count; i++) {
        const name = document.getElementById(`playerName${i}`).value.trim();

        if (!name) {
            alert("Kazdy gracz musi miec nazwe!");
            return;
        }

        players.push({
            name: name,
            position: 0,
            money: 5000,
            salary: 0,
            job: "Brak pracy",
            education: false,
            house: null,
            happiness: 50,
            totalTaxes: 0,
            totalEarnings: 0,
            visited: {}
        });
    }

    currentPlayer = 0;
    gameFinished = false;

    startScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    createBoard();
    renderPlayers();
    updateTurn();

    showModal(
        "WITAJ W GAME OF LIFE!",
        "Wszyscy gracze rozpoczynaja swoja historie. Pierwszy ruch nalezy do " + players[0].name + ".",
        [
            {
                label: "ZACZYNAMY!",
                detail: "Rozpocznij gre",
                action: finishTurn
            }
        ]
    );
});

// Określanie rodzaju pola
function getFieldType(number) {
    if (specialFields[number]) return "special";

    if (number % 13 === 0 || number % 29 === 0) {
        return "tax";
    }

    if (number % 11 === 0 || number % 17 === 0) {
        return "income";
    }

    return "white";
}

// Tworzenie planszy 300 pól
function createBoard() {
    board.innerHTML = "";

    for (let i = 1; i <= 300; i++) {
        const type = getFieldType(i);
        const tile = document.createElement("div");

        tile.className = "tile";

        if (type === "tax") tile.classList.add("tax");
        if (type === "income") tile.classList.add("income");
        if (type === "special") tile.classList.add("special");

        let icon = "⬜";

        if (type === "tax") icon = "💸";
        if (type === "income") icon = "💰";

        if (i === 1) icon = "🏁";
        if (i === 60) icon = "🎓";
        if (i === 120) icon = "💼";
        if (i === 170) icon = "🏠";
        if (i === 200 || i === 250) icon = "🎁";
        if (i === 300) icon = "🏆";

        tile.id = `tile${i}`;

        tile.innerHTML = `
            <span class="tile-number">${String(i).padStart(3, "0")}</span>
            <span class="tile-icon">${icon}</span>
            <div class="pawns"></div>
        `;

        board.appendChild(tile);
    }

    renderPawns();
}

// Pionki graczy
function renderPawns() {
    document.querySelectorAll(".pawns").forEach(el => {
        el.innerHTML = "";
    });

    players.forEach((player, index) => {
        if (player.position <= 0) return;

        const tile = document.querySelector(
            `#tile${player.position} .pawns`
        );

        if (!tile) return;

        const pawn = document.createElement("div");
        pawn.className = "pawn";
        pawn.style.background = pawnColors[index];

        pawn.title = player.name;

        tile.appendChild(pawn);
    });
}

// Panel graczy
function renderPlayers() {
    playersPanel.innerHTML = "";

    players.forEach((player, index) => {
        const card = document.createElement("div");

        card.className = "player-card";

        if (index === currentPlayer) {
            card.classList.add("active");
        }

        card.innerHTML = `
            <h3>
                <span style="
                    display:inline-block;
                    width:11px;
                    height:11px;
                    border-radius:50%;
                    background:${pawnColors[index]};
                "></span>
                ${escapeHTML(player.name)}
            </h3>
            <p>💰 Pieniadze: ${player.money.toLocaleString("pl-PL")}$</p>
            <p>💼 Praca: ${escapeHTML(player.job)}</p>
            <p>🏠 Dom: ${player.house ? escapeHTML(player.house.name) : "Brak"}</p>
            <p>❤️ Happiness: ${player.happiness}/100</p>
            <p>📍 Pole: ${player.position}/300</p>
        `;

        playersPanel.appendChild(card);
    });
}

// Zabezpieczenie nazw graczy przed HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Aktualizacja informacji o turze
function updateTurn() {
    if (gameFinished) return;

    turnInfo.textContent =
        `TERAZ TURA: ${players[currentPlayer].name}`;

    renderPlayers();
    renderPawns();

    rollButton.disabled = waitingForChoice;
}

// System okienek
function showModal(title, description, choices = []) {
    waitingForChoice = true;

    modalContent.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = description;

    modalContent.appendChild(heading);
    modalContent.appendChild(paragraph);

    choices.forEach(choice => {
        const button = document.createElement("button");

        button.className = "choice";

        const strong = document.createElement("strong");
        strong.textContent = choice.label;

        button.appendChild(strong);

        if (choice.detail) {
            const small = document.createElement("small");
            small.textContent = choice.detail;
            button.appendChild(small);
        }

        button.addEventListener("click", () => {
            choice.action();
        });

        modalContent.appendChild(button);
    });

    modal.classList.remove("hidden");
}

function hideModal() {
    modal.classList.add("hidden");
}

function finishTurn() {
    hideModal();
    waitingForChoice = false;

    if (players[currentPlayer].position >= 300) {
        finishGame();
        return;
    }

    currentPlayer = (currentPlayer + 1) % players.length;

    updateTurn();
}

closeModal.addEventListener("click", () => {
    // Zamkniecie okienka oznacza zakonczenie aktualnego wydarzenia.
    if (waitingForChoice) finishTurn();
});

// Rzut kostką
rollButton.addEventListener("click", () => {
    if (waitingForChoice || gameFinished) return;

    const player = players[currentPlayer];

    const roll = Math.floor(Math.random() * 6) + 1;

    dice.textContent = roll + " 🎲";

    const oldPosition = player.position;
    player.position = Math.min(300, oldPosition + roll);

    renderPawns();

    showModal(
        "RZUT KOSTKA!",
        `${player.name} wyrzuca ${roll} i przechodzi z pola ${oldPosition} na pole ${player.position}.`,
        [
            {
                label: "KONTYNUUJ",
                detail: `Przejdz na pole ${player.position}`,
                action: () => landOnField(player)
            }
        ]
    );
});

// Wydarzenia na polach
function landOnField(player) {
    hideModal();

    const position = player.position;
    const field = specialFields[position];

    if (position === 300) {
        finishGame();
        return;
    }

    if (field && !player.visited[position]) {
        player.visited[position] = true;

        if (field === "education") {
            educationChoice(player);
            return;
        }

        if (field === "job") {
            jobChoice(player);
            return;
        }

        if (field === "house") {
            houseChoice(player);
            return;
        }

        if (field === "gift") {
            giftEvent(player);
            return;
        }
    }

    const type = getFieldType(position);

    if (type === "tax") {
        taxEvent(player);
    } else if (type === "income") {
        incomeEvent(player);
    } else {
        normalEvent(player);
    }
}

// Studia czy praca
function educationChoice(player) {
    showModal(
        "CO DALEJ?",
        "Wybierz swoja droge po zakonczeniu szkoly.",
        [
            {
                label: "🎓 HIGHER EDUCATION",
                detail: "Studia wyzsze. Koszt: 2000$. Dostep do lepiej platnych prac.",
                action: () => {
                    if (player.money < 2000) {
                        showModal(
                            "BRAK PIENIEDZY",
                            "Nie masz wystarczajaco pieniedzy na studia.",
                            [
                                {
                                    label: "ROZPOCZNIJ PRACE",
                                    action: () => {
                                        player.education = false;
                                        finishTurn();
                                    }
                                }
                            ]
                        );
                        return;
                    }

                    player.money -= 2000;
                    player.education = true;
                    player.happiness = Math.min(100, player.happiness + 5);

                    renderPlayers();

                    showModal(
                        "STUDIA ROZPOCZETE!",
                        "Zainwestowales w edukacje. W przyszlosci otrzymasz dostep do lepszych ofert pracy.",
                        [
                            {
                                label: "DALEJ",
                                action: finishTurn
                            }
                        ]
                    );
                }
            },
            {
                label: "💼 START WORKING",
                detail: "Rozpocznij prace bez studiow i zacznij zarabiac wczesniej.",
                action: () => {
                    player.education = false;

                    showModal(
                        "ROZPOCZYNASZ PRACE!",
                        "Nie wybrales studiow. Czas na dalsza droge.",
                        [
                            {
                                label: "DALEJ",
                                action: finishTurn
                            }
                        ]
                    );
                }
            }
        ]
    );
}

// Wybór trzech ofert pracy
function jobChoice(player) {
    let available = jobs.filter(job =>
        !job.education || player.education
    );

    available = [...available]
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

    const choices = available.map(job => ({
        label: job.name,
        detail: `Pensja: ${job.salary.toLocaleString("pl-PL")}$ | Podatek 40% | Na reke: ${(job.salary * 0.6).toLocaleString("pl-PL")}$`,
        action: () => {
            player.job = job.name;
            player.salary = job.salary;

            showModal(
                "NOWA PRACA!",
                `Zostales: ${job.name}. Twoja pensja wynosi ${job.salary.toLocaleString("pl-PL")}$ przed podatkiem.`,
                [
                    {
                        label: "DALEJ",
                        action: finishTurn
                    }
                ]
            );
        }
    }));

    showModal(
        "WYBIERZ SWOJA PRACE",
        "Przed Toba trzy oferty pracy. Wybierz jedna.",
        choices
    );
}

// Domy
function houseChoice(player) {
    const choices = houses.map(house => ({
        label: `🏠 ${house.name}`,
        detail: `Cena: ${house.price.toLocaleString("pl-PL")}$ | Happiness +${house.happiness}`,
        action: () => {
            if (player.money < house.price) {
                showModal(
                    "ZA MALO PIENIEDZY",
                    `Potrzebujesz ${house.price.toLocaleString("pl-PL")}$, aby kupic ten dom.`,
                    [
                        {
                            label: "DALEJ",
                            action: finishTurn
                        }
                    ]
                );
                return;
            }

            player.money -= house.price;

            if (player.house) {
                player.money += Math.floor(player.house.price * 0.5);
            }

            player.house = house;
            player.happiness = Math.min(100, player.happiness + house.happiness);

            renderPlayers();

            showModal(
                "KUPILES DOM!",
                `Twoj nowy dom to ${house.name}. Happiness +${house.happiness}.`,
                [
                    {
                        label: "DALEJ",
                        action: finishTurn
                    }
                ]
            );
        }
    }));

    choices.push({
        label: "NIE KUPUJE",
        detail: "Zachowaj swoje pieniadze.",
        action: finishTurn
    });

    showModal(
        "CZAS NA DOM!",
        "Wybierz nieruchomosc lub zrezygnuj z zakupu.",
        choices
    );
}

// Prezenty
function giftEvent(player) {
    const money = Math.floor(Math.random() * 3000) + 1000;

    player.money += money;
    player.happiness = Math.min(100, player.happiness + 10);

    renderPlayers();

    showModal(
        "🎁 OTRZYMALES PREZENT!",
        `Dostajesz ${money.toLocaleString("pl-PL")}$ oraz 10 punktow Happiness!`,
        [
            {
                label: "SUPER!",
                action: finishTurn
            }
        ]
    );
}

// Zielone pole: zarabianie
function incomeEvent(player) {
    const gross = player.salary || 500;
    const tax = Math.floor(gross * 0.40);
    const net = gross - tax;

    player.money += net;
    player.totalEarnings += gross;
    player.totalTaxes += tax;

    renderPlayers();

    showModal(
        "🟢 ZARABIANIE!",
        `Wynagrodzenie brutto: ${gross.toLocaleString("pl-PL")}$\nPodatek 40%: ${tax.toLocaleString("pl-PL")}$\nNa reke: ${net.toLocaleString("pl-PL")}$`,
        [
            {
                label: "DALEJ",
                action: finishTurn
            }
        ]
    );
}

// Czerwone pole: dodatkowy podatek
function taxEvent(player) {
    const tax = Math.min(player.money, 500);

    player.money -= tax;
    player.totalTaxes += tax;

    player.happiness = Math.max(0, player.happiness - 2);

    renderPlayers();

    showModal(
        "🔴 PODATEK!",
        `Musisz zaplacic dodatkowy podatek: ${tax.toLocaleString("pl-PL")}$. Happiness -2.`,
        [
            {
                label: "ZAPLAC PODATEK",
                action: finishTurn
            }
        ]
    );
}

// Zwykle biale pole
function normalEvent(player) {
    const events = [
        {
            title: "SPOKOJNY DZIEN",
            description: "Nic szczegolnego sie nie wydarzylo."
        },
        {
            title: "DOBRA WIADOMOSC!",
            description: "Dostajesz 500$ premii.",
            action: () => {
                player.money += 500;
            }
        },
        {
            title: "MILE SPOTKANIE",
            description: "Twoj Happiness wzrasta o 5.",
            action: () => {
                player.happiness = Math.min(100, player.happiness + 5);
            }
        },
        {
            title: "NIEPLANOWANY WYDATEK",
            description: "Tracisz 300$.",
            action: () => {
                player.money = Math.max(0, player.money - 300);
            }
        }
    ];

    const event = events[Math.floor(Math.random() * events.length)];

    if (event.action) event.action();

    renderPlayers();

    showModal(
        event.title,
        event.description,
        [
            {
                label: "DALEJ",
                action: finishTurn
            }
        ]
    );
}

// Zakończenie gry
function finishGame() {
    gameFinished = true;
    rollButton.disabled = true;

    const ranking = [...players].sort((a, b) => {
        const totalA = a.money + (a.house ? a.house.price : 0);
        const totalB = b.money + (b.house ? b.house.price : 0);

        return totalB - totalA;
    });

    let result = "";

    ranking.forEach((player, index) => {
        const wealth = player.money + (player.house ? player.house.price : 0);

        result += `
            <div class="player-card">
                <h3>${index + 1}. ${escapeHTML(player.name)}</h3>
                <p>Majątek: ${wealth.toLocaleString("pl-PL")}$</p>
                <p>Happiness: ${player.happiness}/100</p>
            </div>
        `;
    });

    showModal(
        "🏆 KONIEC GRY!",
        "Oto koncowy ranking graczy!",
        [
            {
                label: "ZAKONCZ GRE",
                action: () => {
                    modalContent.innerHTML = `
                        <h2>🏆 KONIEC GRY!</h2>
                        ${result}
                        <button class="main-button" id="restartButton">
                            NOWA GRA
                        </button>
                    `;

                    document.getElementById("restartButton")
                        .addEventListener("click", () => {
                            location.reload();
                        });
                }
            }
        ]
    );

    modalContent.querySelector("p").remove();
    modalContent.insertAdjacentHTML("beforeend", result);
    renderPlayers();
}
