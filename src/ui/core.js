{
const E = window.Engine, B = E.B;
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d', { alpha: false });

// ---------- icons ----------
const ICON = {
  city: 'M3 21h18M5 21V10l5-3v14M10 21V4l7 3.5V21M17 21v-8l3 1.5V21',
  factory: 'M3 21V11l5 3v-3l5 3V5h3V2h3v19zM3 21h18',
  fort: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  port: 'M12 7.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM12 7.5V21M5 13a7 7 0 0 0 14 0M8.5 11h7',
  airport: 'M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z',
  silo: 'M12 2.5c3 3 4 7 3 11.5H9C8 9.5 9 5.5 12 2.5zM9 14l-3 4h3.5M15 14l3 4h-3.5M10.5 18l1.5 3.5 1.5-3.5',
  sam: 'M4 21h16M7 21l2-5h6l2 5M12 16v-3M9 13l9-9M13 13L6 6',
  ws: 'M2 15h20l-3 5H5zM6 15v-3h9v3M9 12V8h4M17 15v-2',
  boat: 'M3 15h18l-3 5H6zM12 3v12M12 4l6 8h-6',
  nuke: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  build: 'M3 21h18M5 21V11h14v10M9 21v-5h6v5M3 11l9-7 9 7',
  ally: 'M5 21V4M5 4h11l-2 4 2 4H5',
  rail: 'M4 18h16M4 14h16M7 21l2-11M17 21l-2-11M9 10V4h6v6',
  ship: 'M3 15h18l-3 5H6zM6 15V9h12v6M12 9V4',
  gem: 'M6 3h12l4 6-10 12L2 9zM2 9h20M12 21L8 9l4-6 4 6z',
  crown: 'M3 18h18l-2-10-5 5-2-7-2 7-5-5zM3 21h18',
  oil: 'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z',
  ult: 'M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z',
  strike: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  bomb: 'M2 12h6l3-7h2l-1 7h6l2-3h2l-1 3 1 3h-2l-2-3h-6l1 7h-2l-3-7H2z'
};
const svg = k => `<svg class="i" viewBox="0 0 24 24"><path d="${ICON[k]}"/></svg>`;
const P2 = {}; for (const k in ICON) P2[k] = new Path2D(ICON[k]);
const BKEY = [null, 'city', 'fort', 'port', 'silo', 'factory', 'sam', 'airport', 'crown'];
const BUILDS = ['city', 'factory', 'port', 'airport', 'fort', 'sam', 'silo', 'ws'];

// ---------- text ----------
const MAPN = {
  ru: { world: 'Мир', europe: 'Европа', asia: 'Азия', africa: 'Африка', namerica: 'Сев. Америка', samerica: 'Юж. Америка', mideast: 'Ближний Восток', australia: 'Океания',
    continent: 'Материк', archipelago: 'Архипелаг', twin: 'Два берега', sea: 'Внутреннее море', pangea: 'Пангея', lakes: 'Озёрный край', crescent: 'Полумесяц', trio: 'Три острова' },
  en: { world: 'World', europe: 'Europe', asia: 'Asia', africa: 'Africa', namerica: 'N. America', samerica: 'S. America', mideast: 'Middle East', australia: 'Oceania',
    continent: 'Continent', archipelago: 'Archipelago', twin: 'Two shores', sea: 'Inner sea', pangea: 'Pangaea', lakes: 'Lakeland', crescent: 'Crescent', trio: 'Three isles' }
};
const MODS = ['instant', 'randomSpawn', 'gold', 'infGold', 'infTroops', 'noAlly', 'noNukes', 'fast'];
const STR = {
  ru: { you: 'Вы', player: 'Игрок', neutral: 'Ничьи земли', cancel: '✕', counter: 'Ответить', s: 'с',
    noBorder: 'Нет общей границы. Постройте порт для десанта', own: 'Это ваша земля', water: 'Здесь вода', taken: 'Здесь уже чужая земля',
    attacksYou: 'атакует вас!', fell: 'уничтожен', youKilled: 'Вы уничтожили', hint: 'Нажимайте на соседние земли, чтобы атаковать',
    hint2: 'Стройте заводы, порты и аэропорты: каждый приносит золото каждую секунду', hint3: 'Долгое нажатие на страну открывает союз и подарки',
    win: 'Победа!', lose: 'Поражение', watch: 'Смотреть дальше', cont: 'Играть дальше', paused: 'Пауза', wins: 'Побед', best: 'лучшее', reward: 'Награда: +2 жетона',
    act: { build: 'Постройки', boat: 'Десант', nuke: 'Удар', ult: 'Ульта', ally: 'Союзы' },
    ultN: { mob: 'Мобилизация', blitz: 'Блицкриг', shield: 'Щит', sab: 'Саботаж' },
    ultD: { mob: '+50% войск от лимита мгновенно', blitz: '30 с: атаки на 60% быстрее и на 40% дешевле', shield: '20 с: вашу землю нельзя захватить', sab: '30 с: постройки врага не работают: нет золота, ПВО и фортов' },
    ultCd: 'готова через', ultReady: 'готова', ultUsed: 'использует ульту:', ultYou: 'Ульта:', pickSab: 'Нажмите на страну для саботажа', rUltCd: 'Ульта ещё перезаряжается',
    fxBlitz: 'Блицкриг', fxShield: 'Щит', fxSab: 'Вы под саботажем', fxSabT: 'Саботаж', goalL: 'Цель', left: 'осталось',
    bomber: 'Авиаудар', needAir: 'Нужен аэропорт', needStrike: 'Нужна ракетная шахта или аэропорт', rNoTarget: 'Рядом нет вражеской постройки', rAirReload: 'Самолёты ещё не вернулись',
    bombed: 'Авиаудар уничтожил:', bombedYou: 'Авиаудар по вашей постройке:', bombInc: 'отправил бомбардировщик!', icptBomb: 'ПВО сбило бомбардировщик!', icptBombThem: 'Ваш бомбардировщик сбит',
    capFall: 'Столица пала:', capYouLost: 'Ваша столица захвачена! Потеряны войска и золото', capYouTook: 'Вы взяли столицу:', crystalFall: 'вся страна переходит к захватчику',
    vassalB: 'Сделать вассалом', vassalOk: 'теперь ваш вассал: платит дань и помогает войсками', vassalNo: 'отказался подчиниться', vassalStrong: 'Слишком силён: нужно, чтобы у него было меньше 40% ваших войск',
    vassalCd: 'Попробуйте позже', vassalNb: 'Нужна общая граница', vassalOther: 'стал вассалом', rebel: 'восстал и вышел из подчинения', rebelYou: 'восстал против вас!',
    rel2: { team: 'Команда', lord: 'Ваш сюзерен', vassal: 'Вассал' }, teamW: 'Команда', teamW2: 'команды', oilL: 'Нефть: +10 золота/с за каждое месторождение',
    hintOil: 'Захватывайте нефть (капли на карте): каждое месторождение даёт +10 золота/с', pickCountry: 'Выберите свою страну', pickCountrySub: 'Нажмите на страну на карте', took: 'Вы правите:', noCountry: 'Здесь нет страны',
    bn: { city: 'Город', factory: 'Завод', fort: 'Форт', port: 'Порт', airport: 'Аэропорт', silo: 'Шахта', sam: 'ПВО', ws: 'Флот', crown: 'Столица' },
    bd: { city: '+<b>12</b>/с · войска +18%', factory: '+<b>18</b>/с · поезда', port: '+<b>10</b>/с · торговля', airport: '+<b>14</b>/с · самолёты', fort: 'оборона ×1,8', silo: 'ракеты', sam: 'сбивает ракеты', ws: 'топит корабли' },
    mode: { city: ['Город: +12 золота/с и +18% к лимиту войск', 'Нажмите на свою землю'], fort: ['Форт: рядом враг тратит в 1,8 раза больше войск', 'Нажмите на свою землю у границы'],
      port: ['Порт: +10 золота/с, десант и морская торговля', 'Нажмите на свой морской берег'], silo: ['Ракетная шахта: позволяет запускать ракеты', 'Нажмите на свою землю'],
      factory: ['Завод: +18 золота/с, поезда к городам, портам и аэропортам', 'Нажмите на свою землю'], sam: ['ПВО: сбивает ракеты в радиусе 22, раз в 15 с', 'Нажмите на свою землю'],
      airport: ['Аэропорт: +14 золота/с, грузовые самолёты в другие аэропорты', 'Нажмите на свою землю'],
      boat: ['Десант', 'Нажмите на чужой берег за водой'], nuke: ['Ракета', 'Нажмите на цель'] },
    needGold: 'Нужно золота:', needPort: 'Сначала постройте порт', needSilo: 'Сначала постройте ракетную шахту',
    rCoast: 'Порт ставится только на морском берегу', rNear: 'Слишком близко к другой постройке', rOwn: 'Стройте на своей земле',
    rMax: 'Не больше 3 кораблей сразу', rNocoast: 'Нажмите ближе к чужому берегу', rNopath: 'Корабль туда не доплывёт', rOwnNuke: 'Это ваша земля',
    rAllyNuke: 'Это союзник. Сначала разорвите союз', rWsMax: 'Флот: не больше 5 кораблей', wsBuilt: 'Военный корабль спущен на воду',
    boatSent: 'Десант отправлен', autoBoat: 'Границы нет, отправлен десант', repelled: 'Десант отбит', boatInc: 'высаживает десант!', nukeInc: 'запустил ракету по вам!', hInc: 'запустил водородную бомбу по вам!',
    capYou: 'Вы захватили:', capThem: 'захватил ваш объект:', bname: [null, 'город', 'форт', 'порт', 'шахта', 'завод', 'ПВО', 'аэропорт', 'столица'], built: 'Построено:', building: 'строится',
    allyHit: 'Это ваш союзник. Долгое нажатие — меню союза', allyReq: 'предлагает союз на 5 минут', allyOk: 'Союз заключён:', allyNo: 'отказался от союза', allyOff: 'В этом лобби союзы отключены',
    allyTraitor: 'Вам не верят: вы недавно предали союзника', allyPend: 'Запрос уже отправлен', allyRenew: 'Союз продлён:', allyEnd: 'Союз истёк:',
    betrayYou: 'предал вас и разорвал союз!', betrayed: 'Вы разорвали союз. 2 минуты вы предатель', betrayOther: 'предал', giftIn: 'прислал вам', giftOut: 'Отправлено',
    troopsW: 'войск', goldW: 'золота', sunkYou: 'Ваш корабль потоплен', sunkThem: 'Вы потопили корабль', trcapYou: 'Ваш торговый корабль захвачен', trcapThem: 'Захвачен торговый корабль:',
    icptYou: 'ПВО сбило ракету!', icptThem: 'Вашу ракету сбили', nukesOff: 'В этом лобби ракеты отключены',
    rel: { al: 'Союз', war: 'Война', tr: 'Предатель', ne: 'Нейтрал' }, doAlly: 'Союз', doBreak: 'Разорвать', accept: 'Принять', attack: 'Атаковать',
    giftT: 'Подарить 25% войск', giftG: 'Подарить 25% золота', troopsL: 'Войска', landL: 'Земля', citiesL: 'Города', alliesL: 'Союзы', close: 'Закрыть',
    mods: { instant: 'Мгновенная стройка', randomSpawn: 'Случайное появление', gold: 'Много золота', infGold: 'Бесконечное золото', infTroops: 'Бесконечные войска', noAlly: 'Без союзов', noNukes: 'Без ракет', fast: 'Скорость ×2', fog: 'Туман войны', crystal: 'Хрустальные столицы', realStart: 'Реальные границы' },
    presets: { classic: 'Классика', gold: 'Золотая лихорадка', blitz: 'Блиц', solo: 'Каждый сам за себя', horde: 'Орда', rich: 'Богачи', peace: 'Без ракет', chaos: 'Хаос', fogwar: 'Туман войны', crowns: 'Хрустальные столицы', nations: 'Страны мира', teams: 'Командный бой' },
    sizes: { compact: 'Мини', normal: 'Обычная', large: 'Большая', huge: 'Огромная' }, bots: 'ботов', enter: 'Войти', startIn: 'старт',
    diffs: { easy: 'лёгкие', normal: 'обычные', hard: 'сложные' },
    bought: 'Куплено:', equip: 'Выбрано', need: 'Нужно ещё жетонов:', adWait: 'Подождите', adTake: 'Забрать +1 жетон', gotTok: '+1 жетон', price: 'жет.', owned: 'есть', free: 'бесплатно',
    th: { classic: 'Классика', paper: 'Пергамент', night: 'Ночь', winter: 'Зима', desert: 'Пустыня', emerald: 'Изумруд' },
    sk: { solid: 'Сплошной', stripes: 'Полосы', checker: 'Клетка', dots: 'Точки', rainbow: 'Радуга', custom: 'Своя картинка' },
    lvl: 'Ур.', now: 'Сейчас', nextL: 'Уровень', maxLvl: 'Максимальный уровень', upgrade: 'Улучшить', demolish: 'Снести', sure: 'Точно снести?', upgrading: 'Улучшается…', constructing: 'Строится…',
    upgraded: 'Улучшено:', refunded: 'Снесено. Возвращено', charges: 'Заряды ПВО', ready: 'готово', rReload: 'Шахта перезаряжается', rLvl: 'Нужна шахта уровня', mirv: 'Кассетная',
    hintB: 'Нажмите на свою постройку, чтобы улучшить её до 3 уровня или снести',
    perk: {
      1: l => `+${E.LV.inc[1][l]} золота/с · войска +${Math.round(E.LV.cap[l] * 100)}%`,
      5: l => `+${E.LV.inc[5][l]} золота/с · поезд каждые ${E.LV.trainCd[l] / 10} с · ${E.LV.links[l]} линий · груз ×${E.LV.trainMul[l]}`,
      3: l => `+${E.LV.inc[3][l]} золота/с · ${E.LV.ships[l]} торг. корабля · груз ×${E.LV.tradeMul[l]}` + (l === 3 ? ' · быстрый десант' : ''),
      7: l => `+${E.LV.inc[7][l]} золота/с · рейс каждые ${E.LV.planeCd[l] / 10} с · груз ×${E.LV.planeMul[l]}`,
      2: l => `радиус ${E.LV.fortR[l]} · враг тратит ×${E.LV.fortM[l]} войск`,
      6: l => `сбивает ${E.LV.samN[l]} ${['', 'ракету', 'ракеты', 'ракеты'][E.LV.samN[l]]} сразу · перезарядка ${E.LV.samCd[l] / 10} с · радиус ${E.LV.samR[l]}`,
      4: l => ['', 'атомные ракеты · перезарядка 10 с', 'плюс водородные · перезарядка 7 с', 'плюс кассетные (6 боеголовок) · перезарядка 5 с'][l],
      8: () => '+15 золота/с · оборона ×1,5 в радиусе 6. Если столицу захватят, вы потеряете 40% войск и половину золота'
    },
    needImg: 'Загрузите картинку для скина', imgOk: 'Картинка загружена', imgBad: 'Не удалось прочитать картинку',
    names: ['Северная Орда','Республика Дюн','Кланы Ветра','Империя Соли','Союз Озёр','Каменное Королевство','Пустынный Каганат','Лига Холмов','Железный Пакт','Медная Марка','Степное Братство','Багровый Орден','Янтарная Уния','Лесная Конфедерация','Гранитный Доминион','Песчаный Султанат','Туманный Протекторат','Речное Княжество','Вольные Города','Орден Маяка','Синяя Гавань','Ледяной Предел','Золотой Берег','Царство Луны','Медвежий Край','Солнечная Марка','Королевство Ветров','Пепельная Лига','Серебряный Союз','Дикие Племена'] },
  en: { you: 'You', player: 'Player', neutral: 'Wild lands', cancel: '✕', counter: 'Strike back', s: 's',
    noBorder: 'No shared border. Build a port to land troops', own: 'This land is yours', water: 'That is water', taken: 'Someone is already here',
    attacksYou: 'is attacking you!', fell: 'has fallen', youKilled: 'You destroyed', hint: 'Tap neighbouring land to attack',
    hint2: 'Build factories, ports and airports: each pays gold every second', hint3: 'Long-press a country for alliances and gifts',
    win: 'Victory!', lose: 'Defeat', watch: 'Keep watching', cont: 'Keep playing', paused: 'Paused', wins: 'Wins', best: 'best', reward: 'Reward: +2 tokens',
    act: { build: 'Build', boat: 'Landing', nuke: 'Strike', ult: 'Ultimate', ally: 'Diplomacy' },
    ultN: { mob: 'Mobilise', blitz: 'Blitzkrieg', shield: 'Shield', sab: 'Sabotage' },
    ultD: { mob: '+50% of your troop cap at once', blitz: '30 s: attacks 60% faster and 40% cheaper', shield: '20 s: your land cannot be taken', sab: '30 s: enemy buildings stop: no gold, SAMs or forts' },
    ultCd: 'ready in', ultReady: 'ready', ultUsed: 'used an ultimate:', ultYou: 'Ultimate:', pickSab: 'Tap a country to sabotage', rUltCd: 'Ultimate is recharging',
    fxBlitz: 'Blitzkrieg', fxShield: 'Shield', fxSab: 'You are sabotaged', fxSabT: 'Sabotage', goalL: 'Goal', left: 'left',
    bomber: 'Air strike', needAir: 'Build an airport first', needStrike: 'Build a missile silo or an airport', rNoTarget: 'No enemy building nearby', rAirReload: 'Planes have not returned yet',
    bombed: 'Air strike destroyed:', bombedYou: 'Air strike on your', bombInc: 'sent a bomber!', icptBomb: 'SAM shot down a bomber!', icptBombThem: 'Your bomber was shot down',
    capFall: 'Capital fell:', capYouLost: 'Your capital was taken! Troops and gold lost', capYouTook: 'You took the capital of', crystalFall: 'the whole country goes to the captor',
    vassalB: 'Make vassal', vassalOk: 'is now your vassal: pays tribute and sends troops', vassalNo: 'refused to submit', vassalStrong: 'Too strong: needs under 40% of your troops',
    vassalCd: 'Try again later', vassalNb: 'Needs a shared border', vassalOther: 'became a vassal of', rebel: 'rebelled and broke free', rebelYou: 'rebelled against you!',
    rel2: { team: 'Team', lord: 'Your overlord', vassal: 'Vassal' }, teamW: 'Team', teamW2: 'teams', oilL: 'Oil: +10 gold/s per field',
    hintOil: 'Capture oil (drops on the map): each field pays +10 gold/s', pickCountry: 'Choose your country', pickCountrySub: 'Tap a country on the map', took: 'You rule:', noCountry: 'No country here',
    bn: { city: 'City', factory: 'Factory', fort: 'Fort', port: 'Port', airport: 'Airport', silo: 'Silo', sam: 'SAM', ws: 'Warship', crown: 'Capital' },
    bd: { city: '+<b>12</b>/s · troops +18%', factory: '+<b>18</b>/s · trains', port: '+<b>10</b>/s · trade', airport: '+<b>14</b>/s · planes', fort: 'defence ×1.8', silo: 'missiles', sam: 'shoots missiles', ws: 'sinks ships' },
    mode: { city: ['City: +12 gold/s and +18% troop cap', 'Tap your own land'], fort: ['Fort: enemies nearby lose 1.8× more troops', 'Tap your land near a border'],
      port: ['Port: +10 gold/s, landings and sea trade', 'Tap your own sea coast'], silo: ['Missile silo: lets you launch missiles', 'Tap your own land'],
      factory: ['Factory: +18 gold/s, trains to cities, ports, airports', 'Tap your own land'], sam: ['SAM: shoots down missiles within 22, every 15 s', 'Tap your own land'],
      airport: ['Airport: +14 gold/s, cargo planes to other airports', 'Tap your own land'],
      boat: ['Naval landing', 'Tap an enemy coast across the water'], nuke: ['Missile', 'Tap the target'] },
    needGold: 'Gold needed:', needPort: 'Build a port first', needSilo: 'Build a missile silo first',
    rCoast: 'Ports go on the sea coast only', rNear: 'Too close to another building', rOwn: 'Build on your own land',
    rMax: 'No more than 3 ships at once', rNocoast: 'Tap closer to an enemy coast', rNopath: 'Ships cannot reach that coast', rOwnNuke: 'This land is yours',
    rAllyNuke: 'That is an ally. Break the alliance first', rWsMax: 'Fleet: 5 warships max', wsBuilt: 'Warship launched',
    boatSent: 'Landing party sent', autoBoat: 'No border, landing party sent', repelled: 'Landing repelled', boatInc: 'is landing troops!', nukeInc: 'launched a missile at you!', hInc: 'launched a hydrogen bomb at you!',
    capYou: 'You captured:', capThem: 'captured your', bname: [null, 'city', 'fort', 'port', 'silo', 'factory', 'SAM', 'airport', 'capital'], built: 'Built:', building: 'building',
    allyHit: 'That is your ally. Long-press for the alliance menu', allyReq: 'offers a 5-minute alliance', allyOk: 'Alliance with', allyNo: 'declined the alliance', allyOff: 'Alliances are off in this lobby',
    allyTraitor: 'Nobody trusts you: you betrayed an ally recently', allyPend: 'Request already sent', allyRenew: 'Alliance renewed:', allyEnd: 'Alliance expired:',
    betrayYou: 'betrayed you and broke the alliance!', betrayed: 'Alliance broken. You are a traitor for 2 minutes', betrayOther: 'betrayed', giftIn: 'sent you', giftOut: 'Sent',
    troopsW: 'troops', goldW: 'gold', sunkYou: 'Your ship was sunk', sunkThem: 'You sank a ship', trcapYou: 'Your trade ship was captured', trcapThem: 'Trade ship captured:',
    icptYou: 'Your SAM shot down a missile!', icptThem: 'Your missile was shot down', nukesOff: 'Missiles are off in this lobby',
    rel: { al: 'Ally', war: 'War', tr: 'Traitor', ne: 'Neutral' }, doAlly: 'Ally', doBreak: 'Break', accept: 'Accept', attack: 'Attack',
    giftT: 'Gift 25% troops', giftG: 'Gift 25% gold', troopsL: 'Troops', landL: 'Land', citiesL: 'Cities', alliesL: 'Allies', close: 'Close',
    mods: { instant: 'Instant build', randomSpawn: 'Random spawn', gold: 'Lots of gold', infGold: 'Infinite gold', infTroops: 'Infinite troops', noAlly: 'No alliances', noNukes: 'No missiles', fast: 'Speed ×2', fog: 'Fog of war', crystal: 'Crystal capitals', realStart: 'Real borders' },
    presets: { classic: 'Classic', gold: 'Gold rush', blitz: 'Blitz', solo: 'Every man for himself', horde: 'Horde', rich: 'Tycoons', peace: 'No missiles', chaos: 'Chaos', fogwar: 'Fog of war', crowns: 'Crystal capitals', nations: 'Nations', teams: 'Team battle' },
    sizes: { compact: 'Mini', normal: 'Normal', large: 'Large', huge: 'Huge' }, bots: 'bots', enter: 'Join', startIn: 'starts in',
    diffs: { easy: 'easy', normal: 'normal', hard: 'hard' },
    bought: 'Bought:', equip: 'Selected', need: 'Tokens needed:', adWait: 'Wait', adTake: 'Collect +1 token', gotTok: '+1 token', price: 'tok.', owned: 'owned', free: 'free',
    th: { classic: 'Classic', paper: 'Parchment', night: 'Night', winter: 'Winter', desert: 'Desert', emerald: 'Emerald' },
    sk: { solid: 'Solid', stripes: 'Stripes', checker: 'Checker', dots: 'Dots', rainbow: 'Rainbow', custom: 'Own picture' },
    lvl: 'Lv.', now: 'Now', nextL: 'Level', maxLvl: 'Max level', upgrade: 'Upgrade', demolish: 'Demolish', sure: 'Really demolish?', upgrading: 'Upgrading…', constructing: 'Building…',
    upgraded: 'Upgraded:', refunded: 'Demolished. Refunded', charges: 'SAM charges', ready: 'ready', rReload: 'Silo is reloading', rLvl: 'Needs a silo of level', mirv: 'Cluster',
    hintB: 'Tap your building to upgrade it up to level 3 or demolish it',
    perk: {
      1: l => `+${E.LV.inc[1][l]} gold/s · troops +${Math.round(E.LV.cap[l] * 100)}%`,
      5: l => `+${E.LV.inc[5][l]} gold/s · train every ${E.LV.trainCd[l] / 10} s · ${E.LV.links[l]} lines · cargo ×${E.LV.trainMul[l]}`,
      3: l => `+${E.LV.inc[3][l]} gold/s · ${E.LV.ships[l]} trade ships · cargo ×${E.LV.tradeMul[l]}` + (l === 3 ? ' · fast landings' : ''),
      7: l => `+${E.LV.inc[7][l]} gold/s · flight every ${E.LV.planeCd[l] / 10} s · cargo ×${E.LV.planeMul[l]}`,
      2: l => `radius ${E.LV.fortR[l]} · attackers lose ×${E.LV.fortM[l]} troops`,
      6: l => `stops ${E.LV.samN[l]} missile${E.LV.samN[l] > 1 ? 's' : ''} at once · reload ${E.LV.samCd[l] / 10} s · radius ${E.LV.samR[l]}`,
      4: l => ['', 'atomic missiles · reload 10 s', 'plus hydrogen · reload 7 s', 'plus cluster (6 warheads) · reload 5 s'][l],
      8: () => '+15 gold/s · defence ×1.5 within 6. If it falls you lose 40% of troops and half your gold'
    },
    needImg: 'Upload a picture for the skin', imgOk: 'Picture uploaded', imgBad: 'Could not read that picture',
    names: ['Northern Horde','Dune Republic','Wind Clans','Salt Empire','Lake Union','Stone Kingdom','Desert Khaganate','Hill League','Iron Pact','Copper March','Steppe Brotherhood','Crimson Order','Amber Union','Forest Confederacy','Granite Dominion','Sand Sultanate','Mist Protectorate','River Principality','Free Cities','Order of the Lighthouse','Blue Harbour','Ice March','Gold Coast','Moon Realm','Bear Land','Sun March','Kingdom of Winds','Ash League','Silver Union','Wild Tribes'],
    ui: { top: 'Leaderboard', atk: 'Attack', pick: 'Choose your starting point', pickSub: 'Tap on free land', go: 'Fight', pause: 'Paused', cancel: 'Cancel', loading: 'Generating map…',
      accept: 'Accept', decline: 'No', buildT: 'Build', dipT: 'Diplomacy', atom: 'Atomic', hbomb: 'Hydrogen', lobbies: 'Lobbies', lobNote: 'refresh automatically',
      create: '+ Own lobby', shop: 'Shop', createT: 'Own lobby', realMaps: 'Real maps', genMaps: 'Generated', sizeL: 'Map size', sz_compact: 'Mini', sz_normal: 'Normal', sz_large: 'Large', sz_huge: 'Huge',
      hugeWarn: 'Huge map: the game may stutter on older phones.', botsL: 'Bots', diffL: 'Difficulty', rulesL: 'Rules', start: 'Start game', tokens: 'Tokens', watch: 'Watch an ad +1',
      themesL: 'Map themes', skinsL: 'Territory skins', upload: 'Upload picture', tile: 'Tile', stretch: 'Stretch', colorL: 'Country colour',
      shopNote: 'Ads here are a demo: in Telegram a real ad (e.g. Adsgram) goes here, and purchases sync to Telegram cloud storage.', adT: 'Advert', adS: 'A video ad will play here',
      sub: 'Take the map, make alliances, build factories and a navy.', easy: 'Easy', normal: 'Normal', hard: 'Hard',
      mirv: 'Cluster', note: 'Prototype v0.7.', time: 'Time', peak: 'Peak land', kills: 'Destroyed', again: 'Play again', menu: 'Menu' } }
};
Object.assign(STR.ru, {
  roomT: 'Лобби', playersL: 'Игроки', nationsW: 'наций', tribesW: 'племён', waitP: 'Ожидание игроков…', fullP: 'Лобби заполнено', startsIn: 'Старт через',
  leave: 'Выйти', youW: 'вы', aiW: 'ИИ на карте', tribesL: 'Племена', nationsL: 'Нации (ИИ)', quitT: 'вышел из игры',
  tribeA: ['Племя', 'Клан', 'Орда', 'Род', 'Стая', 'Союз', 'Братство', 'Вождество'],
  tribeB: ['Волка', 'Ворона', 'Медведя', 'Рыси', 'Сокола', 'Змея', 'Тура', 'Лиса', 'Барса', 'Кабана', 'Орла', 'Оленя', 'Бобра', 'Филина', 'Ястреба', 'Лося'],
  chat: {
    hi: ['всем привет', 'ку', 'прив', 'го', 'удачи всем', 'gl hf', 'всем ку', 'хай'],
    attacked: ['эй, за что', 'ну ты чего', 'ок, держись', 'серьёзно?', 'ну всё', 'хаха ну давай', 'мир?', 'зачем'],
    taunt: ['сорян', 'извини, земля нужна', 'ничего личного', 'я иду', 'держись)'],
    allyOk: ['ок, союз', 'давай вместе', 'договорились', 'го против топа', '👍'],
    allyAsk: ['давай союз?', 'союз?', 'мир?', 'го союз против топа'],
    declined: ['ну и ладно', 'пожалеешь', 'ок', 'жаль'],
    betray: ['сорри)', 'так надо', 'ничего личного', 'бизнес'],
    gg: ['gg', 'гг', 'gg wp', 'ну всё', 'лол', 'ахах ну ладно', 'эх'],
    quit: ['я всё, пока', 'мама зовёт', 'гг, ливаю', 'лаги, выхожу', 'скучно, пока']
  }
});
Object.assign(STR.en, {
  roomT: 'Lobby', playersL: 'Players', nationsW: 'nations', tribesW: 'tribes', waitP: 'Waiting for players…', fullP: 'Lobby is full', startsIn: 'Starts in',
  leave: 'Leave', youW: 'you', aiW: 'AI on the map', tribesL: 'Tribes', nationsL: 'Nations (AI)', quitT: 'left the game',
  tribeA: ['Tribe of the', 'Clan of the', 'Horde of the', 'House of the', 'Pack of the'],
  tribeB: ['Wolf', 'Raven', 'Bear', 'Lynx', 'Falcon', 'Snake', 'Bison', 'Fox', 'Leopard', 'Boar', 'Eagle', 'Stag', 'Beaver', 'Owl', 'Hawk', 'Elk'],
  chat: {
    hi: ['hi all', 'hey', 'yo', 'gl hf', 'good luck', 'hello', 'sup'],
    attacked: ['hey, why me', 'really?', 'ok, it\'s on', 'bruh', 'peace?', 'come on', 'wow ok'],
    taunt: ['sorry', 'need the land', 'nothing personal', 'here I come', 'hold on)'],
    allyOk: ['ok, allies', 'let\'s team up', 'deal', 'go vs the top guy', '👍'],
    allyAsk: ['alliance?', 'ally?', 'peace?', 'team vs the top?'],
    declined: ['fine', 'you\'ll regret it', 'ok', 'shame'],
    betray: ['sorry)', 'had to', 'nothing personal', 'business'],
    gg: ['gg', 'gg wp', 'well that\'s it', 'lol', 'haha ok', 'ugh'],
    quit: ['I\'m out, bye', 'gotta go', 'gg, leaving', 'lag, I\'m out', 'bored, bye']
  }
});
(function fill(a, b) { for (const k in a) { if (!(k in b)) b[k] = a[k]; else if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && typeof a[k] !== 'function') fill(a[k], b[k]); } })(STR.ru, STR.en);
let S = STR.ru, LANG = 'ru';

