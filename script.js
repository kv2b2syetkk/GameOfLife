
const characters = [
  {id:"lucy",name:"Lucy Wilska",icon:"🌻",salary:250,boost:"Raz na 5 tur moze przerzucic kostke."},
  {id:"kusy",name:"Kusy",icon:"🎨",salary:200,boost:"Dostaje 50$ bonusu z pozytywnej karty."},
  {id:"wojt",name:"Wojt Pawel Kozol",icon:"🏛️",salary:500,boost:"Dostaje 50$ bonusu na polu POLITYKA."},
  {id:"czerepach",name:"Arkadiusz Czerepach",icon:"📋",salary:450,boost:"Co 4 tury dodaje 1 do rzutu kostka."},
  {id:"pietrek",name:"Pietrek",icon:"🎸",salary:150,boost:"Raz na 5 tur moze dodac 1 do rzutu."},
  {id:"hadziuk",name:"Hadziuk",icon:"🍺",salary:120,boost:"Dostaje 30$ bonusu z pozytywnej karty."},
  {id:"solejuk",name:"Solejuk",icon:"🥟",salary:180,boost:"Dostaje 30$ dodatkowej pensji."},
  {id:"kazimiera",name:"Kazimiera Solejukowa",icon:"🧺",salary:220,boost:"Placąc za karte, traci o 20$ mniej."},
  {id:"wieclawska",name:"Wieclawska",icon:"🏪",salary:350,boost:"Na karcie sklepowej dostaje 50$."},
  {id:"wieclawski",name:"Wieclawski",icon:"🧾",salary:300,boost:"Raz na 5 tur moze uniknac oplaty z karty."},
  {id:"michalowa",name:"Michalowa",icon:"🧹",salary:280,boost:"Raz na 5 tur moze uniknac cofniecia pionka."},
  {id:"ksiadz",name:"Ksiadz",icon:"⛪",salary:320,boost:"Dostaje 50$ na polu KOSCIOL."},
  {id:"klaudia",name:"Klaudia Kozol",icon:"🎓",salary:240,boost:"Dostaje 25$ bonusu z pozytywnej karty."},
  {id:"jola",name:"Jola",icon:"💃",salary:200,boost:"Raz na 5 tur moze dodac 1 do rzutu."},
  {id:"senator",name:"Senator",icon:"🎩",salary:600,boost:"Dostaje 100$ na polu POLITYKA."},
  {id:"francesca",name:"Francesca",icon:"🌹",salary:270,boost:"Dostaje 50$ na polu MIESZKANCY."}
];

// Wszystkie 30 pol planszy.
const tiles = [
  {id:0,name:"START",type:"start",next:[1]},
  {id:1,name:"PRACA",type:"income",next:[2]},
  {id:2,name:"DODATKOWA PRACA",type:"income",next:[3]},
  {id:3,name:"PREMIA",type:"income",next:[4]},
  {id:4,name:"WYBOR DROGI",type:"special",next:[5,6],fork:true},
  {id:5,name:"LOTERIA",type:"chance",next:[7]},
  {id:6,name:"SPRZEDAZ",type:"income",next:[7]},
  {id:7,name:"SKLEP",type:"income",next:[8]},
  {id:8,name:"INTERES",type:"income",next:[9]},
  {id:9,name:"NAGRODA",type:"chance",next:[10]},
  {id:10,name:"PODATEK",type:"expense",next:[11]},
  {id:11,name:"MANDAT",type:"expense",next:[12]},
  {id:12,name:"RACHUNKI",type:"expense",next:[13,14],fork:true},
  {id:13,name:"NAPRAWA",type:"expense",next:[15]},
  {id:14,name:"KRADZIEZ",type:"expense",next:[15]},
  {id:15,name:"AWARIA",type:"expense",next:[16]},
  {id:16,name:"DOM",type:"life",next:[17]},
  {id:17,name:"SLUB",type:"life",next:[18]},
  {id:18,name:"RODZINA",type:"life",next:[19,20],fork:true},
  {id:19,name:"EDUKACJA",type:"life",next:[21]},
  {id:20,name:"PRZEPROWADZKA",type:"life",next:[21]},
  {id:21,name:"SPOTKANIE",type:"life",next:[22]},
  {id:22,name:"LOSOWE",type:"chance",next:[23]},
  {id:23,name:"WOJT",type:"special",next:[24]},
  {id:24,name:"POLITYKA",type:"special",next:[25]},
  {id:25,name:"KOSCIOL",type:"special",next:[26]},
  {id:26,name:"KARCZMA",type:"chance",next:[27]},
  {id:27,name:"POSTERUNEK",type:"special",next:[28]},
  {id:28,name:"PECH / SZANSA",type:"chance",next:[29]},
  {id:29,name:"META",type:"start",next:[]}
];

