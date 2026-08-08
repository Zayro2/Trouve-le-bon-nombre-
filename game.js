const MIN_NUMBER = 10;
const MAX_NUMBER = 999;
const MAX_ATTEMPTS = 5;

let secretNumber = 0;
let attempts = 0;
let finished = false;

let todayKey = "";

/* ==============================
DATE DU JOUR
============================== */

function getDateKey() {

const now = new Date();

return (
    now.getFullYear() +
    "-" +
    String(
        now.getMonth() + 1
    ).padStart(2, "0") +
    "-" +
    String(
        now.getDate()
    ).padStart(2, "0")
);

}

/* ==============================
HASH
============================== */

function hashString(text) {

let hash = 0;

for (
    let i = 0;
    i < text.length;
    i++
) {

    hash =
        (
            (hash << 5) -
            hash +
            text.charCodeAt(i)
        ) | 0;

}

return Math.abs(hash);

}

/* ==============================
NOMBRE DU JOUR
============================== */

function getDailyNumber() {

const hash =
    hashString(
        "NOMBRE-DU-JOUR-" +
        todayKey
    );

return (
    MIN_NUMBER +
    (
        hash %
        (
            MAX_NUMBER -
            MIN_NUMBER +
            1
        )
    )
);

}

/* ==============================
INITIALISATION
============================== */

function initGame() {

todayKey =
    getDateKey();

secretNumber =
    getDailyNumber();

console.log(
    "Nombre du jour :",
    secretNumber
);

updateDate();

loadGame();

updateUI();

const input =
    document.getElementById(
        "numberInput"
    );

input.addEventListener(
    "keydown",
    function(event) {

        if (
            event.key === "Enter"
        ) {

            submitGuess();

        }

    }
);

}

/* ==============================
DATE
============================== */

function updateDate() {

const element =
    document.getElementById(
        "date"
    );

const now =
    new Date();

element.textContent =
    now.toLocaleDateString(
        "fr-FR",
        {
            weekday: "long",
            day: "numeric",
            month: "long"
        }
    );

}

/* ==============================
DEVINER
============================== */

function submitGuess() {

if (finished) {
    return;
}

const input =
    document.getElementById(
        "numberInput"
    );

const guess =
    Number(input.value);


if (
    !Number.isInteger(guess) ||
    guess < MIN_NUMBER ||
    guess > MAX_NUMBER
) {

    showMessage(
        "Choisis un nombre entre 10 et 999."
    );

    return;

}


attempts++;

addHistory(guess);

input.value = "";


if (
    guess === secretNumber
) {

    finishGame(true);

    return;

}


if (
    guess < secretNumber
) {

    showHint("🔼 PLUS");

} else {

    showHint("🔽 MOINS");

}


if (
    attempts >= MAX_ATTEMPTS
) {

    finishGame(false);

    return;

}


updateUI();

}

/* ==============================
INDICATION
============================== */

function showHint(text) {

const hint =
    document.getElementById(
        "hint"
    );

hint.textContent =
    text;

}

/* ==============================
HISTORIQUE
============================== */

function addHistory(guess) {

const history =
    document.getElementById(
        "history"
    );

const item =
    document.createElement(
        "div"
    );

item.className =
    "historyItem";


const number =
    document.createElement(
        "span"
    );

number.className =
    "historyNumber";

number.textContent =
    guess;


const result =
    document.createElement(
        "span"
    );

result.className =
    "historyResult";


if (
    guess < secretNumber
) {

    result.textContent =
        "🔼 PLUS";

    result.classList.add(
        "plus"
    );

} else if (
    guess > secretNumber
) {

    result.textContent =
        "🔽 MOINS";

    result.classList.add(
        "minus"
    );

} else {

    result.textContent =
        "🎯 TROUVÉ";

}


item.appendChild(
    number
);

item.appendChild(
    result
);

history.appendChild(
    item
);

}

/* ==============================
UI
============================== */

function updateUI() {

const attemptText =
    document.getElementById(
        "attemptText"
    );

if (finished) {

    attemptText.textContent =
        "Partie terminée";

    return;

}

attemptText.textContent =
    `Essai ${attempts + 1} / ${MAX_ATTEMPTS}`;

}

/* ==============================
SAUVEGARDE
============================== */

function getGameKey() {

return (
    "nombreDuJour-" +
    todayKey
);

}

function loadGame() {

const saved =
    localStorage.getItem(
        getGameKey()
    );

if (!saved) {
    return;
}


try {

    const state =
        JSON.parse(saved);


    attempts =
        state.attempts || 0;

    finished =
        state.finished || false;


    if (
        Array.isArray(
            state.guesses
        )
    ) {

        state.guesses.forEach(
            function(guess) {

                addHistory(
                    guess
                );

            }
        );

    }


    if (
        state.lastHint
    ) {

        showHint(
            state.lastHint
        );

    }

} catch {

    localStorage.removeItem(
        getGameKey()
    );

}

}

function saveGame(
won,
guesses
) {

localStorage.setItem(
    getGameKey(),
    JSON.stringify({

        attempts:
            attempts,

        finished:
            true,

        won:
            won,

        guesses:
            guesses,

        lastHint:
            won
                ? "🎯 TROUVÉ"
                : ""

    })
);

}