// ---------- flags ----------
const FLAGS = [
  { p: 'h3', c: ['#d52b1e', '#ffffff', '#1f4fa3'] }, { p: 'v3', c: ['#0a7d3c', '#f5f5f5', '#e03a3e'] }, { p: 'h2', c: ['#ffd200', '#1d57a8'] }, { p: 'cross', c: ['#c8102e', '#ffffff'] },
  { p: 'diag', c: ['#1b3a6b', '#f2c230'], price: 2 }, { p: 'circle', c: ['#f4f4f4', '#d1001f'], price: 2 }, { p: 'star', c: ['#c8102e', '#ffd200'], price: 2 }, { p: 'chev', c: ['#f2f2f2', '#16794a', '#111111'], price: 3 },
  { p: 'quad', c: ['#2b2d42', '#ef233c', '#edf2f4', '#8d99ae'], price: 3 }, { p: 'band', c: ['#3a0ca3', '#f72585'], price: 3 }, { p: 'v3', c: ['#111111', '#f5c542', '#d62828'], price: 4 }, { p: 'cross', c: ['#004b87', '#ffcd00'], price: 4 },
  { p: 'h3', c: ['#7d5cff', '#ffffff', '#7d5cff'], pass: 3 }, { p: 'star', c: ['#0b3d91', '#ffffff'], pass: 10 }, { p: 'circle', c: ['#7d5cff', '#f5c542'], pass: 15 }, { p: 'diag', c: ['#111111', '#f5c542'], pass: 20 }
];
const FPAL = ['#d52b1e', '#ffffff', '#1f4fa3', '#0a7d3c', '#ffd200', '#111111', '#e07a1f', '#6a1b9a', '#00838f', '#c2185b', '#8d6e63', '#9ccc65'];
function randFlag() { const ps = ['h3', 'v3', 'h2', 'cross', 'diag', 'circle', 'star', 'chev', 'quad', 'band'], c = []; while (c.length < 4) { const x = FPAL[Math.floor(Math.random() * FPAL.length)]; if (!c.includes(x)) c.push(x); } return { p: ps[Math.floor(Math.random() * ps.length)], c }; }
function drawFlag(x, f, X, Y, w, h) {
  const c = f.c;
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip();
  x.fillStyle = c[0]; x.fillRect(X, Y, w, h);
  switch (f.p) {
    case 'h3': x.fillStyle = c[1]; x.fillRect(X, Y + h / 3, w, h / 3); x.fillStyle = c[2]; x.fillRect(X, Y + h * 2 / 3, w, h / 3 + 1); break;
    case 'v3': x.fillStyle = c[1]; x.fillRect(X + w / 3, Y, w / 3, h); x.fillStyle = c[2]; x.fillRect(X + w * 2 / 3, Y, w / 3 + 1, h); break;
    case 'h2': x.fillStyle = c[1]; x.fillRect(X, Y + h / 2, w, h / 2 + 1); break;
    case 'cross': x.fillStyle = c[1]; x.fillRect(X + w * 0.3, Y, w * 0.14, h); x.fillRect(X, Y + h * 0.42, w, h * 0.16); break;
    case 'diag': x.strokeStyle = c[1]; x.lineWidth = h * 0.3; x.beginPath(); x.moveTo(X, Y + h); x.lineTo(X + w, Y); x.stroke(); break;
    case 'circle': x.fillStyle = c[1]; x.beginPath(); x.arc(X + w / 2, Y + h / 2, h * 0.3, 0, Math.PI * 2); x.fill(); break;
    case 'star': {
      x.fillStyle = c[1]; x.beginPath();
      for (let k = 0; k < 10; k++) { const r = k % 2 ? h * 0.15 : h * 0.36, a = -Math.PI / 2 + k * Math.PI / 5; x.lineTo(X + w / 2 + Math.cos(a) * r, Y + h / 2 + Math.sin(a) * r); }
      x.closePath(); x.fill(); break;
    }
    case 'chev': x.fillStyle = c[1]; x.fillRect(X, Y + h / 2, w, h / 2 + 1); x.fillStyle = c[2]; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + w * 0.42, Y + h / 2); x.lineTo(X, Y + h); x.fill(); break;
    case 'quad': x.fillStyle = c[1]; x.fillRect(X + w / 2, Y, w / 2 + 1, h / 2); x.fillStyle = c[2]; x.fillRect(X, Y + h / 2, w / 2, h / 2 + 1); x.fillStyle = c[3] || c[0]; x.fillRect(X + w / 2, Y + h / 2, w / 2 + 1, h / 2 + 1); break;
    case 'band': x.fillStyle = c[1]; x.fillRect(X, Y + h * 0.35, w, h * 0.3); break;
  }
  x.restore();
  x.strokeStyle = 'rgba(10,18,24,.75)'; x.lineWidth = 1; x.strokeRect(X + 0.5, Y + 0.5, w - 1, h - 1);
}
let flagOf = [];
const mapName = t => MAPN[LANG][t] || t;