// Polozenie pol na planszy.
const positions = {
  0:[0,4],1:[1,4],2:[2,4],3:[3,4],4:[4,4],
  5:[5,3],6:[5,5],7:[6,4],8:[7,4],9:[7,3],
  10:[6,3],11:[5,2],12:[4,2],13:[3,1],14:[3,3],
  15:[2,2],16:[1,2],17:[0,2],18:[0,1],19:[1,1],
  20:[1,0],21:[2,1],22:[2,0],23:[3,0],24:[4,0],
  25:[5,0],26:[6,0],27:[7,0],28:[7,1],29:[6,1]
};

// Talia kart. Kazda karta ma tytul, opis i efekt.
const decks = {
  daily: [
    ["Przysiadles na laweczce","Mieszkancy zaczeli sie z Ciebie smiac. Robi Ci sie glupio.","-100$ i cofnij sie o 3 pola",p=>{charge(p,100);moveBack(p,3)}],
    ["Zgubiles portfel","Wracasz kawalek drogi, zeby go znalezc.","-50$ i cofnij sie o 1 pole",p=>{charge(p,50);moveBack(p,1)}],
    ["Pomogles sasiadowi","Sasiad odwdziecza Ci sie za pomoc.","+100$",p=>give(p,100)],
    ["Plotki w Wilkowyjach","Zagapiles sie na rozmowe i tracisz czas.","Strac ture",p=>{p.skipTurn=true}],
    ["Znalazles 20$","Szczescie Ci dopisalo.","+20$",p=>give(p,20)],
    ["Wpadka przed mieszkancami","Wszyscy slyszeli Twoja pomylke.","-30$",p=>charge(p,30)],
    ["Dostales zaproszenie","Ktos zaprosil Cie na wspolne spotkanie.","+60$",p=>give(p,60)],
    ["Zepsuty rower","Musisz zaplacic za naprawe.","-40$ i cofnij sie o 2 pola",p=>{charge(p,40);moveBack(p,2)}]
  ],

  church: [
    ["Pomoc przy parafii","Pomagasz w przygotowaniach.","+80$",p=>give(p,80)],
    ["Zbiorka parafialna","Wplacasz datek.","-50$",p=>charge(p,50)],
    ["Odpust","Dostajesz drobna nagrode.","+100$",p=>give(p,100)],
    ["Przygotowania do uroczystosci","Pomagasz parafianom.","Cofnij sie o 1 pole",p=>moveBack(p,1)]
  ],

  politics: [
    ["Zebranie gminne","Zebranie sie przedluzylo.","Strac ture",p=>{p.skipTurn=true}],
    ["Udana kampania","Mieszkancy docenili Twoja pomoc.","+150$",p=>give(p,150)],
    ["Plakat wyborczy","Musisz pokryc koszt materialow.","-70$",p=>charge(p,70)],
    ["Nowy pomysl dla gminy","Twoj pomysl zostal przyjety.","+100$",p=>give(p,100)]
  ],

  work: [
    ["Dodatkowe zlecenie","Ktos potrzebuje Twojej pomocy.","+120$",p=>give(p,120)],
    ["Dzien wolny","Nie ma dzis dodatkowej pracy.","Bez zmian",p=>{}],
    ["Premia za starania","Dostajesz premie.","+80$",p=>give(p,80)],
    ["Spóznienie do pracy","Szef nie jest zadowolony.","-50$",p=>charge(p,50)]
  ],

  residents: [
    ["Sasiad zaprasza na herbate","Mila rozmowa poprawia Ci humor.","+40$",p=>give(p,40)],
    ["Pomagasz w przeprowadzce","Dostajesz podziekowanie.","+90$",p=>give(p,90)],
    ["Nieporozumienie","Robi sie niezrecznie.","-50$ i cofnij sie o 1 pole",p=>{charge(p,50);moveBack(p,1)}],
    ["Sasiad potrzebuje pomocy","Pomagasz mu w codziennych sprawach.","+70$",p=>give(p,70)]
  ],

  tavern: [
    ["Wieczor w karczmie","Rachunek okazal sie wyzszy niz myslales.","-80$",p=>charge(p,80)],
    ["Dobra rozmowa","Poznajesz kogos, kto daje Ci drobna nagrode.","+70$",p=>give(p,70)],
    ["Zabawa sie przedluzyla","Wracasz pozniej, niz planowales.","Strac ture",p=>{p.skipTurn=true}],
    ["Zostawiles napiwek","Obsluga zapamieta Twoja hojność.","-30$",p=>charge(p,30)]
  ],

  random: [
    ["Szczescie!","Trafia Ci sie niespodziewana premia.","+150$",p=>give(p,150)],
    ["Pechowy dzien","Musisz pokryc niespodziewany wydatek.","-100$",p=>charge(p,100)],
    ["Dobra wiadomosc","Przesuwasz sie do przodu.","Idz 2 pola do przodu",p=>moveForward(p,2)],
    ["Zly skrot","Wybierasz niewlasciwa droge.","Cofnij sie o 2 pola",p=>moveBack(p,2)],
    ["Wygrana w konkursie","Mieszkancy przyznali Ci nagrode.","+200$",p=>give(p,200)],
    ["Niefortunny dzien","Wszystko idzie nie tak.","-60$",p=>charge(p,60)]
  ]
};