/* ==============================
STATS
============================== */

function getStats() {

const saved =
    localStorage.getItem(
        "nombreDuJourStats"
    );


if (saved) {

    try {

        return JSON.parse(
            saved
        );

    } catch {}

}


return {

    played: 0,

    wins: 0,

    streak: 0,

    maxStreak: 0,

    distribution: {

        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0

    }

};

}

function saveStats(stats) {

localStorage.setItem(
    "nombreDuJourStats",
    JSON.stringify(stats)
);

}

/* ==============================
FIN
============================== */

function finishGame(won) {

finished = true;


const history =
    document.getElementById(
        "history"
    );


const guesses =
    Array.from(
        history.children
    ).map(
        function(item) {

            return Number(
                item
                    .querySelector(
                        ".historyNumber"
                    )
                    .textContent
            );

        }
    );


saveGame(
    won,
    guesses
);


const stats =
    getStats();


stats.played++;


if (won) {

    stats.wins++;

    stats.streak++;

    stats.maxStreak =
        Math.max(
            stats.maxStreak,
            stats.streak
        );


    stats.distribution[
        attempts
    ]++;

} else {

    stats.streak = 0;

}


saveStats(stats);

updateUI();


setTimeout(
    function() {

        showResult(
            won,
            stats
        );

    },
    400
);

}

/* ==============================
RESULTAT
============================== */

function showResult(
won,
stats
) {

document.getElementById(
    "resultEmoji"
).textContent =
    won
        ? "🎯"
        : "😵";


document.getElementById(
    "resultTitle"
).textContent =
    won
        ? "BIEN JOUÉ !"
        : "DOMMAGE !";


document.getElementById(
    "resultText"
).textContent =
    won
        ? `Trouvé en ${attempts} essai${attempts > 1 ? "s" : ""} !`
        : "Tu as utilisé tes 5 essais.";


document.getElementById(
    "secretNumber"
).textContent =
    secretNumber;


document.getElementById(
    "resultStreak"
).textContent =
    stats.streak;


document.getElementById(
    "resultScreen"
).classList.remove(
    "hidden"
);


startCountdown();

}

/* ==============================
COMPTE À REBOURS
============================== */

function startCountdown() {

const element =
    document.getElementById(
        "countdown"
    );


function update() {

    const now =
        new Date();


    const tomorrow =
        new Date(
            now
        );


    tomorrow.setHours(
        24,
        0,
        0,
        0
    );


    const difference =
        tomorrow -
        now;


    const hours =
        Math.floor(
            difference /
            3600000
        );


    const minutes =
        Math.floor(
            (
                difference %
                3600000
            ) /
            60000
        );


    const seconds =
        Math.floor(
            (
                difference %
                60000
            ) /
            1000
        );


    element.textContent =
        `Prochain nombre dans ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

}


update();

setInterval(
    update,
    1000
);

}

/* ==============================
STATISTIQUES
============================== */

function showStats() {

const stats =
    getStats();


document.getElementById(
    "played"
).textContent =
    stats.played;


document.getElementById(
    "wins"
).textContent =
    stats.wins;


document.getElementById(
    "streak"
).textContent =
    stats.streak;


document.getElementById(
    "maxStreak"
).textContent =
    stats.maxStreak;


const distribution =
    document.getElementById(
        "distribution"
    );


distribution.innerHTML =
    "";


const values =
    Object.values(
        stats.distribution
    );


const max =
    Math.max(
        1,
        ...values
    );


for (
    let i = 1;
    i <= 5;
    i++
) {

    const count =
        stats.distribution[i];


    const row =
        document.createElement(
            "div"
        );

    row.className =
        "distributionRow";


    const number =
        document.createElement(
            "span"
        );

    number.className =
        "distributionNumber";

    number.textContent =
        i;


    const bar =
        document.createElement(
            "div"
        );

    bar.className =
        "distributionBar";


    bar.style.width =
        Math.max(
            25,
            (
                count /
                max
            ) * 100
        ) + "%";


    bar.textContent =
        count;


    row.appendChild(
        number
    );

    row.appendChild(
        bar
    );


    distribution.appendChild(
        row
    );

}


document.getElementById(
    "statsScreen"
).classList.remove(
    "hidden"
);

}

/* ==============================
AIDE
============================== */

function showHelp() {

document.getElementById(
    "helpScreen"
).classList.remove(
    "hidden"
);

}

/* ==============================
FERMER
============================== */

function closeOverlay() {

document
    .querySelectorAll(
        ".overlay"
    )
    .forEach(
        function(overlay) {

            overlay.classList.add(
                "hidden"
            );

        }
    );

}

/* ==============================
MESSAGE
============================== */

function showMessage(text) {

const element =
    document.getElementById(
        "message"
    );

element.textContent =
    text;


clearTimeout(
    showMessage.timer
);


showMessage.timer =
    setTimeout(
        function() {

            element.textContent =
                "";

        },
        1800
    );

}

/* ==============================
LANCEMENT
============================== */

initGame();