// ---------- storage ----------
const store = {
  get() { try { return JSON.parse(localStorage.getItem('rubezh.v1')) || {}; } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem('rubezh.v1', JSON.stringify(v)); } catch (e) {} },
  patch(o) { const v = Object.assign(this.get(), o); this.set(v); return v; }
};
const prof = () => { const s = store.get(); return { tokens: s.tokens || 0, owned: s.owned || [], theme: s.theme || 'classic', skin: s.skin || 'solid', color: s.color || 0, imgMode: s.imgMode || 'tile' }; };

// ---------- themes, skins, colours ----------
const THEMES = {
  classic: { price: 0, land: [null, [240, 229, 190], [226, 219, 170], [181, 203, 143], [207, 191, 150], [242, 240, 234]], coast: [126, 176, 219], shallow: [92, 145, 192], deep: [52, 95, 140], lake: [104, 158, 204], bg: '#34608c' },
  paper: { price: 3, land: [null, [238, 228, 204], [233, 223, 193], [214, 214, 178], [222, 205, 172], [246, 241, 230]], coast: [152, 180, 202], shallow: [128, 161, 190], deep: [104, 138, 170], lake: [142, 172, 198], bg: '#68899f' },
  night: { price: 3, land: [null, [82, 86, 92], [64, 70, 78], [46, 66, 60], [78, 76, 84], [120, 124, 132]], coast: [34, 56, 86], shallow: [22, 38, 62], deep: [10, 18, 34], lake: [28, 48, 74], bg: '#0a1222' },
  winter: { price: 3, land: [null, [224, 230, 236], [236, 240, 245], [190, 210, 212], [212, 218, 228], [252, 252, 255]], coast: [150, 190, 220], shallow: [110, 160, 200], deep: [70, 115, 160], lake: [160, 200, 225], bg: '#46739f' },
  desert: { price: 3, land: [null, [246, 218, 166], [234, 198, 142], [206, 182, 122], [214, 162, 112], [184, 124, 92]], coast: [92, 172, 192], shallow: [62, 142, 172], deep: [30, 100, 135], lake: [80, 160, 180], bg: '#1e6487' },
  emerald: { price: 4, land: [null, [228, 230, 172], [152, 202, 122], [92, 162, 102], [152, 172, 112], [222, 228, 222]], coast: [92, 202, 212], shallow: [42, 162, 192], deep: [20, 110, 150], lake: [72, 182, 202], bg: '#14668f' }
};
const SKINS = { solid: 0, stripes: 2, checker: 2, dots: 2, rainbow: 3, custom: 5 };
const COLORS = [[125, 92, 255], [230, 57, 70], [255, 140, 0], [232, 190, 30], [110, 196, 60], [20, 170, 160], [50, 150, 240], [240, 100, 180], [236, 236, 236], [44, 44, 54]];
let theme = THEMES.classic, skin = 'solid', myColor = COLORS[0], custom = { tile: null, stretch: null }, imgMode = 'tile';
function applyProfile() {
  const p = prof();
  theme = THEMES[p.theme] || THEMES.classic; skin = p.skin; myColor = COLORS[p.color] || COLORS[0]; imgMode = p.imgMode;
}
function loadImg(url, size, cb) {
  if (!url) { cb(null); return; }
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const x = c.getContext('2d');
    const s = Math.max(size / im.width, size / im.height), w = im.width * s, h = im.height * s;
    x.drawImage(im, (size - w) / 2, (size - h) / 2, w, h);
    cb({ px: x.getImageData(0, 0, size, size).data, n: size, url: c.toDataURL('image/png') });
  };
  im.onerror = () => cb(null);
  im.src = url;
}
function loadCustom() {
  try {
    loadImg(localStorage.getItem('rubezh.img32'), 32, r => { custom.tile = r; });
    loadImg(localStorage.getItem('rubezh.img128'), 128, r => { custom.stretch = r; });
  } catch (e) {}
}

function setLang(code) {
  const c = (code || '').slice(0, 2).toLowerCase();
  LANG = ['ru', 'uk', 'be', 'kk', ''].includes(c) ? 'ru' : 'en';
  S = STR[LANG];
  if (LANG === 'en') {
    document.documentElement.lang = 'en';
    document.querySelectorAll('[data-i]').forEach(el => { const v = S.ui[el.dataset.i]; if (v) el.textContent = v; });
  }
  $('nm').placeholder = S.player;
  buildActs(); buildGrid();
}