let players = [];
let current = 0;
let selected = [];
let waiting = false;
let gameOver = false;

const $ = id => document.getElementById(id);
const pawnColors = ["#f5c45d","#6dc9e9","#e78cc2","#9edc83"];

function renderCharacterChoices() {
  const count = Number($("playerCount").value);

  if (selected.length > count) {
    selected = selected.slice(0,count);
  }

  $("characterGrid").innerHTML = characters.map(c => `
    <button class="character ${selected.includes(c.id) ? "selected" : ""}" data-id="${c.id}">
      <span class="avatar">${c.icon}</span>
      <strong>${c.name}</strong>
      <small>${c.boost}</small>
      <span class="salary">Pensja: ${c.salary}$</span>
    </button>
  `).join("");

  document.querySelectorAll(".character").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;

      if (selected.includes(id)) {
        selected = selected.filter(x => x !== id);
      } else if (selected.length < count) {
        selected.push(id);
      }

      renderCharacterChoices();
    });
  });

  $("chosenSummary").textContent = `Wybrano: ${selected.length}/${count}`;
  $("startGame").disabled = selected.length !== count;
}

$("playerCount").addEventListener("change",renderCharacterChoices);
renderCharacterChoices();

$("startGame").addEventListener("click",() => {
  players = selected.map((id,i) => ({
    id:"p"+i,
    character:characters.find(c => c.id === id),
    money:200,
    pos:0,
    skipTurn:false,
    turns:0,
    done:false,
    used:{}
  }));

  current = 0;
  gameOver = false;

  $("characterScreen").classList.add("hidden");
  $("gameScreen").classList.remove("hidden");

  buildBoard();
  renderAll();
  log("Gra rozpoczeta! Kazdy gracz otrzymuje 200$.");
});