const tg = () => window.Telegram && window.Telegram.WebApp;
function buzz(k) {
  try {
    const w = tg();
    if (w && w.HapticFeedback) { w.HapticFeedback.impactOccurred(k || 'light'); return; }
    if (navigator.vibrate) navigator.vibrate(k === 'heavy' ? 30 : 12);
  } catch (e) {}
}

const fmt = n => n >= 1e8 ? '∞' : n < 1000 ? String(Math.round(n)) : n < 1e6 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0) + 'K' : (n / 1e6).toFixed(n < 1e7 ? 2 : 1) + 'M';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = t => { const s = Math.max(0, Math.floor(t)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const pack = (r, g, b) => (255 << 24) | (b << 16) | (g << 8) | r;
const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;

// terrain/water colour of one cell under the current theme
function baseColor(map, i, th) {
  const hsh = Math.imul(i ^ 0x5bd1e995, 2654435761) >>> 0, v = ((hsh >>> 24) / 255 - 0.5);
  const t = map.terr[i];
  let c;
  if (t === 0) {
    const d = map.depth[i];
    if (!map.ocean[i]) c = th.lake;
    else if (d <= 1) c = th.coast;
    else { const k = Math.min(1, (d - 2) / 9); c = [0, 1, 2].map(j => th.shallow[j] + (th.deep[j] - th.shallow[j]) * k); }
    return [clamp(c[0] + v * 5), clamp(c[1] + v * 5), clamp(c[2] + v * 5)];
  }
  c = th.land[t];
  return [clamp(c[0] + v * 11), clamp(c[1] + v * 11), clamp(c[2] + v * 11)];
}

// ---------- rendering ----------
let DPR = 1, CW = 0, CH = 0;
let game = null, W = 0, H = 0, mc = null, mctx = null, img = null, px = null, bR, bG, bB, b32, pc = [];
const cam = { s: 2, x: 0, y: 0, min: 1, max: 30 };
let phase = 'menu', pct = 0.25, paused = false, spawnLeft = 0, acc = 0, endShown = false, speed = 1, mods = {};
let mode = null, nukeKind = 'a', cardId = 0, selB = 0, delArm = 0;
let MS = null;                                   // stats of the current match for quests, rating and achievements
const msAdd = (k, v) => { if (MS) MS[k] = (MS[k] || 0) + (v === undefined ? 1 : v); };
// fog of war (drawing only; bots see everything as before)
let fogVis = null, fogDist = null, fogQ = null, fogC = null, fogCtx = null, fogImg = null, fogPx = null, fogAt = 0;
function updateFog() {
  const N = W * H, o = game.owner, me = game.human, P = game.players, R = 14;
  if (!fogVis || fogVis.length !== N) {
    fogVis = new Uint8Array(N); fogDist = new Uint8Array(N); fogQ = new Int32Array(N);
    fogC = document.createElement('canvas'); fogC.width = W; fogC.height = H; fogCtx = fogC.getContext('2d');
    fogImg = fogCtx.createImageData(W, H); fogPx = new Uint32Array(fogImg.data.buffer);
  }
  fogDist.fill(255);
  let qh = 0, qt = 0;
  for (let i = 0; i < N; i++) { const v = o[i]; if (v === me || (v > 0 && (P[v].team && P[v].team === P[me].team || P[v].vassalOf === me))) { fogDist[i] = 0; fogQ[qt++] = i; } }
  while (qh < qt) {
    const k = fogQ[qh++], d = fogDist[k];
    if (d >= R) continue;
    const x = k % W;
    if (x > 0 && fogDist[k - 1] === 255) { fogDist[k - 1] = d + 1; fogQ[qt++] = k - 1; }
    if (x < W - 1 && fogDist[k + 1] === 255) { fogDist[k + 1] = d + 1; fogQ[qt++] = k + 1; }
    if (k >= W && fogDist[k - W] === 255) { fogDist[k - W] = d + 1; fogQ[qt++] = k - W; }
    if (k + W < N && fogDist[k + W] === 255) { fogDist[k + W] = d + 1; fogQ[qt++] = k + W; }
  }
  for (let i = 0; i < N; i++) { const v = fogDist[i] <= R; fogVis[i] = v ? 1 : 0; fogPx[i] = v ? 0 : 0xc8160f0a; }
  fogCtx.putImageData(fogImg, 0, 0);
}
const seen = c => !mods.fog || phase !== 'play' || !fogVis || fogVis[c] === 1;
const fx = [], booms = [], floats = [];

function buildBase() {
  const N = W * H;
  bR = new Uint8Array(N); bG = new Uint8Array(N); bB = new Uint8Array(N); b32 = new Uint32Array(N);
  for (let i = 0; i < N; i++) { const c = baseColor(game.map, i, theme); bR[i] = c[0]; bG[i] = c[1]; bB[i] = c[2]; b32[i] = pack(c[0], c[1], c[2]); }
}
function buildColors() {
  pc = [null];
  const me = game.human;
  for (let k = 1; k < game.players.length; k++) {
    const p = game.players[k], c = p.color;
    const ally = me && game.isAlly(me, k);
    const bd = p.human ? [250, 246, 255] : ally ? [120, 236, 170] : c.map(x => (x * 0.52) | 0);
    const dk = c.map(x => (x * 0.6) | 0);
    pc.push({ r: c[0], g: c[1], b: c[2], b32: pack(bd[0], bd[1], bd[2]), css: rgb(c), dark: rgb(dk) });
  }
}
function repaintAll() { buildColors(); for (let i = 0; i < W * H; i++) paint(i); mctx.putImageData(img, 0, 0); }

function skinRGB(i, c) {
  const x = i % W, y = (i / W) | 0;
  switch (skin) {
    case 'stripes': return ((x + y) % 8 < 4) ? [c.r, c.g, c.b] : [c.r * 0.6, c.g * 0.6, c.b * 0.6];
    case 'checker': return (((x >> 2) + (y >> 2)) & 1) ? [c.r, c.g, c.b] : [Math.min(255, c.r * 1.2 + 35), Math.min(255, c.g * 1.2 + 35), Math.min(255, c.b * 1.2 + 35)];
    case 'dots': return (x % 5 === 2 && y % 5 === 2) ? [255, 255, 255] : [c.r, c.g, c.b];
    case 'rainbow': return E.hslRgb(((x + y) * 3) % 360, 0.62, 0.6);
    case 'custom': {
      const im = imgMode === 'stretch' ? custom.stretch : custom.tile;
      if (!im) return [c.r, c.g, c.b];
      const n = im.n, sx = imgMode === 'stretch' ? Math.floor(x * n / W) : x % n, sy = imgMode === 'stretch' ? Math.floor(y * n / H) : y % n, k = (sy * n + sx) * 4;
      return [im.px[k], im.px[k + 1], im.px[k + 2]];
    }
  }
  return [c.r, c.g, c.b];
}

function paint(i) {
  const o = game.owner[i];
  if (o <= 0) { px[i] = b32[i]; return; }
  const ow = game.owner, c = pc[o];
  if (ow[i - 1] !== o || ow[i + 1] !== o || ow[i - W] !== o || ow[i + W] !== o) { px[i] = c.b32; return; }
  if (o === game.human && skin !== 'solid') {
    const s = skinRGB(i, c), a = skin === 'custom' ? 0.9 : 0.8;
    px[i] = pack((s[0] * a + bR[i] * (1 - a)) | 0, (s[1] * a + bG[i] * (1 - a)) | 0, (s[2] * a + bB[i] * (1 - a)) | 0);
    return;
  }
  px[i] = pack((c.r * 0.74 + bR[i] * 0.26) | 0, (c.g * 0.74 + bG[i] * 0.26) | 0, (c.b * 0.74 + bB[i] * 0.26) | 0);
}

function attach(g, keepCam) {
  const sameMap = game && game.map === g.map && mc && mc.dataset.theme === theme.bg;
  game = g; W = g.W; H = g.H;
  if (!sameMap) {
    mc = document.createElement('canvas'); mc.width = W; mc.height = H; mctx = mc.getContext('2d'); mc.dataset.theme = theme.bg;
    img = mctx.createImageData(W, H); px = new Uint32Array(img.data.buffer);
    buildBase();
  }
  repaintAll();
  g.dirty.length = 0; g.dflag.fill(0);
  booms.length = 0; fx.length = 0; floats.length = 0;
  if (!keepCam) fit();
}

function drain() {
  const d = game.dirty;
  if (!d.length) return;
  for (let k = 0; k < d.length; k++) { const i = d[k]; game.dflag[i] = 0; if (i >= 0 && i < W * H) paint(i); }
  d.length = 0;
  mctx.putImageData(img, 0, 0);
}

function fit() {
  let top, bot;
  if (phase === 'menu') { top = 6; bot = CH - Math.max(220, CH * 0.36) + 30; }
  else { top = 66; bot = 140; }
  const aw = CW - 12, ah = Math.max(120, CH - top - bot);
  const s = Math.min(aw / W, ah / H);
  cam.s = s; cam.min = s * 0.8; cam.max = Math.max(30, s * 20);
  cam.x = (CW - W * s) / 2; cam.y = top + (ah - H * s) / 2;
}
function clampCam() {
  const mw = W * cam.s, mh = H * cam.s;
  cam.x = Math.min(CW * 0.6, Math.max(CW * 0.4 - mw, cam.x));
  cam.y = Math.min(CH * 0.6, Math.max(CH * 0.4 - mh, cam.y));
}
function zoomAt(sx, sy, f) {
  const ns = Math.min(cam.max, Math.max(cam.min, cam.s * f)), k = ns / cam.s;
  cam.x = sx - (sx - cam.x) * k; cam.y = sy - (sy - cam.y) * k; cam.s = ns; clampCam();
}
const SX = c => cam.x + ((c % W) + 0.5) * cam.s, SY = c => cam.y + (((c / W) | 0) + 0.5) * cam.s;

function glyph(key, x, y, sz) {
  ctx.save();
  ctx.translate(x - sz * 0.34, y - sz * 0.34);
  ctx.scale(sz * 0.68 / 24, sz * 0.68 / 24);
  ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(P2[key]);
  ctx.restore();
}
function label(txt, x, y, fs, col) {
  fs = fs | 0;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `${fs}px "Russo One",sans-serif`;
  ctx.lineWidth = Math.max(2.5, fs * 0.24); ctx.strokeStyle = 'rgba(10,18,24,.78)'; ctx.fillStyle = col;
  ctx.strokeText(txt, x, y); ctx.fillText(txt, x, y);
}
function hull(x, y, hs, fill, stroke, mast) {
  ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - hs * 0.6, y); ctx.lineTo(x + hs * 0.6, y); ctx.lineTo(x + hs * 0.38, y + hs * 0.35); ctx.lineTo(x - hs * 0.38, y + hs * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (mast) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - hs * 0.7); ctx.lineTo(x + hs * 0.4, y - hs * 0.1); ctx.closePath(); ctx.fillStyle = mast; ctx.fill(); }
}
function pathPos(path, k) {
  const k0 = Math.min(path.length - 1, Math.floor(k)), k1 = Math.min(path.length - 1, k0 + 1), f = k - Math.floor(k);
  return [SX(path[k0]) * (1 - f) + SX(path[k1]) * f, SY(path[k0]) * (1 - f) + SY(path[k1]) * f];
}
function arcPt(m, u) {
  const x0 = SX(m.from), y0 = SY(m.from), x1 = SX(m.to), y1 = SY(m.to), lift = Math.hypot(x1 - x0, y1 - y0) * 0.35;
  return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(Math.PI * u) * lift];
}
const vis = (x, y, m) => x > -m && y > -m && x < CW + m && y < CH + m;