function buildBoard() {
  const board = $("board");
  board.innerHTML = "";

  tiles.forEach(tile => {
    const el = document.createElement("div");
    el.className = `tile ${tile.type} ${tile.fork ? "fork" : ""}`;
    el.id = "tile-"+tile.id;

    const pos = positions[tile.id];
    el.style.gridColumn = pos[0]+1;
    el.style.gridRow = pos[1]+1;

    el.innerHTML = `
      <span class="number">${tile.id === 0 ? "START" : tile.id === 29 ? "META" : String(tile.id).padStart(2,"0")}</span>
      <span class="tile-name">${tile.name}</span>
      <div class="pawns" id="pawns-${tile.id}"></div>
    `;

    board.appendChild(el);
  });
}

function renderAll() {
  renderPlayers();
  renderPawns();

  $("turnName").textContent = players[current].character.name;
  $("rollDice").disabled = waiting || gameOver || players[current].done;
  $("endTurn").disabled = waiting || !players[current].done;

  $("statusText").textContent = players[current].done
    ? "Mozesz zakonczyc ture."
    : "Rzuc kostka, aby ruszyc.";
}

function renderPlayers() {
  $("playerList").innerHTML = players.map((p,i) => `
    <div class="player-row ${i === current ? "active" : ""}">
      <span class="cash">${p.money}$</span>
      <strong>${p.character.icon} ${p.character.name}</strong>
      <small>Pole ${p.pos} • pensja ${p.character.salary}$</small>
    </div>
  `).join("");
}

function renderPawns() {
  document.querySelectorAll(".pawns").forEach(el => el.innerHTML = "");

  tiles.forEach(tile => {
    $("tile-"+tile.id)?.classList.remove("current");
  });

  players.forEach((p,i) => {
    const spot = $("pawns-"+p.pos);

    if (spot) {
      const pawn = document.createElement("span");
      pawn.className = "pawn";
      pawn.style.background = pawnColors[i];
      pawn.textContent = i+1;
      spot.appendChild(pawn);
    }

    if (i === current) {
      $("tile-"+p.pos)?.classList.add("current");
    }
  });
}

$("rollDice").addEventListener("click",async () => {
  if (waiting || players[current].done || gameOver) return;

  const p = players[current];
  let roll = 1 + Math.floor(Math.random()*6);

  if (p.character.id === "czerepach" && (p.turns+1)%4 === 0) {
    roll = Math.min(6,roll+1);
    log("Bonus Czerepacha: +1 do kostki.");
  }

  if (["pietrek","jola"].includes(p.character.id) && (p.turns+1)%5 === 0) {
    roll = Math.min(6,roll+1);
    log(`Bonus postaci ${p.character.name}: +1 do kostki.`);
  }

  if (p.character.id === "lucy" && (p.turns+1)%5 === 0) {
    const reroll = 1+Math.floor(Math.random()*6);
    log(`Lucy przerzuca kostke: ${reroll}.`);
    roll = reroll;
  }

  $("diceFace").textContent = ["⚀","⚁","⚂","⚃","⚄","⚅"][roll-1];
  log(`${p.character.name} wyrzuca ${roll}.`);

  await moveSteps(p,roll);
});

async function moveSteps(p,steps) {
  waiting = true;
  renderAll();

  for (let i=0;i<steps;i++) {
    const tile = tiles.find(t => t.id === p.pos);

    if (!tile || tile.next.length === 0) {
      p.done = true;
      break;
    }

    let next = tile.next[0];

    if (tile.next.length > 1) {
      waiting = false;
      renderAll();
      next = await chooseRoute(tile.next);
      waiting = true;
    }

    p.pos = next;
    renderPawns();
    await pause(250);

    if (p.pos === 29) {
      p.done = true;
      gameOver = true;
      log(`${p.character.name} dotarl do mety!`);
      showEvent("META","Koniec gry!","Dotarles do mety. Gra zostaje zakonczona.", "KONIEC");
      return;
    }
  }

  waiting = false;
  landOnTile(p);
  renderAll();
}

function chooseRoute(options) {
  return new Promise(resolve => {
    showModal(`
      <h2>ROZWIDLENIE DROGI</h2>
      <p>Wybierz, ktora trase chcesz obrac.</p>
      <div class="modal-actions">
        ${options.map((id,i) => `
          <button class="choice" data-route="${id}">
            Trasa ${i+1}
          </button>
        `).join("")}
      </div>
    `);

    document.querySelectorAll("[data-route]").forEach(button => {
      button.onclick = () => {
        const route = Number(button.dataset.route);
        hideModal();
        resolve(route);
      };
    });
  });
}

function landOnTile(p) {
  const tile = tiles.find(t => t.id === p.pos);
  if (!tile) return;

  log(`${p.character.name} staje na polu ${tile.name}.`);

  // PODATEK: 30% aktualnej gotowki.
  if (tile.name === "PODATEK") {
    const amount = Math.floor(p.money*0.30);
    charge(p,amount);
    showEvent("PODATEK","Podatek w Wilkowyjach","Urzad gminy pobiera 30% Twojej aktualnej gotowki.",`-${amount}$`);
    return;
  }

  // Pensja tylko po wejsciu na pole PRACA.
  if (tile.name === "PRACA") {
    const salary = p.character.salary + (p.character.id === "solejuk" ? 30 : 0);
    give(p,salary);
    showEvent("WYPLATA","Dzien wyplaty","Otrzymujesz pensje za prace.",`+${salary}$`);
    return;
  }

  if (tile.name === "KOSCIOL" && p.character.id === "ksiadz") {
    give(p,50);
  }

  if (tile.name === "POLITYKA") {
    if (p.character.id === "senator") give(p,100);
    if (p.character.id === "wojt") give(p,50);
  }

  if (tile.name === "MIESZKANCY" && p.character.id === "francesca") {
    give(p,50);
  }

  const deckMap = {
    "DODATKOWA PRACA":"work",
    "PREMIA":"work",
    "LOTERIA":"random",
    "SPRZEDAZ":"work",
    "SKLEP":"daily",
    "INTERES":"work",
    "NAGRODA":"random",
    "MANDAT":"daily",
    "RACHUNKI":"daily",
    "NAPRAWA":"daily",
    "KRADZIEZ":"daily",
    "AWARIA":"daily",
    "DOM":"residents",
    "SLUB":"residents",
    "RODZINA":"residents",
    "EDUKACJA":"work",
    "PRZEPROWADZKA":"residents",
    "SPOTKANIE":"residents",
    "LOSOWE":"random",
    "WOJT":"politics",
    "POLITYKA":"politics",
    "KOSCIOL":"church",
    "KARCZMA":"tavern",
    "POSTERUNEK":"daily",
    "PECH / SZANSA":"random"
  };

  const deckName = deckMap[tile.name];

  if (deckName) {
    drawCard(p,deckName);
  } else {
    showEvent("WILKOWYJE",tile.name,"Na tym polu nie ma dodatkowego wydarzenia.","Bez zmian");
  }
}