function draw(now) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CW, CH);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(mc, cam.x, cam.y, W * cam.s, H * cam.s);
  const P = game.players, me = game.human, sub = Math.min(1, acc / 100), t = game.tick + sub;
  // oil fields
  if (game.res.length) {
    const os = Math.max(7, Math.min(16, cam.s * 2.2));
    for (const c of game.res) {
      const x = SX(c), y = SY(c);
      if (!vis(x, y, 20) || !seen(c)) continue;
      const v = game.owner[c];
      ctx.fillStyle = '#1b1b1f'; ctx.strokeStyle = v > 0 ? pc[v].css : '#f5c542'; ctx.lineWidth = v === me ? 2.2 : 1.5;
      ctx.beginPath(); ctx.moveTo(x, y - os * 0.6); ctx.bezierCurveTo(x + os * 0.55, y - os * 0.05, x + os * 0.45, y + os * 0.5, x, y + os * 0.5); ctx.bezierCurveTo(x - os * 0.45, y + os * 0.5, x - os * 0.55, y - os * 0.05, x, y - os * 0.6); ctx.fill(); ctx.stroke();
    }
  }

  // rails + trains
  if (game.rails.length) {
    ctx.strokeStyle = 'rgba(28,30,34,.72)'; ctx.lineWidth = Math.max(1, cam.s * 0.45);
    ctx.setLineDash([Math.max(2, cam.s * 1.1), Math.max(2, cam.s * 0.7)]);
    ctx.beginPath();
    for (const r of game.rails) { ctx.moveTo(SX(r.a.cell), SY(r.a.cell)); ctx.lineTo(SX(r.b.cell), SY(r.b.cell)); }
    ctx.stroke(); ctx.setLineDash([]);
  }
  const ts = Math.max(3, cam.s * 1.4);
  for (const tr of game.trains) {
    const u = Math.min(1, (t - tr.t0) / (tr.t1 - tr.t0));
    const x = SX(tr.a.cell) + (SX(tr.b.cell) - SX(tr.a.cell)) * u, y = SY(tr.a.cell) + (SY(tr.b.cell) - SY(tr.a.cell)) * u;
    if (!vis(x, y, 10)) continue;
    ctx.fillStyle = pc[tr.owner].css; ctx.strokeStyle = 'rgba(10,18,24,.9)'; ctx.lineWidth = 1;
    ctx.fillRect(x - ts / 2, y - ts / 2, ts, ts); ctx.strokeRect(x - ts / 2, y - ts / 2, ts, ts);
  }
  // defence rings
  {
    ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
    for (const b of game.blds) {
      if (!b.alive || !b.rdy || (b.type !== B.FORT && b.type !== B.SAM)) continue;
      const mine = b.owner === me, sel = b.id === selB;
      const show = sel || (mine && mode && B[mode.toUpperCase()] === b.type) || (mode === 'nuke' && b.type === B.SAM && !mine);
      if (!show) continue;
      const R = b.type === B.FORT ? E.LV.fortR[b.lvl] : E.LV.samR[b.lvl];
      ctx.strokeStyle = !mine ? 'rgba(255,90,70,.75)' : b.type === B.SAM ? 'rgba(120,236,170,.8)' : 'rgba(255,255,255,.75)';
      ctx.lineWidth = sel ? 2.5 : 1.5;
      ctx.beginPath(); ctx.arc(SX(b.cell), SY(b.cell), R * cam.s, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  // buildings
  const bs = Math.max(11, Math.min(26, cam.s * 3.4));
  for (const b of game.blds) {
    if (!b.alive) continue;
    const x = SX(b.cell), y = SY(b.cell);
    if (!vis(x, y, 30) || !seen(b.cell)) continue;
    ctx.globalAlpha = b.rdy ? (P[b.owner].sabUntil > game.tick ? 0.4 : 1) : 0.55;
    ctx.fillStyle = pc[b.owner].dark;
    ctx.strokeStyle = b.owner === me ? '#fff' : 'rgba(255,255,255,.8)';
    ctx.lineWidth = b.owner === me ? 2 : 1.2;
    ctx.beginPath();
    if (b.type === B.FORT) { const r = bs / 2; ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); }
    else if (b.type === B.CAPITAL) { ctx.fillStyle = '#f5c542'; ctx.arc(x, y, bs * 0.58, 0, Math.PI * 2); }
    else if (b.type === B.FACTORY) ctx.rect(x - bs / 2, y - bs / 2, bs, bs);
    else ctx.arc(x, y, bs / 2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = b.type === B.CAPITAL ? '#3a2a00' : '#fff';
    glyph(BKEY[b.type], x, y, bs);
    ctx.globalAlpha = 1;
    if (!b.rdy || b.upAt) {
      const pr = b.upAt ? Math.min(1, (t - b.upT0) / Math.max(1, b.upAt - b.upT0)) : Math.min(1, (t - b.t) / Math.max(1, b.ready - b.t));
      ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y, bs / 2 + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pr); ctx.stroke();
    }
    if (b.id === selB) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(x, y, bs / 2 + 6, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    if (b.lvl > 1 && bs >= 12) {
      const r = Math.max(5, bs * 0.27), bx = x + bs * 0.42, by = y + bs * 0.42;
      ctx.fillStyle = '#f5c542'; ctx.strokeStyle = 'rgba(10,18,24,.9)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1b1405'; ctx.font = `${Math.round(r * 1.35)}px "Russo One",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.lvl, bx, by + 0.5);
    }
    if (b.type === B.SAM && b.rdy && b.owner === me && cam.s >= 1.8) {
      const n = b.ch.length, d = Math.max(3, bs * 0.16);
      for (let k = 0; k < n; k++) {
        ctx.fillStyle = b.ch[k] <= game.tick ? '#3fd394' : 'rgba(255,255,255,.3)';
        ctx.beginPath(); ctx.arc(x + (k - (n - 1) / 2) * d * 2.4, y - bs / 2 - d - 2, d, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // ships, landing boats, warships, planes
  const hs = Math.max(9, Math.min(20, cam.s * 2.6));
  for (const s of game.ships) {
    const [x, y] = pathPos(s.path, Math.min(s.path.length - 1, s.k + 1.2 * sub));
    if (vis(x, y, 20) && (s.owner === me || seen(s.path[Math.floor(s.k)]))) hull(x, y, hs * 0.75, '#f3ecd9', 'rgba(10,18,24,.7)', pc[s.owner].css);
  }
  for (const bt of game.boats) {
    const [x, y] = pathPos(bt.path, Math.min(bt.path.length - 1, bt.k + (bt.spd || 1.6) * sub));
    if (!vis(x, y, 20) || (bt.att !== me && !seen(bt.path[Math.floor(bt.k)]))) continue;
    hull(x, y, hs, pc[bt.att].css, bt.att === me ? '#fff' : 'rgba(10,18,24,.85)', '#fff');
    if (cam.s >= 2.5) label(fmt(bt.troops), x, y - hs * 0.95, 10, '#fff');
  }
  for (const w of game.wships) {
    const nk = w.path ? Math.min(w.path.length - 1, w.k + 0.8 * sub) : 0;
    const [x, y] = w.path ? pathPos(w.path, nk) : [SX(w.cell), SY(w.cell)];
    if (!vis(x, y, 20) || (w.owner !== me && !seen(w.cell))) continue;
    const s2 = hs * 1.15;
    hull(x, y, s2, '#3d4852', w.owner === me ? '#fff' : pc[w.owner].css, null);
    ctx.fillStyle = pc[w.owner].css; ctx.fillRect(x - s2 * 0.22, y - s2 * 0.32, s2 * 0.44, s2 * 0.3);
    if (w.hp < 100) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - s2 * 0.5, y - s2 * 0.62, s2, 3); ctx.fillStyle = w.hp > 40 ? '#3fd394' : '#ff6a4d'; ctx.fillRect(x - s2 * 0.5, y - s2 * 0.62, s2 * w.hp / 100, 3); }
  }
  const ps = Math.max(6, Math.min(14, cam.s * 2));
  for (const pl of game.planes) {
    const u = Math.min(1, (t - pl.t0) / (pl.t1 - pl.t0));
    const x0 = SX(pl.from.cell), y0 = SY(pl.from.cell), x1 = SX(pl.to.cell), y1 = SY(pl.to.cell);
    const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(Math.PI * u) * 10;
    if (!vis(x, y, 20)) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
    ctx.fillStyle = pc[pl.owner].css; ctx.strokeStyle = pl.owner === me ? '#fff' : 'rgba(10,18,24,.8)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(ps, 0); ctx.lineTo(-ps * 0.2, ps * 0.75); ctx.lineTo(-ps * 0.1, 0); ctx.lineTo(-ps * 0.2, -ps * 0.75); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  for (const m of game.bombers) {
    const u = Math.min(1, (t - m.t0) / (m.t1 - m.t0));
    const x0 = SX(m.from), y0 = SY(m.from), x1 = SX(m.to), y1 = SY(m.to), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
    if (!vis(x, y, 30)) continue;
    const s3 = Math.max(9, Math.min(18, cam.s * 2.6));
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
    ctx.fillStyle = '#2b3138'; ctx.strokeStyle = pc[m.att].css; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s3, 0); ctx.lineTo(-s3 * 0.1, s3 * 0.95); ctx.lineTo(-s3 * 0.25, s3 * 0.2); ctx.lineTo(-s3 * 0.7, s3 * 0.45); ctx.lineTo(-s3 * 0.6, 0); ctx.lineTo(-s3 * 0.7, -s3 * 0.45); ctx.lineTo(-s3 * 0.25, -s3 * 0.2); ctx.lineTo(-s3 * 0.1, -s3 * 0.95); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,90,70,.6)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(x1, y1, 9, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  // fog of war
  if (mods.fog && phase === 'play' && fogC) { ctx.imageSmoothingEnabled = true; ctx.drawImage(fogC, cam.x, cam.y, W * cam.s, H * cam.s); ctx.imageSmoothingEnabled = false; }
  // labels
  for (let k = 1; k < P.length; k++) {
    const p = P[k];
    if (!p.alive || !p.cells) continue;
    let fs = Math.sqrt(p.cells) * cam.s * 0.2;
    if ((phase === 'spawn' && p.kind !== 'tribe') || p.human) fs = Math.max(fs, 11);
    if (fs < 9) continue;
    fs = Math.min(fs, 30);
    const x = cam.x + (p.lx + 0.5) * cam.s, y = cam.y + (p.ly + 0.5) * cam.s;
    if (!vis(x, y, 150)) continue;
    const hidden = k !== me && !seen(p.ly * W + p.lx) && !(me && game.isAlly(me, k));
    if (hidden) continue;
    const showT = game.started, col = k === me ? '#ede6ff' : '#fff', ny = showT ? y - fs * 0.48 : y;
    label(p.name, x, ny, fs, col);
    if (showT) label(fmt(p.troops), x, y + fs * 0.52, Math.max(9, fs * 0.8), col);
    if (flagOf[k] && fs >= 10) {
      ctx.font = `${fs | 0}px "Russo One",sans-serif`;
      const w = ctx.measureText(p.name).width, fh = fs * 0.7, fw = fh * 1.5;
      drawFlag(ctx, flagOf[k], x + w / 2 + 4, ny - fh / 2, fw, fh);
    }
    const ally = me && k !== me && game.isAlly(me, k), traitor = p.traitorUntil > game.tick;
    if (ally || traitor) {
      ctx.font = `${fs | 0}px "Russo One",sans-serif`;
      const w = ctx.measureText(p.name).width, r = Math.max(5, fs * 0.36), cx = x - w / 2 - r - 3;
      ctx.fillStyle = ally ? '#3fd394' : '#f5c542'; ctx.strokeStyle = 'rgba(10,18,24,.8)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, ny, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#06231a'; ctx.lineWidth = Math.max(1.5, r * 0.3); ctx.beginPath();
      if (ally) { ctx.moveTo(cx - r * 0.45, ny); ctx.lineTo(cx - r * 0.1, ny + r * 0.4); ctx.lineTo(cx + r * 0.5, ny - r * 0.4); }
      else { ctx.moveTo(cx, ny - r * 0.5); ctx.lineTo(cx, ny + r * 0.1); ctx.moveTo(cx, ny + r * 0.45); ctx.lineTo(cx, ny + r * 0.5); }
      ctx.stroke();
    }
  }
  // chat bubbles of person-like players
  for (const id in bubbles) {
    const bb = bubbles[id], p = P[id], age = now - bb.t;
    if (age > 4500 || !p) { delete bubbles[id]; continue; }
    const x = cam.x + (p.lx + 0.5) * cam.s, y = cam.y + (p.ly + 0.5) * cam.s - Math.max(18, Math.min(34, Math.sqrt(p.cells) * cam.s * 0.2)) - 10;
    if (!vis(x, y, 120) || (+id !== me && !seen(p.ly * W + p.lx))) continue;
    ctx.globalAlpha = age > 3800 ? (4500 - age) / 700 : 1;
    ctx.font = '13px "Russo One",sans-serif';
    const tw = ctx.measureText(bb.txt).width, bw = tw + 16, bh = 24, bx = x - bw / 2, by = y - bh;
    ctx.fillStyle = 'rgba(250,248,240,.96)'; ctx.strokeStyle = 'rgba(10,18,24,.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 9); ctx.moveTo(x - 5, by + bh); ctx.lineTo(x, by + bh + 6); ctx.lineTo(x + 5, by + bh); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d2329'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(bb.txt, x, by + bh / 2 + 1);
    ctx.globalAlpha = 1;
  }
  // missiles
  for (const m of game.missiles) {
    const a = Math.min(1, Math.max(0, (t - m.t0) / (m.t1 - m.t0)));
    const x1 = SX(m.to), y1 = SY(m.to);
    const pulse = 0.5 + 0.5 * Math.sin(now / 120);
    ctx.strokeStyle = `rgba(255,80,60,${0.5 + 0.4 * pulse})`; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(x1, y1, m.r * cam.s, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = m.kind === 'h' ? 'rgba(255,200,120,.85)' : 'rgba(255,255,255,.75)'; ctx.lineWidth = m.kind === 'h' ? 3 : 2;
    ctx.beginPath();
    const u0 = Math.max(0, a - 0.35);
    for (let u = u0; u <= a + 1e-6; u += 0.02) { const [x, y] = arcPt(m, u); u === u0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    const [hx, hy] = arcPt(m, a);
    ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(hx, hy, m.kind === 'h' ? 5 : 4, 0, Math.PI * 2); ctx.fill();
  }
  // explosions / intercepts
  for (let k = booms.length - 1; k >= 0; k--) {
    const b = booms[k], a = (now - b.t) / (b.small ? 600 : 1100);
    if (a >= 1) { booms.splice(k, 1); continue; }
    const x = b.x !== undefined ? b.x : SX(b.cell), y = b.y !== undefined ? b.y : SY(b.cell), R = b.small ? 14 : b.r * cam.s;
    if (a < 0.25) { ctx.fillStyle = `rgba(255,250,220,${0.9 - a * 3})`; ctx.beginPath(); ctx.arc(x, y, R * (0.6 + a * 2), 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = b.small ? `rgba(160,240,255,${1 - a})` : `rgba(255,140,60,${1 - a})`; ctx.lineWidth = 4 * (1 - a) + 1;
    ctx.beginPath(); ctx.arc(x, y, R * (0.8 + a * 0.9), 0, Math.PI * 2); ctx.stroke();
  }
  // gold popups
  for (let k = floats.length - 1; k >= 0; k--) {
    const f = floats[k], a = (now - f.t) / 1400;
    if (a >= 1) { floats.splice(k, 1); continue; }
    const x = SX(f.cell), y = SY(f.cell) - 12 - a * 26;
    if (!vis(x, y, 30)) continue;
    ctx.globalAlpha = a < 0.7 ? 1 : (1 - a) / 0.3;
    label(f.txt, x, y, f.big ? 14 : 12, '#f5c542');
    ctx.globalAlpha = 1;
  }
  // tap rings
  for (let k = fx.length - 1; k >= 0; k--) {
    const f = fx[k], a = (now - f.t) / 550;
    if (a >= 1) { fx.splice(k, 1); continue; }
    const x = cam.x + (f.x + 0.5) * cam.s, y = cam.y + (f.y + 0.5) * cam.s;
    ctx.globalAlpha = 1 - a; ctx.strokeStyle = f.c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 8 + a * 34, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
function addFloat(cell, v, big) {
  if (floats.length > 28) floats.shift();
  floats.push({ cell, txt: '+' + fmt(v), t: performance.now(), big });
}

// ---------- input ----------
const ptr = new Map();
let moved = false, downT = 0, sx0 = 0, sy0 = 0, lpTimer = 0, longFired = false;
cv.addEventListener('pointerdown', e => {
  if (phase === 'menu') return;
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
  clearTimeout(lpTimer);
  if (ptr.size === 1) {
    moved = false; longFired = false; downT = performance.now(); sx0 = e.clientX; sy0 = e.clientY;
    if (phase === 'play') lpTimer = setTimeout(() => { if (ptr.size === 1 && !moved) { longFired = true; cardAt(sx0, sy0); } }, 450);
  } else moved = true;
});
cv.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId);
  if (!p) return;
  if (ptr.size === 1) {
    if (!moved && Math.hypot(e.clientX - sx0, e.clientY - sy0) > 9) { moved = true; clearTimeout(lpTimer); }
    if (moved) { cam.x += e.clientX - p.x; cam.y += e.clientY - p.y; clampCam(); }
  } else if (ptr.size === 2) {
    const [a, b] = [...ptr.values()];
    const od = Math.hypot(a.x - b.x, a.y - b.y), omx = (a.x + b.x) / 2, omy = (a.y + b.y) / 2;
    p.x = e.clientX; p.y = e.clientY;
    const nd = Math.hypot(a.x - b.x, a.y - b.y), nmx = (a.x + b.x) / 2, nmy = (a.y + b.y) / 2;
    if (od > 0) zoomAt(nmx, nmy, nd / od);
    cam.x += nmx - omx; cam.y += nmy - omy; clampCam();
    return;
  }
  p.x = e.clientX; p.y = e.clientY;
});
function up(e) {
  clearTimeout(lpTimer);
  const tap = e.type === 'pointerup' && ptr.size === 1 && ptr.has(e.pointerId) && !moved && !longFired && performance.now() - downT < 600;
  ptr.delete(e.pointerId);
  if (tap) onTap(e.clientX, e.clientY);
}
cv.addEventListener('pointerup', up);
cv.addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); if (phase !== 'menu') zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });

const ring = (c, col) => fx.push({ x: c % W, y: (c / W) | 0, t: performance.now(), c: col });
const cellAt = (sx, sy) => { const cx = Math.floor((sx - cam.x) / cam.s), cy = Math.floor((sy - cam.y) / cam.s); return cx < 0 || cy < 0 || cx >= W || cy >= H ? -1 : cy * W + cx; };

function cardAt(sx, sy) {
  const c = cellAt(sx, sy); if (c < 0) return;
  const j = game.nearestLand(c, 3); if (j < 0) return;
  const o = game.owner[j];
  if (o > 0 && o !== game.human) { buzz(); openCard(o); }
}

function onTap(sx, sy) {
  const c = cellAt(sx, sy);
  if (c < 0) return;
  if (phase === 'spawn') {
    if (game.cfg.realStart && game.map.ci) {
      const r = game.takeCountry(c);
      if (r === 'ok') { $('bGo').disabled = false; ring(c, '#fff'); buzz(); const sp = game.map.spawns[game.players[game.human].ci]; toast(`${S.took} ${sp[LANG === 'ru' ? 2 : 3]}`, 'good'); }
      else toast(r === 'water' ? S.water : S.noCountry);
      return;
    }
    const r = game.spawnHuman(c);
    if (r === 'ok') { $('bGo').disabled = false; ring(c, '#fff'); buzz(); }
    else toast(r === 'water' ? S.water : S.taken);
    return;
  }
  if (phase !== 'play') return;
  if (paused) { toast(S.paused); return; }
  const me = game.human, h = game.players[me];
  if (!h.alive) return;
  if (mode) { doMode(c); return; }
  const hb = hitBuilding(sx, sy);
  if (hb) { openBuild(hb.id); buzz(); return; }
  closeSheets();
  const j = game.nearestLand(c, 4);
  if (j < 0) { toast(S.water); return; }
  const tgt = game.owner[j];
  if (tgt === me) { toast(S.hintB); return; }
  attackTarget(tgt, j);
}

function hitBuilding(sx, sy) {
  const me = game.human, bs = Math.max(11, Math.min(26, cam.s * 3.4)), lim = (Math.max(bs / 2 + 8, 18)) ** 2;
  let best = null, bd = lim;
  for (const b of game.blds) {
    if (!b.alive || b.owner !== me) continue;
    const d = (SX(b.cell) - sx) ** 2 + (SY(b.cell) - sy) ** 2;
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}

function attackTarget(tgt, j) {
  const me = game.human, h = game.players[me];
  const r = game.startAttack(me, tgt, h.troops * pct);
  if (r === 'ally') { toast(S.allyHit); return; }
  if (r === 'noborder') {
    const cell = j >= 0 ? j : game.players[tgt].ly * W + game.players[tgt].lx;
    if (h.rc[B.PORT] && game.sendBoat(me, cell, h.troops * pct) === 'ok') { toast(S.autoBoat); ring(cell, '#ffffff'); buzz('medium'); }
    else toast(S.noBorder);
  } else if (r !== 'none') { if (j >= 0) ring(j, '#ff6a4d'); buzz('medium'); }
}

function doMode(c) {
  const me = game.human, h = game.players[me];
  let r;
  if (mode === 'boat') {
    r = game.sendBoat(me, c, h.troops * pct);
    const msg = { noport: S.needPort, max: S.rMax, nocoast: S.rNocoast, nopath: S.rNopath };
    if (r === 'ok') { toast(S.boatSent); ring(c, '#fff'); buzz('medium'); setMode(null); } else if (msg[r]) toast(msg[r]);
    return;
  }
  if (mode === 'sab') {
    const j = game.nearestLand(c, 4), q = j >= 0 ? game.owner[j] : 0;
    if (q > 0 && q !== me) { r = game.useUlt(me, 'sab', q); if (r === 'ok') { buzz('heavy'); setMode(null); } else if (r === 'cd') toast(S.rUltCd); }
    return;
  }
  if (mode === 'nuke' && nukeKind === 'b') {
    r = game.bomb(me, c);
    const msg = { noair: S.needAir, notarget: S.rNoTarget, reload: S.rAirReload, gold: S.needGold + ' ' + fmt(game.bombCost(h)) };
    if (r === 'ok') { buzz('medium'); setMode(null); } else if (msg[r]) toast(msg[r]);
    return;
  }
  if (mode === 'nuke') {
    r = game.launch(me, c, nukeKind);
    if (r === 'ok') msAdd('nukes');
    const msg = { nosilo: S.needSilo, own: S.rOwnNuke, ally: S.rAllyNuke, disabled: S.nukesOff, reload: S.rReload, lvl: `${S.rLvl} ${E.NUKES[nukeKind].lvl}`, gold: S.needGold + ' ' + fmt(game.missileCost(h, nukeKind)) };
    if (r === 'ok') { buzz('heavy'); setMode(null); } else if (msg[r]) toast(msg[r]);
    return;
  }
  const type = B[mode.toUpperCase()];
  r = game.build(me, type, c);
  const msg = { gold: S.needGold + ' ' + fmt(game.cost(h, type)), own: S.rOwn, coast: S.rCoast, near: S.rNear };
  if (r === 'ok') { ring(c, '#f5c542'); buzz('medium'); setMode(null); } else if (msg[r]) toast(msg[r]);
}

// ---------- game UI ----------
const tst = $('toasts');
let lastInc = {}, hints = {}, bubbles = {};
function toast(msg, kind) {
  if (!msg) return;
  const last = tst.lastElementChild;
  if (last && last.dataset.msg === msg) {
    const n = (+last.dataset.n || 1) + 1;
    last.dataset.n = n; last.innerHTML = esc(msg) + `<b>×${n}</b>`;
    clearTimeout(last._t); last._t = setTimeout(() => last.remove(), 2800);
    return;
  }
  const d = document.createElement('div');
  d.dataset.msg = msg;
  d.className = 'tst box' + (kind ? ' ' + kind : '');
  d.textContent = msg;
  tst.appendChild(d);
  while (tst.children.length > 3) tst.firstChild.remove();
  d._t = setTimeout(() => d.remove(), 2800);
}
function show(id, on) { $(id).hidden = !on; }
function closeSheets() { show('bsh', false); show('dip', false); show('pcard', false); show('bcard', false); show('ush', false); cardId = 0; selB = 0; document.querySelectorAll('#acts button').forEach(b => b.classList.toggle('on', b.dataset.a === mode)); }

const ACTS = ['build', 'boat', 'nuke', 'ult', 'ally'];
const AICON = { build: 'build', boat: 'boat', nuke: 'strike', ult: 'ult', ally: 'ally' };
function buildActs() {
  $('acts').innerHTML = ACTS.map(k => `<button data-a="${k}">${svg(AICON[k])}<small>${S.act[k]}</small><em id="c_${k}"></em></button>`).join('');
}
const ULTS = ['mob', 'blitz', 'shield', 'sab'];
function renderUlt() {
  const h = game.players[game.human], left = Math.max(0, h.ultReady - game.tick);
  $('ucd').textContent = left ? `${S.ultCd} ${mmss(left / E.TPS)}` : S.ultReady;
  const html = ULTS.map(k => `<button data-u="${k}" ${left ? 'disabled' : ''}><b>${S.ultN[k]}</b><span>${S.ultD[k]}</span></button>`).join('');
  if ($('ugrid').dataset.h !== html) { $('ugrid').innerHTML = html; $('ugrid').dataset.h = html; }
}
$('ugrid').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const k = b.dataset.u;
  if (k === 'sab') { closeSheets(); setMode('sab'); return; }
  const r = game.useUlt(game.human, k);
  if (r === 'ok') { buzz('heavy'); closeSheets(); } else if (r === 'cd') toast(S.rUltCd);
});
function buildGrid() {
  const list = BUILDS.filter(k => !(mods.noNukes && (k === 'silo' || k === 'sam')));
  $('bgrid').innerHTML = list.map(k => `<button data-b="${k}">${svg(k)}<small>${S.bn[k]}</small><em id="g_${k}"></em><i>${S.bd[k]}</i></button>`).join('');
}
$('acts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !game || phase !== 'play') return;
  const k = b.dataset.a, h = game.players[game.human];
  if (!h.alive) return;
  if (k === 'build') { const open = $('bsh').hidden; setMode(null); closeSheets(); if (open) { show('bsh', true); b.classList.add('on'); renderHud(); } return; }
  if (k === 'ally') { const open = $('dip').hidden; setMode(null); closeSheets(); if (open) { dipKey = ''; show('dip', true); b.classList.add('on'); renderDip(true); } return; }
  if (k === 'ult') { const open = $('ush').hidden; setMode(null); closeSheets(); if (open) { show('ush', true); b.classList.add('on'); renderUlt(); } return; }
  closeSheets();
  if (mode === k) { setMode(null); return; }
  if (k === 'boat' && !h.rc[B.PORT]) { toast(S.needPort); return; }
  if (k === 'nuke') {
    const silo = !mods.noNukes && h.rc[B.SILO], air = h.rc[B.AIRPORT];
    if (!silo && !air) { toast(mods.noNukes ? S.needAir : S.needStrike); return; }
    if (!silo) nukeKind = 'b';
  }
  setMode(k);
});
$('bgrid').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.b, h = game.players[game.human];
  if (k === 'ws') {
    const r = game.buildWarship(game.human);
    const msg = { ok: S.wsBuilt, noport: S.needPort, max: S.rWsMax, gold: S.needGold + ' ' + fmt(game.wsCost(h)) };
    toast(msg[r] || '', r === 'ok' ? 'good' : ''); if (r === 'ok') buzz('medium');
    renderHud(); return;
  }
  const type = B[k.toUpperCase()];
  if (h.gold < game.cost(h, type)) { toast(S.needGold + ' ' + fmt(game.cost(h, type))); return; }
  closeSheets(); setMode(k);
});
document.querySelectorAll('.sheet2 .x').forEach(x => x.addEventListener('click', closeSheets));

function setMode(k) {
  mode = k;
  document.querySelectorAll('#acts button').forEach(b => b.classList.toggle('on', b.dataset.a === k || (b.dataset.a === 'build' && k && B[k.toUpperCase()])));
  if (!k) { show('place', false); return; }
  const [t, s] = k === 'sab' ? [S.ultN.sab, S.pickSab] : S.mode[k];
  const h = game.players[game.human];
  $('plT').textContent = k === 'boat' ? `${t}: ${fmt(h.troops * pct)}` : t;
  $('plS').textContent = s;
  show('nk', k === 'nuke');
  if (k === 'nuke') renderNk();
  show('place', true); show('lb', false);
}
const kindOk = k => { const h = game.players[game.human]; return k === 'b' ? h.rc[B.AIRPORT] > 0 : !mods.noNukes && game.bestLvl(B.SILO, game.human) >= E.NUKES[k].lvl; };
function renderNk() {
  const h = game.players[game.human], sl = mods.noNukes ? 0 : game.bestLvl(B.SILO, game.human);
  for (const [k, id] of [['a', 'nkA'], ['h', 'nkH'], ['m', 'nkM']]) {
    const need = E.NUKES[k].lvl;
    $(id).textContent = sl >= need ? fmt(game.missileCost(h, k)) : sl ? `${S.lvl} ${need}` : '—';
  }
  $('nkB').textContent = h.rc[B.AIRPORT] ? fmt(game.bombCost(h)) : '—';
  if (!kindOk(nukeKind)) nukeKind = kindOk('a') ? 'a' : 'b';
  document.querySelectorAll('#nk button').forEach(b => { b.classList.toggle('on', b.dataset.k === nukeKind); b.classList.toggle('lock', !kindOk(b.dataset.k)); });
  $('plT').textContent = nukeKind === 'b' ? S.bomber : S.mode.nuke[0];
}
$('nk').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.k;
  if (!kindOk(k)) { toast(k === 'b' ? S.needAir : mods.noNukes ? S.nukesOff : game.bestLvl(B.SILO, game.human) ? `${S.rLvl} ${E.NUKES[k].lvl}` : S.needSilo); return; }
  nukeKind = k; renderNk();
});
$('plX').addEventListener('click', () => setMode(null));

function setPct(v) {
  pct = v / 100;
  $('pv').textContent = v + '%';
  document.querySelectorAll('#chips button').forEach(b => b.classList.toggle('on', +b.dataset.p === v));
  if (mode === 'boat') setMode('boat');
}
$('chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPct(+b.dataset.p); });
setPct(25);

// ----- diplomacy -----
function relation(q) {
  const me = game.human, p = game.players[q], rk = game.relKind(me, q);
  if (rk && rk !== 'ally') return ['al', S.rel2[rk]];
  if (game.isAlly(me, q)) return ['al', S.rel.al + ' ' + mmss(game.allyLeft(me, q) / E.TPS)];
  if (game.atWar(me, q)) return ['war', S.rel.war];
  if (p.traitorUntil > game.tick) return ['tr', S.rel.tr];
  return ['ne', S.rel.ne];
}
function allyBtn(q) {
  const me = game.human, rk = game.relKind(me, q);
  if (rk === 'team' || rk === 'lord' || rk === 'vassal') return '';
  if (mods.noAlly || game.cfg.teams) return '';
  if (game.isAlly(me, q)) return `<button class="r" data-brk="${q}">${S.doBreak}</button>`;
  if (game.pending.some(r => r.from === q && r.to === me)) return `<button class="y" data-acc="${q}">${S.accept}</button>`;
  return `<button data-req="${q}">${S.doAlly}</button>`;
}
let dipKey = '', dipOrder = [];
const btnCache = {};
function setBtn(id, html) { if (btnCache[id] !== html) { btnCache[id] = html; const el = $(id); if (el) el.innerHTML = html; } }
function renderDip(reorder) {
  const P = game.players;
  if (reorder || !dipOrder.length) dipOrder = P.filter(p => p && !p.human && (p.kind !== 'tribe' || game.border[game.human * E.MAXP + p.id])).sort((a, b) => b.cells - a.cells).map(p => p.id);
  const list = dipOrder.filter(q => P[q].alive);
  const key = list.join(',');
  if (key !== dipKey) {
    dipKey = key;
    $('dlist').innerHTML = list.map(q => `<div class="dr" data-card="${q}"><i style="background:${pc[q].css}"></i><span>${esc(P[q].name)}<small id="dn${q}"></small></span><b class="rel" id="dr${q}"></b><span id="db${q}"></span></div>`).join('');
    for (const q of list) btnCache['db' + q] = null;
  }
  for (const q of list) {
    const p = P[q], [c, t] = relation(q), el = $('dr' + q);
    $('dn' + q).textContent = `${(p.cells / game.land * 100).toFixed(1)}% · ${fmt(p.troops)}`;
    el.className = 'rel ' + c; el.textContent = t;
    setBtn('db' + q, allyBtn(q));
  }
}
let cardKey = '';
function renderCard(force) {
  const q = cardId; if (!q) return;
  const p = game.players[q], me = game.human;
  if (!p.alive) { closeSheets(); return; }
  const ally = game.isAlly(me, q), key = String(q);
  if (force || key !== cardKey) {
    cardKey = key; btnCache.pcb = null;
    $('pcard').innerHTML = `<div class="pch"><i style="background:${pc[q].css}"></i><b>${esc(p.name)}</b><span class="rel" id="pcr"></span><button class="ghost x2" aria-label="${S.close}">✕</button></div>
    <div class="pcs"><div><b id="pc1"></b><span>${S.troopsL}</span></div><div><b id="pc2"></b><span>${S.landL}</span></div><div><b id="pc3"></b><span>${S.citiesL}</span></div><div><b id="pc4"></b><span>${S.alliesL}</span></div></div>
    <div class="pcb" id="pcb"></div>`;
  }
  const [c, t] = relation(q), r = $('pcr');
  r.className = 'rel ' + c; r.textContent = t;
  $('pc1').textContent = fmt(p.troops); $('pc2').textContent = (p.cells / game.land * 100).toFixed(1) + '%';
  $('pc3').textContent = p.bc[B.CITY]; $('pc4').textContent = game.alliesOf(q).length;
  const vas = !ally && !game.cfg.teams && !p.vassalOf && game.border[me * E.MAXP + q] ? `<button data-vas="${q}">${S.vassalB}</button>` : '';
  setBtn('pcb', (ally ? `<button data-gt="${q}">${S.giftT}</button><button data-gg="${q}">${S.giftG}</button>` : `<button class="atkb" data-atk="${q}">${S.attack} ${Math.round(pct * 100)}%</button>`) + allyBtn(q) + vas);
}
function openCard(q) { closeSheets(); setMode(null); cardId = q; show('pcard', true); renderCard(true); }

// ----- building card: upgrade / demolish -----
const BICON = { 1: 'city', 2: 'fort', 3: 'port', 4: 'silo', 5: 'factory', 6: 'sam', 7: 'airport', 8: 'crown' };
const BNAME = t => S.bn[BICON[t]];
function openBuild(id) { closeSheets(); setMode(null); selB = id; delArm = 0; show('bcard', true); renderBuild(true); }
let bKey = '';
function renderBuild(force) {
  const b = game.blds[selB - 1];
  if (!b || !b.alive || b.owner !== game.human) { if (selB) closeSheets(); return; }
  const h = game.players[game.human];
  const armed = delArm > performance.now();
  const key = [b.id, b.lvl, b.rdy, !!b.upAt, armed].join(':');
  if (force || key !== bKey) {
    bKey = key;
    const perk = S.perk[b.type];
    const cap = b.type === B.CAPITAL;
    const next = cap ? '' : b.lvl < E.MAX_LVL ? `<p class="perk nx"><small>${S.nextL} ${b.lvl + 1}</small>${perk(b.lvl + 1)}</p>` : `<p class="perk nx"><small>${S.maxLvl}</small>★★★</p>`;
    $('bcard').innerHTML = `<div class="bch">${svg(BICON[b.type])}<b>${BNAME(b.type)}</b><span class="lvp">${[1, 2, 3].map(l => `<i class="${l <= b.lvl ? 'on' : ''}"></i>`).join('')}</span><button class="ghost bx" aria-label="${S.close}">✕</button></div>
      <p class="perk"><small>${S.now} · ${S.lvl} ${b.lvl}</small>${perk(b.lvl)}</p>${next}
      <div class="chg" id="bst"></div>
      <div class="bcb" ${cap ? 'hidden' : ''}><button class="upb" id="bUp"></button><button class="delb${armed ? ' sure' : ''}" id="bDel">${armed ? S.sure : `${S.demolish} +${fmt(b.spent * 0.3)}`}</button></div>`;
  }
  const up = $('bUp');
  if (b.lvl >= E.MAX_LVL) { up.disabled = true; up.textContent = S.maxLvl; }
  else if (!b.rdy || b.upAt) { up.disabled = true; up.textContent = b.upAt ? S.upgrading : S.constructing; }
  else { const c = game.upgradeCost(b); up.disabled = h.gold < c; up.textContent = `${S.upgrade} · ${fmt(c)}`; }
  const st = $('bst');
  if (b.type === B.SAM && b.rdy) {
    const now = game.tick;
    st.innerHTML = `${S.charges}: ` + b.ch.map(t => `<i class="${t <= now ? '' : 'off'}"></i>`).join('') + ' ' + b.ch.map(t => t <= now ? '' : Math.ceil((t - now) / E.TPS) + ' ' + S.s).filter(Boolean).join(' · ');
    st.hidden = false;
  } else if (b.type === B.SILO && b.rdy && b.cd > game.tick) { st.textContent = `${S.rReload}: ${Math.ceil((b.cd - game.tick) / E.TPS)} ${S.s}`; st.hidden = false; }
  else st.hidden = true;
}
$('bcard').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  const b = game.blds[selB - 1]; if (!b) return;
  if (t.classList.contains('bx')) { closeSheets(); return; }
  if (t.id === 'bUp') {
    const r = game.upgrade(game.human, b.id);
    if (r === 'ok') { buzz('medium'); ring(b.cell, '#f5c542'); }
    else if (r === 'gold') toast(`${S.needGold} ${fmt(game.upgradeCost(b))}`);
  } else if (t.id === 'bDel') {
    if (delArm > performance.now()) {
      const v = game.demolish(game.human, b.id);
      if (v >= 0) { toast(`${S.refunded} ${fmt(v)}`); buzz('heavy'); closeSheets(); renderHud(); return; }
    } else { delArm = performance.now() + 3000; buzz(); }
  }
  renderBuild(true); renderHud();
});

function dipAction(e) {
  const b = e.target.closest('button');
  const me = game.human;
  if (!b) { const row = e.target.closest('[data-card]'); if (row) openCard(+row.dataset.card); return; }
  if (b.classList.contains('x2')) { closeSheets(); return; }
  if (b.dataset.req) {
    const q = +b.dataset.req, r = game.requestAlly(me, q), nm = game.players[q].name;
    if (r === 'traitor') toast(S.allyTraitor, 'bad'); else if (r === 'no') toast(`${nm} ${S.allyNo}`, 'bad'); else if (r === 'pending') toast(S.allyPend); else if (r === 'disabled') toast(S.allyOff);
  } else if (b.dataset.brk) game.breakAlly(me, +b.dataset.brk);
  else if (b.dataset.acc) { game.respondAlly(+b.dataset.acc, true); show('req', false); }
  else if (b.dataset.gt || b.dataset.gg) game.donate(me, +(b.dataset.gt || b.dataset.gg), b.dataset.gt ? 'troops' : 'gold', 0.25);
  else if (b.dataset.atk) { attackTarget(+b.dataset.atk, -1); closeSheets(); return; }
  else if (b.dataset.vas) {
    const q = +b.dataset.vas, r = game.requestVassal(me, q), nm = game.players[q].name;
    const msg = { no: `${nm} ${S.vassalNo}`, strong: S.vassalStrong, cooldown: S.vassalCd, noborder: S.vassalNb };
    if (msg[r]) toast(msg[r], r === 'no' ? 'bad' : '');
  }
  buzz(); renderDip(); renderCard(); renderHud();
}
$('dlist').addEventListener('click', dipAction);
$('pcard').addEventListener('click', dipAction);

let reqFrom = 0;
function showReq(from) {
  reqFrom = from;
  const p = game.players[from];
  $('reqT').innerHTML = `<i style="background:${pc[from].css}"></i><b>${esc(p.name)}</b> ${S.allyReq}`;
  show('req', true);
}
$('reqY').addEventListener('click', () => { game.respondAlly(reqFrom, true); show('req', false); buzz(); });
$('reqN').addEventListener('click', () => { game.respondAlly(reqFrom, false); show('req', false); });

$('atk').addEventListener('pointerdown', e => {
  const b = e.target.closest('.at');
  if (!b || !game) return;
  e.preventDefault();
  if (b.dataset.c) { game.cancelAttack(+b.dataset.c); buzz(); }
  else if (b.dataset.k && !paused) {
    const me = game.human, r = game.startAttack(me, +b.dataset.k, game.players[me].troops * pct);
    if (r === 'noborder') toast(S.noBorder); else if (r !== 'none') buzz('medium');
  }
  renderAtk(true);
});

let atkHtml = '';
function renderAtk(force) {
  const me = game.human, P = game.players;
  let out = '', inc = '', n = 0;
  for (const a of game.attacks) {
    if (a.done || n >= 6) continue;
    if (a.att === me) {
      const nm = a.tgt ? P[a.tgt].name : S.neutral, col = a.tgt ? pc[a.tgt].css : '#d9cf9f';
      out += `<button class="at out" data-c="${a.id}"><i style="background:${col}"></i><b class="n">${fmt(a.troops)}</b><span>${esc(nm)}</span><em>${S.cancel}</em></button>`; n++;
    } else if (a.tgt === me) {
      inc += `<button class="at in" data-k="${a.att}"><i style="background:${pc[a.att].css}"></i><b class="n">${fmt(a.troops)}</b><span>${esc(P[a.att].name)}</span><em>${S.counter}</em></button>`; n++;
    }
  }
  for (const b of game.boats) {
    if (n >= 6) break;
    if (b.att === me) { out += `<div class="at out boat">${svg('boat')}<b class="n">${fmt(b.troops)}</b><span>${esc(b.tgt ? P[b.tgt].name : S.neutral)}</span></div>`; n++; }
    else if (b.tgt === me) { inc += `<div class="at in boat">${svg('boat')}<b class="n">${fmt(b.troops)}</b><span>${esc(P[b.att].name)}</span></div>`; n++; }
  }
  const html = inc + out;
  if (force || html !== atkHtml) { $('atk').innerHTML = html; atkHtml = html; }
}

function renderHud() {
  const me = game.human, h = game.players[me];
  const max = game.maxTroops(h);
  $('tv').textContent = fmt(h.troops);
  $('tm').textContent = '/ ' + fmt(max);
  $('tg').textContent = '+' + fmt(h.alive ? game.growth(h) : 0) + '/' + S.s;
  $('tb').style.width = Math.min(100, h.troops / max * 100) + '%';
  $('gv').textContent = fmt(h.gold);
  $('gi').textContent = '+' + fmt(h.alive ? game.income(h) : 0) + '/' + S.s;
  $('sh').textContent = (game.share(me) * 100).toFixed(1) + '%';
  const alive = game.players.filter(p => p && p.alive).sort((a, b) => b.cells - a.cells);
  const rank = alive.indexOf(h) + 1;
  $('rk').textContent = rank ? '#' + rank + ' / ' + alive.length : '—';
  $('lbt').textContent = mmss(game.tick / E.TPS);
  $('pt').textContent = h.alive ? '≈' + fmt(h.troops * pct) : '';
  const myBoats = game.boats.filter(b => b.att === me).length;
  $('c_build').textContent = '';
  $('c_boat').textContent = h.rc[B.PORT] ? (E.MAX_BOATS - myBoats) + '/' + E.MAX_BOATS : '—';
  const canStrike = (!mods.noNukes && h.rc[B.SILO]) || h.rc[B.AIRPORT];
  $('c_nuke').textContent = !canStrike ? '—' : nukeKind === 'b' ? fmt(game.bombCost(h)) : fmt(game.missileCost(h, nukeKind));
  const ul = Math.max(0, h.ultReady - game.tick);
  $('c_ult').textContent = ul ? mmss(ul / E.TPS) : '★';
  $('c_ult').parentNode.classList.toggle('off', ul > 0);
  if (!$('ush').hidden) renderUlt();
  if (MS) MS.maxGold = Math.max(MS.maxGold || 0, h.gold < 1e8 ? h.gold : 0);
  const fxs = [], tk = game.tick, sec = v => Math.ceil((v - tk) / E.TPS) + ' ' + S.s;
  if (h.blitzUntil > tk) fxs.push(`<span class="g">${S.fxBlitz} · ${sec(h.blitzUntil)}</span>`);
  if (h.shieldUntil > tk) fxs.push(`<span class="c">${S.fxShield} · ${sec(h.shieldUntil)}</span>`);
  if (h.sabUntil > tk) fxs.push(`<span class="r">${S.fxSab} · ${sec(h.sabUntil)}</span>`);
  for (const p of game.players) if (p && p.alive && !p.human && p.sabUntil > tk && game.events !== null && sabBy[p.id] === me) fxs.push(`<span class="g">${S.fxSabT}: ${esc(p.name)} · ${sec(p.sabUntil)}</span>`);
  const cfg = game.cfg;
  if (cfg.goal) fxs.push(`<span class="g">${S.goalL}: ${Math.round(game.share(me) * 100)}/${Math.round(cfg.goal * 100)}%${cfg.timeLimit ? ` · ${mmss((cfg.timeLimit - tk) / E.TPS)}` : ''}</span>`);
  const fh = fxs.join('');
  if ($('fxbar').dataset.h !== fh) { $('fxbar').innerHTML = fh; $('fxbar').dataset.h = fh; }
  $('c_ally').textContent = mods.noAlly ? '—' : (game.alliesOf(me).length || '');
  $('c_boat').parentNode.classList.toggle('off', !h.rc[B.PORT]);
  $('c_nuke').parentNode.classList.toggle('off', mods.noNukes || !h.rc[B.SILO]);
  if (!$('bsh').hidden) for (const k of BUILDS) {
    const el = $('g_' + k); if (!el) continue;
    let cost, ok;
    if (k === 'ws') { cost = game.wsCost(h); ok = h.rc[B.PORT] > 0 && h.gold >= cost && game.wsCount(me) < E.MAX_WS; }
    else { cost = game.cost(h, B[k.toUpperCase()]); ok = h.gold >= cost; }
    el.textContent = fmt(cost);
    el.parentNode.classList.toggle('off', !ok);
  }
  if (!$('dip').hidden) renderDip();
  if (!$('pcard').hidden) renderCard();
  if (!$('bcard').hidden) renderBuild();
  if (!$('req').hidden && !game.pending.some(r => r.from === reqFrom && r.to === me)) show('req', false);
  if (!$('lb').hidden) {
    let rows = alive.slice(0, 8);
    if (h.alive && rank > 8) rows = rows.slice(0, 7).concat([h]);
    $('lbl').innerHTML = rows.map(p => `<div class="lr${p.human ? ' me' : game.isAlly(me, p.id) ? ' al' : ''}"><em>${alive.indexOf(p) + 1}</em><i style="background:${pc[p.id].css}"></i><span>${p.team ? `[${p.team}] ` : ''}${esc(p.name)}${p.vassalOf ? ' ♙' : ''}</span><em>${(p.cells / game.land * 100).toFixed(1)}%</em></div>`).join('');
  }
  renderAtk(false);
}

function handleEvents() {
  const me = game.human, P = game.players, now = performance.now();
  let recolor = false;
  for (const ev of game.events) {
    const nm = id => P[id] ? P[id].name : '';
    switch (ev.t) {
      case 'inc': case 'boatInc':
        if (!lastInc[ev.from] || now - lastInc[ev.from] > 8000) { toast(`${nm(ev.from)} ${ev.t === 'inc' ? S.attacksYou : S.boatInc}`, 'bad'); buzz('heavy'); }
        lastInc[ev.from] = now; break;
      case 'nukeInc': toast(`${nm(ev.from)} ${ev.kind === 'h' ? S.hInc : S.nukeInc}`, 'bad'); buzz('heavy'); break;
      case 'boom': booms.push({ cell: ev.cell, r: ev.r, t: now }); if (ev.hitHuman || ev.att === me) buzz('heavy'); break;
      case 'icpt': if (ev.bomber) {
        const m = ev.m, u = (m.ti - m.t0) / (m.t1 - m.t0);
        booms.push({ x: SX(m.from) + (SX(m.to) - SX(m.from)) * u, y: SY(m.from) + (SY(m.to) - SY(m.from)) * u, small: true, t: now });
        if (ev.by === me) { toast(S.icptBomb, 'good'); msAdd('icpt'); } else if (m.att === me) toast(S.icptBombThem, 'bad');
        break;
      } else if (ev.by === me) msAdd('icpt');
      // falls through
      case 'icptM': { const [x, y] = arcPt(ev.m, (ev.m.ti - ev.m.t0) / (ev.m.t1 - ev.m.t0)); booms.push({ x, y, small: true, t: now }); if (ev.by === me) toast(S.icptYou, 'good'); else if (ev.m.att === me) toast(S.icptThem, 'bad'); break; }
      case 'repelled': toast(S.repelled, 'bad'); break;
      case 'bcap': if (ev.to === me) toast(`${S.capYou} ${S.bname[ev.type]}`, 'good'); else toast(`${nm(ev.to)} ${S.capThem} ${S.bname[ev.type]}`, 'bad'); break;
      case 'built': ring(ev.cell, '#f5c542'); msAdd('built'); break;
      case 'bombInc': toast(`${nm(ev.from)} ${S.bombInc}`, 'bad'); buzz('heavy'); break;
      case 'bombed': booms.push({ cell: ev.cell, small: true, t: now }); if (ev.att === me) { toast(`${S.bombed} ${S.bname[ev.type]}`, 'good'); msAdd('bombs'); } else if (ev.owner === me) toast(`${S.bombedYou} ${S.bname[ev.type]}`, 'bad'); break;
      case 'ult': if (ev.pid === me) { toast(`${S.ultYou} ${S.ultN[ev.type]}`, 'good'); msAdd('ults'); if (ev.type === 'sab') sabBy[ev.target] = me; } else if (ev.type === 'sab' && ev.target === me) { toast(`${nm(ev.pid)}: ${S.ultN.sab}!`, 'bad'); buzz('heavy'); } else if (P[me].alive && game.border[me * E.MAXP + ev.pid]) toast(`${nm(ev.pid)} ${S.ultUsed} ${S.ultN[ev.type]}`); break;
      case 'capital': recolor = true;
        if (ev.from === me) { toast(S.capYouLost, 'bad'); buzz('heavy'); }
        else if (ev.to === me) { toast(`${S.capYouTook} ${nm(ev.from)}${game.cfg.crystal ? ' — ' + S.crystalFall : ''}`, 'good'); buzz('heavy'); msAdd('capitals'); }
        else if (P[me].alive && game.cfg.crystal) toast(`${S.capFall} ${nm(ev.from)} — ${S.crystalFall}`);
        break;
      case 'vassal': recolor = true; if (ev.lord === me) { toast(`${nm(ev.v)} ${S.vassalOk}`, 'good'); buzz('medium'); msAdd('vassals'); } else if (P[me].alive) toast(`${nm(ev.v)} ${S.vassalOther} ${nm(ev.lord)}`); break;
      case 'rebel': recolor = true; toast(ev.lord === me ? `${nm(ev.id)} ${S.rebelYou}` : `${nm(ev.id)} ${S.rebel}`, ev.lord === me ? 'bad' : ''); break;
      case 'upgraded': ring(ev.cell, '#f5c542'); msAdd('upgrades'); toast(`${S.upgraded} ${BNAME(ev.type)} · ${S.lvl} ${ev.lvl}`, 'good'); break;
      case 'pay': addFloat(ev.cell, ev.v, true); break;
      case 'allyReq': if (ev.from && P[ev.from].alive) { showReq(ev.from); buzz('medium'); } break;
      case 'ally': recolor = true; if (ev.a === me || ev.b === me) { toast(`${S.allyOk} ${nm(ev.a === me ? ev.b : ev.a)}`, 'good'); buzz('medium'); } break;
      case 'betray': recolor = true; if (ev.other === me) { toast(`${nm(ev.by)} ${S.betrayYou}`, 'bad'); buzz('heavy'); } else if (ev.by === me) toast(S.betrayed, 'bad'); else if (P[me].alive) toast(`${nm(ev.by)} ${S.betrayOther} ${nm(ev.other)}`); break;
      case 'allyRenew': toast(`${S.allyRenew} ${nm(ev.other)}`, 'good'); break;
      case 'allyEnd': recolor = true; toast(`${S.allyEnd} ${nm(ev.other)}`); break;
      case 'gift': if (ev.to === me) toast(`${nm(ev.from)} ${S.giftIn} ${fmt(ev.v)} ${ev.kind === 'troops' ? S.troopsW : S.goldW}`, 'good'); else toast(`${S.giftOut}: ${fmt(ev.v)} ${ev.kind === 'troops' ? S.troopsW : S.goldW}`, 'good'); break;
      case 'sunk': if (ev.owner === me) toast(S.sunkYou, 'bad'); else if (ev.by === me) toast(S.sunkThem, 'good'); if (ev.owner === me || ev.by === me) booms.push({ cell: ev.cell, small: true, t: now }); break;
      case 'trcap': if (ev.owner === me) toast(S.trcapYou, 'bad'); else if (ev.by === me) toast(`${S.trcapThem} +${fmt(ev.v)}`, 'good'); break;
      case 'elim':
        recolor = true;
        if (ev.id === me) break;
        if (ev.by === me) { toast(`${S.youKilled}: ${nm(ev.id)}`, 'good'); buzz('heavy'); msAdd('kills'); }
        else if (P[me].alive && P[ev.id].kind !== 'tribe') toast(`${nm(ev.id)} ${S.fell}`);
        break;
      case 'say': { const L = S.chat[ev.kind]; if (!L) break; const txt = L[Math.floor(Math.random() * L.length)]; bubbles[ev.id] = { txt, t: now }; toast(`${nm(ev.id)}: ${txt}`, 'chat'); break; }
      case 'quit': if (P[me].alive) toast(`${nm(ev.id)} ${S.quitT}`); break;
      case 'end': showEnd(ev.r); break;
    }
  }
  game.events.length = 0;
  if (recolor) repaintAll();
  // passive income popups over your income buildings, every 5 s
  if (game.tick % 50 === 0 && game.tick !== lastPassive) {
    lastPassive = game.tick;
    for (const b of game.blds) if (b.alive && b.rdy && b.owner === me && E.LV.inc[b.type][b.lvl]) addFloat(b.cell, E.LV.inc[b.type][b.lvl] * 5 * game.cfg.goldMul, false);
  }
  if (game.tick >= 150 && !hints[2]) { hints[2] = 1; toast(S.hint2); }
  if (game.tick >= 450 && !hints[3]) { hints[3] = 1; toast(S.hint3); }
  if (!hints[4] && game.blds.some(b => b.alive && b.rdy && b.owner === me && b.type !== B.CAPITAL)) { hints[4] = 1; toast(S.hintB); }
  if (game.tick >= 900 && !hints[5]) { hints[5] = 1; toast(S.hintOil); }
  if (MS) MS.peak = Math.max(MS.peak || 0, game.share(me));
}
let lastPassive = -1, sabBy = {};

function showEnd(r) {
  if (endShown) return;
  endShown = true; paused = true; setMode(null); closeSheets();
  const h = game.players[game.human], t = game.tick / E.TPS, st = store.get();
  st.games = (st.games || 0) + 1;
  if (r === 'win') { st.wins = (st.wins || 0) + 1; if (!st.best || t < st.best) st.best = t; st.tokens = (st.tokens || 0) + 2; }
  store.set(st);
  const eT = $('eT');
  eT.textContent = r === 'win' ? S.win : S.lose;
  eT.className = r === 'win' ? 'w' : 'l';
  $('eTm').textContent = mmss(t);
  $('ePk').textContent = Math.round(h.peak * 100) + '%';
  $('eK').textContent = h.kills;
  $('eRw').textContent = S.reward; show('eRw', r === 'win');
  metaEnd(r);
  $('bCont').textContent = r === 'win' ? S.cont : S.watch;
  $('end').hidden = false;
  buzz('heavy');
}