function drawCard(p,deckName) {
  const deck = decks[deckName];
  const card = deck[Math.floor(Math.random()*deck.length)];

  let title = card[0];
  let description = card[1];
  let effectText = card[2];

  // Bonusy do pozytywnych kart.
  if (effectText.startsWith("+")) {
    if (p.character.id === "kusy") {
      give(p,50);
      effectText += " + bonus Kusyego: 50$";
    } else if (p.character.id === "hadziuk") {
      give(p,30);
      effectText += " + bonus Hadziuka: 30$";
    } else if (p.character.id === "klaudia") {
      give(p,25);
      effectText += " + bonus Klaudii: 25$";
    }
  }

  // Bonus Wieclawskiej na karcie sklepowej.
  if (p.character.id === "wieclawska" && deckName === "daily" && title === "Znalazles 20$") {
    give(p,50);
    effectText += " + bonus Wieclawskiej: 50$";
  }

  // Kazimiera placi mniej za negatywne karty.
  if (p.character.id === "kazimiera" && effectText.startsWith("-")) {
    // Oplata zostaje zmniejszona o 20$.
    const match = effectText.match(/-(\d+)\$/);
    if (match) {
      const original = Number(match[1]);
      const reduced = Math.max(0,original-20);
      const refund = original-reduced;
      give(p,refund);
      effectText = effectText.replace(`-${original}$`,`-${reduced}$`);
    }
  }

  // Wieclawski moze uniknac oplaty co 5 tur.
  if (p.character.id === "wieclawski" && (p.turns+1)%5 === 0 && effectText.startsWith("-")) {
    const match = effectText.match(/-(\d+)\$/);
    if (match) {
      give(p,Number(match[1]));
      effectText = "Unikasz oplaty dzieki bonusowi Wieclawskiego!";
    }
  }

  // Michalowa moze uniknac cofniecia pionka co 5 tur.
  if (p.character.id === "michalowa" && (p.turns+1)%5 === 0 && effectText.toLowerCase().includes("cofnij")) {
    effectText = "Unikasz cofniecia pionka dzieki bonusowi Michalowej!";
  } else {
    card[3](p);
  }

  showEvent(deckName.toUpperCase(),title,description,effectText);
  log(`Karta ${deckName}: ${title}.`);
}

function showEvent(tag,title,body,effect) {
  waiting = true;
  renderAll();

  showModal(`
    <div class="event-card">
      <div class="tag">${tag}</div>
      <h2>${title}</h2>
      <p>${body}</p>
      <div class="effect">${effect}</div>
    </div>
    <div class="modal-actions">
      <button class="primary" id="acceptEvent">DALEJ</button>
    </div>
  `);

  $("acceptEvent").onclick = () => {
    hideModal();
    waiting = false;

    if (!gameOver) {
      players[current].done = true;
    }

    renderAll();
  };
}

function showModal(html) {
  $("modalContent").innerHTML = html;
  $("modalLayer").classList.remove("hidden");
}

function hideModal() {
  $("modalLayer").classList.add("hidden");
}

$("closeModal").addEventListener("click",() => {
  const accept = $("modalContent").querySelector("#acceptEvent");
  if (accept) accept.click();
  else hideModal();
});

function give(p,amount) {
  p.money += amount;
  log(`${p.character.name}: +${amount}$.`);
}

function charge(p,amount) {
  const paid = Math.min(p.money,amount);
  p.money -= paid;
  log(`${p.character.name}: -${paid}$.`);
}

function moveBack(p,amount) {
  p.pos = Math.max(0,p.pos-amount);
  log(`${p.character.name} cofa sie o ${amount} pola.`);
  renderPawns();
}

function moveForward(p,amount) {
  p.pos = Math.min(29,p.pos+amount);
  log(`${p.character.name} idzie o ${amount} pola do przodu.`);
  renderPawns();
}

$("endTurn").addEventListener("click",() => {
  const p = players[current];
  p.turns++;
  p.done = false;

  if (gameOver) return;

  current = (current+1)%players.length;

  let attempts = 0;

  while (players[current].skipTurn && attempts < players.length) {
    players[current].skipTurn = false;
    log(`${players[current].character.name} traci ture.`);
    current = (current+1)%players.length;
    attempts++;
  }

  renderAll();
});

function log(message) {
  const el = document.createElement("p");
  el.textContent = message;
  $("log").prepend(el);
}

function pause(ms) {
  return new Promise(resolve => setTimeout(resolve,ms));
}
