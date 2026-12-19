'use strict';
/* =====================================================================
   PURR TYCOON - Idle Clicker for Telegram Mini Apps
   Sections: CONFIG · I18N · STATE/SAVE · AUDIO · ECONOMY · UI · EVENTS
   ===================================================================== */

/* ============================ CONFIG ============================ */
const SAVE_KEY = 'purr_save_v1', BAK_KEY = 'purr_save_bak';
const GROWTH = 1.15;      // building price growth (Cookie Clicker formula)
const NIP_MULT = 7, NIP_SECONDS = 60, NIP_BASE_PRICE = 10; // Catnip: x7 for 60s, 10/20/40... diamonds, resets daily
const WAVE_FIRST_CPS = 3, WAVE_GROWTH = 4;   // coin shower every x4 of your production per second: 3, 12, 48, 192... (was x2)
const WAVE_COIN_CLICKS = 10, WAVE_COIN_SECONDS = 15; // each flying coin = 10 taps + 15 s of your production (was 45 s)
const OFFLINE_MAX_H = 2, OFFLINE_RATE = 0.25;
const HALO_DIV = 1e10, HALO_BONUS = 0.04, HALO_PER_ORDER = 10; // Ascension: 10 halos per x10 of all-time coins above 1e10, each halo = +4% production & taps forever (log scale: the old cbrt formula exploded in a 100-cat game)
const PILE_CAP = 36;                       // pyramid: 8+7+6+5+4+3+2+1 items max per building
const MEOW = true;                         // set false to remove the meow sound
const PAW_SH = '<path d="M12 12.5c-3.3 0-6 2.4-6 5 0 1.8 1.5 2.9 3.3 2.9 1 0 1.8-.5 2.7-.5s1.7.5 2.7.5c1.8 0 3.3-1.1 3.3-2.9 0-2.6-2.7-5-6-5z"/><ellipse cx="5.2" cy="9.8" rx="2.1" ry="2.8"/><ellipse cx="9.4" cy="5.8" rx="2.1" ry="2.9"/><ellipse cx="14.6" cy="5.8" rx="2.1" ry="2.9"/><ellipse cx="18.8" cy="9.8" rx="2.1" ry="2.8"/>';
const PAW = '<svg viewBox="0 0 24 24">' + PAW_SH + '</svg>';                    // single paw engraved on the coin
const PC = '<i class="pc">' + PAW + '</i>';                                       // gold coin with rim
const GOLD_PAW = '<svg viewBox="0 0 24 24"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".5" stop-color="#ffc93d"/><stop offset="1" stop-color="#d98a00"/></linearGradient></defs><g fill="url(#gg)" stroke="#b86a00" stroke-width=".6">' + PAW_SH + '</g></svg>';
const FUR_PAW = '<svg viewBox="0 0 32 32"><g fill="#f4dcc0" stroke="#d9b48a" stroke-width="1"><ellipse cx="16" cy="20" rx="10" ry="9"/><ellipse cx="7" cy="12" rx="4" ry="5.2"/><ellipse cx="13" cy="7.5" rx="3.8" ry="5.2"/><ellipse cx="19.5" cy="7.5" rx="3.8" ry="5.2"/><ellipse cx="25.5" cy="12" rx="4" ry="5.2"/></g><g fill="#ff8fb1"><path d="M16 15c-3.4 0-6 2.4-6 5 0 1.8 1.4 2.8 3.2 2.8 1 0 1.8-.6 2.8-.6s1.8.6 2.8.6c1.8 0 3.2-1 3.2-2.8 0-2.6-2.6-5-6-5z"/><ellipse cx="7" cy="12.5" rx="2" ry="2.6"/><ellipse cx="13" cy="8" rx="1.9" ry="2.6"/><ellipse cx="19.5" cy="8" rx="1.9" ry="2.6"/><ellipse cx="25.5" cy="12.5" rx="2" ry="2.6"/></g><path d="M4 20l-3 1 3 1M28 20l3 1-3 1M9 28l-1 3 2-1M23 28l1 3-2-1M16 29.5v2.5" stroke="#d9b48a" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>';
const LITTER = '<svg viewBox="0 0 32 24"><path d="M3 11h26l-2.5 11h-21z" fill="#6c8cff"/><rect x="2" y="8" width="28" height="4" rx="2" fill="#9db2ff"/><path d="M5 8q4-6 8-3t8-1 6 4z" fill="#f1d9a5"/><circle cx="10" cy="7" r="1.3" fill="#c9a96a"/><circle cx="21" cy="6.5" r="1.3" fill="#c9a96a"/><circle cx="16" cy="5.5" r="1" fill="#c9a96a"/></svg>';
const HALO = '<svg class="hsvg" viewBox="0 0 32 32"><ellipse cx="16" cy="4.5" rx="7.5" ry="2.5" fill="none" stroke="#ffd45e" stroke-width="2"/><polygon points="6,15 7,7 14,11.5" fill="#f6f0ff"/><polygon points="26,15 25,7 18,11.5" fill="#f6f0ff"/><polygon points="8,13.5 8.5,9.5 12,11.8" fill="#ffb3c1"/><polygon points="24,13.5 23.5,9.5 20,11.8" fill="#ffb3c1"/><ellipse cx="16" cy="20" rx="11" ry="9.5" fill="#f6f0ff"/><path d="M10.5 19q2-3 4 0M17.5 19q2-3 4 0" stroke="#3d2547" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M15 22.5h2l-1 1.3z" fill="#ff6f9c"/><path d="M16 23.8q-1.6 2-3 .6M16 23.8q1.6 2 3 .6" stroke="#3d2547" stroke-width="1" fill="none" stroke-linecap="round"/></svg>'; // angel cat (Heaven)
const PARROT = '<svg class="parrot-svg" viewBox="0 0 435 595"><path fill="currentColor" d="M294.0 5.0Q290.0 4.0 281.0 4.0Q272.0 4.0 267.0 5.5Q262.0 7.0 258.5 9.0Q255.0 11.0 254.0 12.5Q253.0 14.0 249.0 15.5Q245.0 17.0 239.5 21.5Q234.0 26.0 230.0 34.0Q226.0 42.0 225.0 51.0Q224.0 60.0 225.5 66.5Q227.0 73.0 233.5 80.5Q240.0 88.0 245.0 90.0Q250.0 92.0 250.5 91.0Q251.0 90.0 248.5 88.0Q246.0 86.0 244.0 82.5Q242.0 79.0 242.0 74.5Q242.0 70.0 243.5 69.0Q245.0 68.0 247.5 73.0Q250.0 78.0 253.0 79.5Q256.0 81.0 259.5 81.0Q263.0 81.0 266.5 84.5Q270.0 88.0 271.0 90.0Q272.0 92.0 272.0 95.5Q272.0 99.0 268.5 104.5Q265.0 110.0 252.5 116.0Q240.0 122.0 232.5 128.0Q225.0 134.0 221.5 139.0Q218.0 144.0 218.0 145.0Q218.0 146.0 214.0 150.0Q210.0 154.0 206.5 159.5Q203.0 165.0 197.5 176.5Q192.0 188.0 192.0 191.5Q192.0 195.0 187.5 206.5Q183.0 218.0 183.0 222.5Q183.0 227.0 179.5 236.0Q176.0 245.0 175.0 253.0Q174.0 261.0 174.5 269.5Q175.0 278.0 173.5 285.5Q172.0 293.0 172.0 303.0Q172.0 313.0 171.0 314.0Q170.0 315.0 162.0 316.0Q154.0 317.0 145.5 320.5Q137.0 324.0 133.5 324.5Q130.0 325.0 116.5 330.5Q103.0 336.0 98.0 339.0Q93.0 342.0 90.0 342.5Q87.0 343.0 86.5 340.5Q86.0 338.0 93.5 319.5Q101.0 301.0 104.0 291.0Q107.0 281.0 108.5 264.5Q110.0 248.0 108.0 247.5Q106.0 247.0 102.0 250.5Q98.0 254.0 95.5 259.0Q93.0 264.0 92.5 267.0Q92.0 270.0 91.0 271.0Q90.0 272.0 88.5 271.5Q87.0 271.0 87.0 266.0Q87.0 261.0 85.5 260.0Q84.0 259.0 80.5 258.5Q77.0 258.0 74.0 262.0Q71.0 266.0 69.0 266.0Q67.0 266.0 66.5 264.5Q66.0 263.0 67.5 259.5Q69.0 256.0 65.0 254.0Q61.0 252.0 58.0 252.5Q55.0 253.0 53.5 257.0Q52.0 261.0 50.5 261.5Q49.0 262.0 48.5 257.5Q48.0 253.0 50.5 242.0Q53.0 231.0 53.0 224.5Q53.0 218.0 51.5 218.5Q50.0 219.0 49.0 218.0Q48.0 217.0 48.5 206.0Q49.0 195.0 48.0 193.5Q47.0 192.0 45.5 193.5Q44.0 195.0 43.0 206.0Q42.0 217.0 40.0 223.5Q38.0 230.0 37.5 235.5Q37.0 241.0 35.0 245.5Q33.0 250.0 33.0 252.0Q33.0 254.0 29.5 264.5Q26.0 275.0 23.0 280.5Q20.0 286.0 20.0 289.5Q20.0 293.0 16.0 301.5Q12.0 310.0 11.0 315.0Q10.0 320.0 7.0 327.5Q4.0 335.0 4.0 423.0Q4.0 511.0 6.0 509.5Q8.0 508.0 16.5 494.5Q25.0 481.0 26.0 477.5Q27.0 474.0 30.0 469.5Q33.0 465.0 33.5 461.5Q34.0 458.0 36.0 453.5Q38.0 449.0 43.5 439.5Q49.0 430.0 53.0 421.0Q57.0 412.0 58.0 408.0Q59.0 404.0 66.5 389.5Q74.0 375.0 80.0 373.0Q86.0 371.0 109.0 359.0Q132.0 347.0 137.5 345.0Q143.0 343.0 155.0 340.5Q167.0 338.0 170.0 338.5Q173.0 339.0 172.5 355.0Q172.0 371.0 173.0 372.0Q174.0 373.0 175.5 373.0Q177.0 373.0 179.5 369.0Q182.0 365.0 183.0 359.5Q184.0 354.0 187.0 346.0Q190.0 338.0 192.0 337.0Q194.0 336.0 197.0 337.0Q200.0 338.0 198.0 344.5Q196.0 351.0 193.5 368.0Q191.0 385.0 186.5 396.5Q182.0 408.0 182.0 409.5Q182.0 411.0 183.0 411.0Q184.0 411.0 187.0 406.0Q190.0 401.0 190.5 401.5Q191.0 402.0 189.5 411.0Q188.0 420.0 185.0 428.5Q182.0 437.0 180.0 447.0Q178.0 457.0 161.0 501.0Q144.0 545.0 137.0 557.0Q130.0 569.0 129.0 569.5Q128.0 570.0 123.5 577.0Q119.0 584.0 119.0 585.0Q119.0 586.0 122.5 587.5Q126.0 589.0 130.0 586.5Q134.0 584.0 138.5 577.0Q143.0 570.0 144.0 569.5Q145.0 569.0 151.5 557.0Q158.0 545.0 159.0 544.5Q160.0 544.0 160.5 544.5Q161.0 545.0 154.0 559.0Q147.0 573.0 143.0 578.5Q139.0 584.0 138.5 586.5Q138.0 589.0 141.0 590.0Q144.0 591.0 147.5 588.0Q151.0 585.0 161.0 568.5Q171.0 552.0 177.5 537.5Q184.0 523.0 185.0 522.5Q186.0 522.0 186.0 524.5Q186.0 527.0 183.5 532.0Q181.0 537.0 179.5 543.5Q178.0 550.0 179.5 550.0Q181.0 550.0 190.5 534.5Q200.0 519.0 201.5 514.0Q203.0 509.0 206.5 502.5Q210.0 496.0 213.5 485.5Q217.0 475.0 223.0 462.0Q229.0 449.0 229.0 447.5Q229.0 446.0 230.0 445.5Q231.0 445.0 231.5 447.5Q232.0 450.0 227.5 467.0Q223.0 484.0 220.0 493.0Q217.0 502.0 214.0 508.0Q211.0 514.0 210.5 517.5Q210.0 521.0 211.5 519.0Q213.0 517.0 222.0 499.0Q231.0 481.0 238.5 456.0Q246.0 431.0 247.0 430.0Q248.0 429.0 248.5 429.5Q249.0 430.0 248.5 434.5Q248.0 439.0 247.0 440.5Q246.0 442.0 246.0 443.0Q246.0 444.0 247.0 444.5Q248.0 445.0 252.0 434.5Q256.0 424.0 262.5 396.5Q269.0 369.0 270.5 351.5Q272.0 334.0 273.0 333.5Q274.0 333.0 273.0 332.0Q272.0 331.0 272.0 329.5Q272.0 328.0 275.0 327.0Q278.0 326.0 280.5 329.0Q283.0 332.0 285.0 332.5Q287.0 333.0 287.5 336.5Q288.0 340.0 289.5 338.0Q291.0 336.0 290.5 332.5Q290.0 329.0 291.0 328.0Q292.0 327.0 294.0 327.5Q296.0 328.0 296.0 331.0Q296.0 334.0 297.5 333.0Q299.0 332.0 299.0 328.5Q299.0 325.0 298.0 324.0Q297.0 323.0 297.0 321.0Q297.0 319.0 298.5 318.0Q300.0 317.0 304.0 316.0Q308.0 315.0 310.0 317.5Q312.0 320.0 312.0 322.0Q312.0 324.0 311.0 325.5Q310.0 327.0 312.5 325.5Q315.0 324.0 316.5 321.0Q318.0 318.0 321.5 319.5Q325.0 321.0 325.0 323.5Q325.0 326.0 326.5 324.5Q328.0 323.0 327.5 315.0Q327.0 307.0 328.0 306.0Q329.0 305.0 333.0 304.0Q337.0 303.0 344.5 299.0Q352.0 295.0 359.5 293.5Q367.0 292.0 371.0 290.0Q375.0 288.0 401.5 283.5Q428.0 279.0 429.5 277.0Q431.0 275.0 431.0 273.0Q431.0 271.0 429.5 268.5Q428.0 266.0 424.5 265.0Q421.0 264.0 414.0 264.0Q407.0 264.0 379.5 271.0Q352.0 278.0 350.5 279.0Q349.0 280.0 340.5 282.0Q332.0 284.0 326.0 287.0Q320.0 290.0 316.5 290.0Q313.0 290.0 312.0 289.0Q311.0 288.0 316.0 276.0Q321.0 264.0 322.0 257.5Q323.0 251.0 333.0 241.5Q343.0 232.0 348.0 226.0Q353.0 220.0 361.0 206.0Q369.0 192.0 372.5 180.5Q376.0 169.0 376.5 160.0Q377.0 151.0 376.0 148.0Q375.0 145.0 373.5 143.5Q372.0 142.0 370.5 143.0Q369.0 144.0 367.5 143.0Q366.0 142.0 366.0 138.0Q366.0 134.0 364.5 129.5Q363.0 125.0 362.5 120.0Q362.0 115.0 358.0 110.0Q354.0 105.0 348.5 96.0Q343.0 87.0 343.0 77.5Q343.0 68.0 342.0 65.5Q341.0 63.0 341.0 57.0Q341.0 51.0 336.0 39.0Q331.0 27.0 324.5 21.0Q318.0 15.0 308.0 10.5Q298.0 6.0 294.0 5.0Z"/></svg>'; // brand logo (traced from the original silhouette)
const MOUSE = '<svg viewBox="-9 0 49 28" overflow="visible"><path d="M6 22C-1 25-6 19-2 15C0 13 3 14 2.5 17" stroke="#3b82e6" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="23" cy="9" r="5.5" fill="#8cc4ff"/><circle cx="23" cy="9" r="3.2" fill="#ff9fc0"/><circle cx="16" cy="8" r="5" fill="#8cc4ff"/><circle cx="16" cy="8" r="2.9" fill="#ff9fc0"/><path d="M4 22C4 11 20 7 29 12C34 14 38 18 37 21C36 25 27 26 17 26C9 26 4 25 4 22Z" fill="#4a9bff"/><path d="M9 23C14 25 26 25 33 22" stroke="#8cc4ff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="30" cy="15" r="1.7" fill="#1b2a5a"/><circle cx="29.5" cy="14.4" r=".6" fill="#fff"/><circle cx="37" cy="19.5" r="2.1" fill="#ff7a9c"/><path d="M35 21l5 1M35 22l5 3M35 18l4-2" stroke="#e8f2ff" stroke-width=".8" stroke-linecap="round"/></svg>';   // blue toy mouse
const COMBO_MAX = 50, CRIT_CHANCE = 0.05, CRIT_MULT = 5, GOLD_MAX = 20; // tap fun: combo (+1%/step), crits, Golden Paws cap         // paw-coin icon

// 100 cats: #1-#10 hand-designed, #11-#100 generated from fur/ears/marks/accessories (no image files = tiny download, fast in Telegram)
const HAND = [
  ['Tiberio', '#8f877b', { custom: 'tiberio' }], ['Luna', '#cfd8e6', { ear: 'p', acc: 'bow', eye: '#3b6fd4' }],
  ['Tigger', '#ffb067', { ear: 'p', mark: 'stripe', mc: '#e07b24', acc: 'scarf', eye: '#2f8f4e' }], ['Shadow', '#6f6a85', { ear: 't', acc: 'glasses', eye: '#ffd23f' }],
  ['Cleo', '#f5efe6', { ear: 'p', mark: 'mask', mc: '#8a6a5a', acc: 'flower', eye: '#2aa6d4' }], ['Ginger', '#ff9f5a', { ear: 'r', mark: 'stripe', mc: '#d9661a', acc: 'bandana', fluff: 1 }],
  ['Oreo', '#f4f4f4', { ear: 'p', mark: 'patch', mc: '#2b2433', acc: 'phones', eye: '#58b8ff' }], ['Pumpkin', '#ffc04d', { ear: 'r', mark: 'spots', mc: '#e08a00', acc: 'witch', fat: 50, eye: '#6b3a00' }],
  ['Nova', '#b9a6ff', { ear: 't', mark: 'spots', mc: '#ffffff', acc: 'wiz', eye: '#ff6f9c' }], ['Sir Whiskers', '#ffe27a', { ear: 'p', mark: 'stripe', mc: '#e5a400', acc: 'crown', fluff: 1, fat: 48 }]
];
const NAMES = ('Bean,Pixel,Biscuit,Waffles,Noodle,Pickles,Mittens,Peanut,Cookie,Muffin,Pepper,Maple,Sushi,Taco,Bubbles,Cupcake,Tofu,Mango,Olive,Rocket,Zigzag,Smokey,Cinnamon,Pancake,Marshmallow,Coco,Jelly,Fudge,Toffee,Nugget,' +
  'Pudding,Ziggy,Bandit,Sprinkles,Clover,Willow,Hazel,Fiona,Gizmo,Simba,Nala,Felix,Salem,Churro,Boba,Mocha,Latte,Matcha,Wasabi,Ramen,Pretzel,Cheddar,Brie,Gouda,Pesto,Basil,Saffron,Twinkle,Comet,Aurora,Eclipse,Galaxy,' +
  'Orion,Stella,Sirius,Cosmo,Zephyr,Blizzard,Frost,Storm,Ember,Blaze,Ivy,Fern,Moss,Pebble,River,Sage,Echo,Jinx,Mystic,Ghost,Phantom,Midnight,Onyx,Ruby,Opal,Jade,Pearl,Topaz,Amber,Duchess,Baron,Admiral,Professor Purr,Queen Bean').split(',');
const PAL = ['#ffd8a8', '#cfd8e6', '#ffb067', '#f5efe6', '#ff9f5a', '#f4f4f4', '#ffc04d', '#b9a6ff', '#ffe27a', '#ffc2d4', '#a8e6cf', '#9bd1ff', '#e8c9a0', '#c7b299', '#8fa3bf', '#ffb3a7', '#d4a5ff', '#b5ead7', '#ffdac1', '#e2f0cb', '#a0c4ff', '#fdffb6', '#caffbf', '#6f6a85', '#5a5478'];
const MC = ['#3d2547', '#8a6a5a', '#e07b24', '#2b2433', '#7a5cff', '#d9661a', '#b8416a', '#2f8f4e'];
const EYES = ['#3b6fd4', '#2f8f4e', '#ffd23f', '#2aa6d4', '#ff6f9c', '#58b8ff', '#ff9f1c', '#b388ff'];
const EARS = ['p', 'r', 't'], MARKS = ['none', 'stripe', 'patch', 'mask', 'spots'];
const ACCS = ['bell', 'bow', 'scarf', 'glasses', 'flower', 'bandana', 'phones', 'witch', 'wiz', 'tie', 'shades', 'party', 'halo', 'none'];
// Economy ladder: cat 1 uses Cookie Clicker's tiers (15 -> 130,000). Every next building (tier) costs/produces more than the previous one,
// so cat 2's Food always sits above cat 1's Accessory. Production grows by q per tier, payback time (cost/production) by g per tier. Tuned with a simulation.
const TIER = { QINF: 2.7, QA: 3.0, QT: 12, GA: 0.10, GT: 10, GINF: 0.03, LAM: 8 }; // LAM: a cat costs 8x the previous cat's Accessory. GINF/GA: how fast payback time grows per building
const BASE_COST = [15, 100, 1100, 12000, 130000], BASE_CPS = [0.1, 1, 8, 47, 260], tierCost = [], tierCps = []; let tp = 260, tau = 500;
for (let T = 0; T < 500; T++) {
  if (T < 5) { tierCost.push(BASE_COST[T]); tierCps.push(BASE_CPS[T]); }
  else { tp *= TIER.QINF + TIER.QA * Math.exp(-(T - 5) / TIER.QT); tau *= 1 + TIER.GA * Math.exp(-(T - 5) / TIER.GT) + TIER.GINF; tierCps.push(tp); tierCost.push(tp * tau); }
}
const CATS = Array.from({ length: 100 }, (_, i) => {
  const h = HAND[i];
  const o = h ? h[2] : { ear: EARS[(i * 5 + 1) % 3], mark: MARKS[(i * 3 + 2) % 5], mc: MC[(i * 11) % MC.length], acc: ACCS[(i * 7 + (i / 10 | 0)) % ACCS.length], eye: EYES[(i * 13) % EYES.length],
    fluff: i % 4 === 1 ? 1 : 0, fat: 38 + (i % 5) * 3, aura: i >= 20, wings: i >= 60 };
  if (!h && i % 10 === 9) { o.acc = 'crown'; o.aura = 1; } // every 10th cat is a milestone cat
  return { name: h ? h[0] : (i === 99 ? 'Queen Bean' : NAMES[i - 10] || 'Cat ' + (i + 1)), fur: h ? h[1] : PAL[(i * 7 + 3) % PAL.length], o, cost: tierCost.slice(5 * i, 5 * i + 5), cps: tierCps.slice(5 * i, 5 * i + 5), price: i ? Math.round(TIER.LAM * tierCost[5 * i - 1]) : 0 };
});

// Same 5 buildings for every cat. cost = base cost, cps = base coins/sec
const BUILDINGS = [
  { k: 'food', e: '🐟', cost: 15, cps: 0.1 }, { k: 'treat', e: '🍪', cost: 100, cps: 1 },
  { k: 'toy', e: '🧶', cost: 1100, cps: 8 }, { k: 'litter', e: LITTER, cost: 12000, cps: 47 },
  { k: 'accessory', e: '🎀', cost: 130000, cps: 260 }
];

/* ============================ I18N ============================ */
// To add a language: copy the 'en' block, translate it, and add it to LANG_NAMES.
const LANG_NAMES = { en: 'English', es: 'Español' };
const I18N = {
  en: { coin: 'Coin', coins: 'Coins', perSec: '/s', lvl: 'Lv', nextWave: 'Next coin shower: {v}', shop: 'Shop', upgrades: 'Upgrades', play: 'Minigames', settings: 'Settings',
    food: 'Food', treat: 'Treat', toy: 'Toy', litter: 'Litter', accessory: 'Accessory', owned: 'Owned', each: 'each', buy: 'Buy',
    nextCat: 'Next cat', allCats: 'All cats unlocked! 😻', needPrev: 'Unlock the previous cat first!', nipLock: 'Catnip is on! You can switch cats when it ends.', newCat: 'New cat unlocked: {n}!',
    waveStart: 'Coin shower! Catch them all!', waveAll: 'Perfect! +{v} Coins', waveSome: 'Caught {c}/{n}: +{v} Coins', waveNone: 'Missed them all...',
    upgDesc: '+1% {b} production (all cats)', upgLvl: 'Level', catnip: 'Catnip', catnipDesc: 'x7 production and taps for 60s', active: 'Active',
    soon: 'Mini-games coming soon!', soonDesc: 'Win 💎 to buy Catnip.', language: 'Language', sound: 'Sound', backup: 'Backup',
    expFile: 'Download backup', expCopy: 'Copy code', impBtn: 'Restore from code', impFile: 'Restore from file', pasteHere: 'Paste backup code here',
    restored: 'Progress restored!', invalid: 'Invalid backup', copied: 'Code copied!', offline: 'Welcome back! +{v} Coins while away',
    confirmImport: 'Replace your current progress with this backup?', reset: 'Reset progress', confirmReset: 'Erase ALL progress? This cannot be undone.', free: 'Free',
    heaven: 'Heaven', heavenDesc: 'Ascend to earn Halos. Each Halo gives +{b}% production and taps forever. You restart from zero, but stronger.', ascend: 'Ascend',
    ascendHint: 'Next Halo at {v} total coins earned', ascending: 'Ascending to Heaven…', ascended: '✨ You ascended! +{n} Halos', noHalos: 'Keep playing: you need more total coins to earn a Halo', confirmAscend: 'Ascend now? Cats, buildings and upgrades reset. You earn {n} Halo(s).',
    pawName: 'Strong Paws', pawDesc: '+1 coin per tap (max 15)', goldName: 'Golden Paws', goldDesc: '+0.2% of your coins/sec per tap (max 20)', needDia: 'Win 💎 in the Minigames tab to get Catnip!',
    crit: 'CRIT!', combo: 'combo', happyCat: 'Happy cat!', producing: 'Total production', wheel: 'Daily Wheel', wheelDesc: 'Spin for coins, 💎 or a free Catnip!', spinFree: 'SPIN (free)', spinAd: 'Watch ad to spin ({n} left)', claim: 'Claim', claimX2: 'Claim x2 (watch ad)', adNote: 'Ads are optional. Rewards are only given after the ad finishes.', adWait: 'Ad not ready yet, try again in a few seconds', adLimit: 'Daily ad limit reached. Come back tomorrow!', adFail: 'No ad available right now', nextFree: 'Next free spin in', welcomeBack: 'Welcome back!', tapOpen: 'Tap the gift to open it!', awayFor: 'You were away for {v}', streakDay: 'Day {n} reward', music: 'Music', spin: 'Spin', comeBack: 'Come back later', spinDia: 'Spin', doubled: '🎉 Prize doubled! {v}', doubledOff: '🎉 Doubled! +{v} coins', milestone: '🎉 {b} milestone! Production x2', nextX2: 'Next ×2 at {n}', freeUsed: 'Free spin used', dailyTitle: 'Daily rewards', dailyDesc: 'Open the game every day for better prizes. Miss a day and the streak restarts at Day 1.', view: 'View', dayN: 'Day {n}', dailyDay: 'Day {n} of 7', nextReward: 'Next reward in', wsTitle: 'Word Search', wsDesc: 'Find the hidden words. Win 💎5!', wsLv0: 'Easy', wsLv1: 'Medium', wsLv2: 'Hard', wsLv3: 'Expert', wsWords: 'words', wsPick: 'Choose your board', wsSolved: 'Solved in {s}!', wsGaveUp: 'You gave up. These were the missing words.', wsHintOk: 'Look at the glowing letter: a word starts there!', houseTag: 'A word from us', houseWait: 'Reward in {s}s', houseDone: 'Claim reward ✓', wlDesc: 'Guess the 6-letter word in 6 tries. Win 💎5-10: fewer tries, more diamonds!', wlPlay: 'Play', wlResume: 'Resume', wlLeft: 'Games: {n}/{m}', wlMore: '+3 games (watch ad)', wlHint: 'Hint', wlGive: 'Give up', wlGiveAsk: 'Give up this game? It still counts as played today.', wlWin: 'You got it!', wlLose: 'The word was {w}', wlLast: 'Last chance (watch ad)', wlLastAsk: 'Out of tries! Want one last chance?', wlNoThanks: 'No thanks, show the word', wlAgain: 'New game', wlExit: 'Close', wlShort: 'Not enough letters', wlNotWord: 'Not in the word list', wlNoHints: 'No more letters left to reveal', wlHintOk: 'Hint: letter {p} is {c}', wlHelpTitle: 'Hint', wlHelpAsk: 'Tap the button to get a hint', wlHelpHave: 'Letters you already revealed', wlHelpGo: 'Show hint', wlGot: '+{v} 💎', wlDoubled: '🎉 Doubled! +{v} 💎', wlMoreOk: '+{n} games unlocked!', wlNoGames: 'No games left today', wlNoMore: 'You are out of games for today', ttTitle: 'Tic-Tac-Toe', ttDesc: 'Beat the mouse bot! Win 💎3 (draw 💎1)', ttYour: 'Your turn', ttThinking: 'The mouse is thinking', ttWin: 'You win!', ttLose: 'The mouse won', ttDraw: "It's a draw", ttRematch: 'Free rematch (watch ad)', wlWinN: 'You got it in {n}!', c4Title: 'Connect Four', c4Desc: 'Connect four before the mouse does! Win 💎6 (draw 💎2)', volume: 'Volume', needDiaSpin: 'You need {n} 💎 to spin. Earn more in the Minigames tab!', luckyPaw: '👻 Ghost cat! +{v} coins', diamonds: 'Diamonds', lockedCat: 'This cat is locked!', lockedShop: 'Unlock {n} to open its shop', needCoins: 'Not enough coins yet!', allTime: 'Total coins earned: {v}', legalPriv: 'Privacy', legalContact: 'Contact', gamesHero: 'Win 💎 Diamonds here!', gamesSub: 'Play mini-games to earn diamonds, then spend them on Catnip for x7 production.' },
  es: { coin: 'Moneda', coins: 'Monedas', perSec: '/s', lvl: 'Nv', nextWave: 'Próxima lluvia de monedas: {v}', shop: 'Tienda', upgrades: 'Mejoras', play: 'Minijuegos', settings: 'Ajustes',
    food: 'Comida', treat: 'Premio', toy: 'Juguete', litter: 'Arenero', accessory: 'Accesorio', owned: 'Tienes', each: 'c/u', buy: 'Comprar',
    nextCat: 'Siguiente gato', allCats: '¡Todos los gatos desbloqueados! 😻', needPrev: '¡Desbloquea primero el gato anterior!', nipLock: '¡Catnip activo! Podrás cambiar de gato cuando termine.', newCat: '¡Nuevo gato: {n}!',
    waveStart: '¡Lluvia de monedas! ¡Atrápalas todas!', waveAll: '¡Perfecto! +{v} Monedas', waveSome: 'Atrapaste {c}/{n}: +{v} Monedas', waveNone: 'Se te escaparon todas...',
    upgDesc: '+1% producción de {b} (todos los gatos)', upgLvl: 'Nivel', catnip: 'Catnip', catnipDesc: 'x7 producción y toques por 60s', active: 'Activo',
    soon: '¡Minijuegos muy pronto!', soonDesc: 'Gana 💎 para comprar Catnip.', language: 'Idioma', sound: 'Sonido', backup: 'Copia de seguridad',
    expFile: 'Descargar copia', expCopy: 'Copiar código', impBtn: 'Restaurar desde código', impFile: 'Restaurar desde archivo', pasteHere: 'Pega aquí el código de tu copia',
    restored: '¡Progreso restaurado!', invalid: 'Copia no válida', copied: '¡Código copiado!', offline: '¡Bienvenido! +{v} Monedas mientras no estabas',
    confirmImport: '¿Reemplazar tu progreso actual con esta copia?', reset: 'Reiniciar progreso', confirmReset: '¿Borrar TODO el progreso? No se puede deshacer.', free: 'Gratis',
    heaven: 'Cielo', heavenDesc: 'Asciende para ganar Halos. Cada Halo da +{b}% de producción y toques para siempre. Empiezas de cero, pero más fuerte.', ascend: 'Ascender',
    ascendHint: 'Siguiente Halo al acumular {v} monedas en total', ascending: 'Ascendiendo al cielo…', ascended: '✨ ¡Ascendiste! +{n} Halos', noHalos: 'Sigue jugando: necesitas más monedas acumuladas para ganar un Halo', confirmAscend: '¿Ascender ahora? Gatos, edificios y mejoras se reinician. Ganas {n} Halo(s).',
    pawName: 'Patitas fuertes', pawDesc: '+1 moneda por toque (máx. 15)', goldName: 'Patitas doradas', goldDesc: '+0.2% de tus monedas/s por toque (máx. 20)', needDia: '¡Gana 💎 en la pestaña Minijuegos para conseguir Catnip!',
    crit: '¡CRÍTICO!', combo: 'combo', happyCat: '¡Gato feliz!', producing: 'Producción total', wheel: 'Ruleta diaria', wheelDesc: '¡Gira por monedas, 💎 o un Catnip gratis!', spinFree: 'GIRAR (gratis)', spinAd: 'Ver anuncio para girar (quedan {n})', claim: 'Reclamar', claimX2: 'Reclamar x2 (ver anuncio)', adNote: 'Los anuncios son opcionales. El premio solo se da cuando termina el anuncio.', adWait: 'El anuncio aún no está listo, intenta en unos segundos', adLimit: 'Límite diario de anuncios alcanzado. ¡Vuelve mañana!', adFail: 'No hay anuncio disponible ahora', nextFree: 'Próximo giro gratis en', welcomeBack: '¡Bienvenido de vuelta!', tapOpen: '¡Toca el regalo para abrirlo!', awayFor: 'Estuviste fuera {v}', streakDay: 'Premio del día {n}', music: 'Música', spin: 'Girar', comeBack: 'Vuelve más tarde', spinDia: 'Girar', doubled: '🎉 ¡Premio duplicado! {v}', doubledOff: '🎉 ¡Duplicado! +{v} monedas', milestone: '🎉 ¡Hito de {b}! Producción x2', nextX2: 'Próx. ×2 a las {n}', freeUsed: 'Giro gratis usado', dailyTitle: 'Recompensas diarias', dailyDesc: 'Entra todos los días para premios cada vez mejores. Si faltas un día, la racha vuelve al Día 1.', view: 'Ver', dayN: 'Día {n}', dailyDay: 'Día {n} de 7', nextReward: 'Próxima recompensa en', wsTitle: 'Sopa de letras', wsDesc: 'Encuentra las palabras ocultas. ¡Gana 💎5!', wsLv0: 'Fácil', wsLv1: 'Medio', wsLv2: 'Difícil', wsLv3: 'Experto', wsWords: 'palabras', wsPick: 'Elige tu tablero', wsSolved: '¡Resuelta en {s}!', wsGaveUp: 'Te rendiste. Estas eran las palabras que faltaban.', wsHintOk: 'Mira la letra que brilla: ¡ahí empieza una palabra!', houseTag: 'Un mensaje nuestro', houseWait: 'Premio en {s} s', houseDone: 'Reclamar premio ✓', wlDesc: 'Adivina la palabra de 6 letras en 6 intentos. Gana 💎5-10: ¡menos intentos, más diamantes!', wlPlay: 'Jugar', wlResume: 'Continuar', wlLeft: 'Partidas: {n}/{m}', wlMore: '+3 partidas (ver anuncio)', wlHint: 'Ayuda', wlGive: 'Rendirme', wlGiveAsk: '¿Abandonar esta partida? Igual cuenta como jugada hoy.', wlWin: '¡Lo lograste!', wlLose: 'La palabra era {w}', wlLast: 'Última oportunidad (ver anuncio)', wlLastAsk: '¡Se acabaron los intentos! ¿Quieres una última oportunidad?', wlNoThanks: 'No, gracias. Ver la palabra', wlAgain: 'Nueva partida', wlExit: 'Cerrar', wlShort: 'Faltan letras', wlNotWord: 'No está en la lista de palabras', wlNoHints: 'No quedan letras por revelar', wlHintOk: 'Ayuda: la letra {p} es {c}', wlHelpTitle: 'Pista', wlHelpAsk: 'Toca el botón para obtener una pista', wlHelpHave: 'Letras que ya descubriste', wlHelpGo: 'Mostrar pista', wlGot: '+{v} 💎', wlDoubled: '🎉 ¡Duplicado! +{v} 💎', wlMoreOk: '¡{n} partidas más!', wlNoGames: 'No te quedan partidas hoy', wlNoMore: 'Ya no te quedan más partidas por hoy', ttTitle: 'Triki', ttDesc: '¡Gánale al ratón! Gana 💎3 (empate 💎1)', ttYour: 'Tu turno', ttThinking: 'El ratón está pensando', ttWin: '¡Ganaste!', ttLose: 'Ganó el ratón', ttDraw: 'Empate', ttRematch: 'Revancha gratis (ver anuncio)', wlWinN: '¡Lo lograste en {n}!', c4Title: 'Cuatro en línea', c4Desc: '¡Conecta cuatro antes que el ratón! Gana 💎6 (empate 💎2)', volume: 'Volumen', needDiaSpin: 'Necesitas {n} 💎 para girar. ¡Consigue más en la pestaña Minijuegos!', luckyPaw: '👻 ¡Gato fantasma! +{v} monedas', diamonds: 'Diamantes', lockedCat: '¡Este gato está bloqueado!', lockedShop: 'Desbloquea a {n} para abrir su tienda', needCoins: 'Aún no te alcanzan las monedas', allTime: 'Monedas totales ganadas: {v}', legalPriv: 'Privacidad', legalContact: 'Contacto', gamesHero: '¡Gana 💎 Diamantes aquí!', gamesSub: 'Juega minijuegos para ganar diamantes y gástalos en Catnip: producción x7.' }
};
let lang = 'en';
function deviceLang() { // idioma del celular: español si está en español (o Telegram en español); cualquier otro idioma -> inglés
  try { const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user, c = (u && u.language_code) || (navigator.languages && navigator.languages[0]) || navigator.language || 'en'; return String(c).toLowerCase().startsWith('es') ? 'es' : 'en'; } catch (e) { return 'en'; }
}
const t = (k, v) => { let s = (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
function applyI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(e => e.placeholder = t(e.dataset.i18nPh));
  const es = lang === 'es', lp = document.getElementById('lnkPriv'), lc = document.getElementById('lnkCont'); // política de privacidad y contacto: en español o en inglés según el idioma del juego
  if (lp) lp.href = es ? 'privacidad.html' : 'privacy.html'; if (lc) lc.href = es ? 'privacidad.html#contacto' : 'privacy.html#contact';
}

/* ============================ HELPERS ============================ */
const $ = id => document.getElementById(id);
const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'];
function fmt(n) {
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1).replace(/\.0$/, '') : String(Math.floor(n));
  const e = Math.floor(Math.log10(n) / 3); if (e >= SUF.length) return n.toExponential(2).replace('e+', 'e');
  const v = n / Math.pow(1000, e);
  return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.floor(v)) + SUF[e];
}
const fmtP = n => n >= 100 ? fmt(n) : String(+n.toPrecision(3)); // precise small numbers (0.101 instead of 0.1)
let timeOffset = 0, clockReady = false; const now = () => Date.now() + timeOffset;      // server-synced clock (see boot): day resets can't be cheated by moving the phone clock
const RELOJ_SERVIDOR = true; // true = ruleta, ayuda y días usan la hora del SERVIDOR (cambiar la hora del celular no sirve para hacer trampa). Para PROBAR cambiando la hora del celular, pon false.
let clockSet = false, clockCand = null; // clockCand = una medida distinta que espera confirmación (un salto solo se acepta si DOS medidas seguidas coinciden)
function syncClock() { // pide la hora al servidor; se repite cada 30 s y al volver a la app, así un cambio de hora del celular no desajusta los tiempos
  if (!RELOJ_SERVIDOR) { timeOffset = 0; return Promise.resolve(); }
  const t0 = Date.now(), url = location.href.split('#')[0].split('?')[0] + '?_t=' + t0; // el "?_t=" distinto cada vez obliga a pedir la hora de verdad (sin copia guardada de internet)
  return fetch(url, { method: 'HEAD', cache: 'no-store' }).then(r => {
    const t1 = Date.now(), dt = r.headers.get('date'); if (!dt) return;
    const age = Number(r.headers.get('age')) || 0, o = new Date(dt).getTime() + 500 + age * 1000 - (t0 + t1) / 2; // +500 ms: la hora del servidor viene redondeada hacia abajo al segundo
    if (!isFinite(o)) return;
    if (!clockSet) { timeOffset = o; clockSet = true; clockCand = null; return; }
    if (Math.abs(o - timeOffset) <= 2500) { clockCand = null; return; }    // diferencias pequeñas se ignoran
    if (clockCand !== null && Math.abs(o - clockCand) <= 2500) { timeOffset = o; clockCand = null; return; } // dos medidas seguidas coinciden: el salto es real
    clockCand = o;                                                          // una sola medida rara (otro servidor de la red, copia vieja...): se espera la siguiente
  }).catch(() => {});
}
const dayNum = k => { const p = String(k || '').split('-').map(Number); return p.length === 3 && p.every(isFinite) ? Date.UTC(p[0], p[1] - 1, p[2]) : 0; }; // '2026-12-5' -> número comparable (para que un día nunca retroceda)
const dayKey = ms => { const d = new Date(ms); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const tg = window.Telegram && window.Telegram.WebApp;
const haptic = (() => { let l = 0; return () => { const n = Date.now(); if (n - l > 60) { l = n; try { tg.HapticFeedback.impactOccurred('light'); } catch (e) {} } }; })();

/* ======================= STATE & SAVING ======================= */
const DAILY0 = () => ({ day: '', free: 0, adSpins: 0, dSpins: 0, dbl: 0, offDbl: 0, ads: 0, help: 0, last: 0, more: 0, wdbl: 0, wgames: 0, wextra: 0, ttgames: 0, ttextra: 0, ttmore: 0, ttdbl: 0, rematch: 0, c4games: 0, c4extra: 0, c4more: 0, c4dbl: 0, c4re: 0, wsgames: 0, wsextra: 0, wsmore: 0, wsdbl: 0, house: 0 }); // every daily counter (a missing one made counters NaN in older saves)
const defState = () => ({
  coins: 0, total: 0, all: 0, halos: 0, paw: 0, gold: 0, diamonds: 45, welcome: true, cur: 0, ms: 0, clicks: 0, lang: 'en', sound: true,
  cats: CATS.map((_, i) => i === 0), // Cat #1 is free
  own: CATS.map(() => BUILDINGS.map(() => 0)), upg: BUILDINGS.map(() => 0),
  nip: { until: 0, bought: 0, day: '' }, freeNip: 0, pend: 0, pendPrize: null, music: true, vol: 0.8, helpAt: { wl: 0, ws: 0, sd: 0 }, wheelAt: 0, langSet: 0, wg: null, tt: null, c4: null, ws: null, hv: 2, wv: 2,
  daily: DAILY0(), streak: { day: '', n: 0, claimed: true }, t: Date.now()
});
const mergeState = o => {
  const d = defState(), s = Object.assign(d, o || {});
  if (o && !o.welcome) { s.diamonds = (Number(o.diamonds) || 0) + 45; s.welcome = true; } // saves from before the welcome gift get it once
  if (o && o.hv !== 2) { s.hv = 2; s.halos = haloTotal(Number(s.all) || 0); } // saves from the old halo formula are converted
  if (o && o.wv !== 2) { s.wv = 2; s.ms = Math.ceil((Number(o.ms) || 0) / 2); } // shower counter: old x2 steps -> new x4 steps
  s.nip = Object.assign({ until: 0, bought: 0, day: '' }, o && o.nip);
  s.daily = Object.assign(DAILY0(), o && o.daily); // fills every counter that an older save does not have
  s.streak = Object.assign({ day: '', n: 0, claimed: true }, o && o.streak);
  ['own'].forEach(k => s[k] = CATS.map((_, i) => BUILDINGS.map((_, j) => Number(((s[k] || [])[i] || [])[j]) || 0)));
  s.upg = BUILDINGS.map((_, j) => Array.isArray(s.upg && s.upg[0]) ? Math.max(0, ...s.upg.map(r => Number(r[j]) || 0)) : Number(s.upg && s.upg[j]) || 0); // old per-cat upgrades -> global
  s.cats = CATS.map((_, i) => i === 0 || !!(s.cats && s.cats[i]));
  s.wheelAt = Number(s.wheelAt) || 0; s.helpAt = (h => { const b = typeof h === 'number' ? h : 0, o = h && typeof h === 'object' ? h : {}; return { wl: Number(o.wl) || b, ws: Number(o.ws) || b, sd: Number(o.sd) || b }; })(s.helpAt); // cada juego tiene su propia cuenta atrás de ayuda (las partidas guardadas con la regla vieja se convierten)
  return s;
};
let S = defState(), prevIdx = -1, buyMode = 1, base = 0, lastBak = 0, saveN = 0;

function readSave() {
  for (const k of [SAVE_KEY, BAK_KEY]) { try { const r = localStorage.getItem(k); if (r) { const o = JSON.parse(r); if (typeof o.coins === 'number') return o; } } catch (e) {} }
  return null;
}
function save(cloud) {
  S.t = now(); const j = JSON.stringify(S);
  try { const prev = localStorage.getItem(SAVE_KEY); if (prev && Date.now() - lastBak > 60000) { localStorage.setItem(BAK_KEY, prev); lastBak = Date.now(); } localStorage.setItem(SAVE_KEY, j); } catch (e) {}
  // Extra safety net: Telegram CloudStorage (synced to the user's Telegram account)
  if (cloud) try { if (tg.isVersionAtLeast('6.9')) tg.CloudStorage.setItem(SAVE_KEY, j); } catch (e) {}
}
const SALT = 'purr-change-this-secret', ALLOW_UNSIGNED = true; // set ALLOW_UNSIGNED=false before launch
const hash = (str, seed = 7) => { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); };
const exportCode = () => { const b = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); return b + '.' + hash(b + SALT); };
function importText(txt) {
  try {
    txt = txt.trim(); let o; const [b, sg] = txt.split('.');
    if (txt[0] === '{') { if (!ALLOW_UNSIGNED) throw 0; o = JSON.parse(txt); }
    else { if (sg !== undefined ? sg !== hash(b + SALT) : !ALLOW_UNSIGNED) throw 0; o = JSON.parse(decodeURIComponent(escape(atob(b)))); }
    if (!o || typeof o.coins !== 'number' || !Array.isArray(o.cats)) throw 0;
    const go = () => { const keep = S.daily, keepW = S.wheelAt || 0; S = mergeState(o); if (S.daily.day === keep.day) for (const k in keep) if (k !== 'day') S.daily[k] = Math.max(S.daily[k], keep[k]); // old backups can't reset today's spins / ad counters
      if (keepW) { S.wheelAt = Math.max(Number(S.wheelAt) || 0, keepW); ['free', 'adSpins', 'dSpins', 'dbl'].forEach(k => { S.daily[k] = Math.max(Number(S.daily[k]) || 0, Number(keep[k]) || 0); }); } // una copia vieja tampoco reinicia la ruleta
      lang = S.lang; recalc(); save(true); renderAll(); toast(t('restored')); };
    askConfirm(t('confirmImport'), ok => ok && go());
  } catch (e) { toast(t('invalid')); }
}
function askConfirm(msg, cb) {                       // ventana propia del juego: el confirm() del navegador te sacaba de la pantalla completa
  try { if (tg && tg.showConfirm && tg.isVersionAtLeast('6.2')) return tg.showConfirm(msg, cb); } catch (e) {}
  const es = S.lang === 'es', old = document.getElementById('cfOv'); if (old) old.remove();
  const ov = document.createElement('div'); ov.id = 'cfOv';
  ov.innerHTML = '<div class="cfb" role="dialog" aria-modal="true"><button class="cfx" type="button" aria-label="X">✕</button><p></p><div class="cfa"><button class="no" type="button">' + (es ? 'Cancelar' : 'Cancel') + '</button><button class="go" type="button">' + (es ? 'Aceptar' : 'Accept') + '</button></div></div>';
  ov.querySelector('p').textContent = msg; document.body.appendChild(ov);
  const fin = v => { ov.classList.remove('on'); setTimeout(() => ov.remove(), 220); cb(v); };
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.cfx,.no')) fin(false); else if (e.target.closest('.go')) fin(true); });
  requestAnimationFrame(() => ov.classList.add('on'));
}

/* ===== AVISO "NO TE QUEDAN PARTIDAS POR HOY" (lo usan los 7 minijuegos) =====
   Sale cuando el jugador intenta empezar otra partida y ya no le quedan. Dos botones: Cerrar (izquierda) y
   "+3 partidas (ver anuncio)" (derecha). Si ve el anuncio, la partida nueva empieza directamente.
   o.more  = función que muestra el anuncio y da las 3 partidas (devuelve true si el jugador las ganó)
   o.start = empieza la partida nueva · o.exit = qué hacer al cerrar (dentro de un juego: salir al menú; desde el menú: nada) */
function askNoGames(o) {
  if (!document.getElementById('ngStyle')) { const st = document.createElement('style'); st.id = 'ngStyle'; st.textContent = '#cfOv .cfa .ad{background:linear-gradient(90deg,#ff9f1c,#ff6f9c);color:#2b1a3a;box-shadow:0 3px 0 #b8416a}'; document.head.appendChild(st); }
  const old = document.getElementById('cfOv'); if (old) old.remove();
  const ov = document.createElement('div'); ov.id = 'cfOv';
  ov.innerHTML = '<div class="cfb" role="dialog" aria-modal="true"><button class="cfx" type="button" aria-label="X">✕</button><p></p><div class="cfa"><button class="no" type="button"></button><button class="ad" type="button"></button></div></div>';
  ov.querySelector('p').textContent = '😿 ' + t('wlNoMore'); ov.querySelector('.no').textContent = t('wlExit'); ov.querySelector('.ad').textContent = '🎬 ' + t('wlMore');
  document.body.appendChild(ov);
  let busy = false; const fin = () => { ov.classList.remove('on'); setTimeout(() => ov.remove(), 220); };
  ov.addEventListener('click', async e => {
    if (busy) return;
    if (e.target === ov || e.target.closest('.cfx,.no')) { fin(); if (o.exit) o.exit(); }
    else if (e.target.closest('.ad')) { busy = true; ov.style.visibility = 'hidden'; let ok = false; try { ok = await o.more(); } catch (x) {} busy = false; if (ok) { fin(); o.start(); } else ov.style.visibility = ''; } // el aviso se esconde mientras corre el anuncio (si no, tapaba al anuncio propio y no se podía cerrar)
  });
  requestAnimationFrame(() => ov.classList.add('on'));
}

/* ============================ AUDIO ============================ */
const Snd = {
  ctx: null,
  fx() {}, // los minijuegos piden un sonido por nombre (Snd.fx('corona')); sonidos.js lo conecta con tus archivos
  init() { if (!this.ctx) try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (this.ctx && !this.out) { this.out = this.ctx.createGain(); this.out.connect(this.ctx.destination); this.setVol(); } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); if (this.ctx && !this.ml) { this.ml = 1; this.loadMeows(); } },
  tone(type, f0, f1, dur, vol, delay = 0) {
    if (!S.sound || !this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur); o.connect(g); g.connect(Snd.out); o.start(t0); o.stop(t0 + dur);
  },
  pop(p = 1) { this.tone('sine', (700 + Math.random() * 150) * p, 180 * p, 0.09, 0.3); },
  crit() { [0, 1, 2].forEach(k => this.tone('triangle', 1200 + k * 400, 2000 + k * 400, 0.12, 0.15, k * 0.06)); },
  coin() { this.tone('square', 880, 1320, 0.1, 0.08); this.tone('square', 1320, 1760, 0.12, 0.08, 0.07); },
  noise(dur, vol, f, delay = 0) {
    if (!S.sound || !this.ctx) return; const c = this.ctx, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let k = 0; k < n; k++) d[k] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime + delay;
    src.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(fl); fl.connect(g); g.connect(Snd.out); src.start(t0);
  },
  cash() { this.noise(0.05, 0.3, 4000); this.noise(0.04, 0.2, 6500, 0.05); this.tone('sine', 2093, 2093, 0.55, 0.18, 0.06); this.tone('sine', 3136, 3136, 0.65, 0.12, 0.06); }, // cha-ching
  alert() { for (let k = 0; k < 7; k++) { this.tone('triangle', 1300 + k * 160, 1700 + k * 160, 0.14, 0.14, k * 0.075); this.noise(0.03, 0.12, 5000, k * 0.075); } },
  fanfare() { [523, 659, 784].forEach((f, k) => this.tone('square', f, f, 0.14, 0.1, k * 0.13)); this.tone('square', 1047, 1047, 0.8, 0.12, 0.42); this.tone('triangle', 523, 523, 0.8, 0.2, 0.42);
    for (let k = 0; k < 16; k++) this.noise(0.12, 0.25, 1800 + Math.random() * 2500, 0.55 + k * 0.09 + Math.random() * 0.05); }, // ta-daaan + applause
  meow() { // formant synth: sawtooth through two sweeping band-pass filters ("mee-ow" vowel glide)
    if (!MEOW || !S.sound || !this.ctx) return;
    if (this.mb && this.mb.length) { const sp = this.ctx.createBufferSource(); sp.buffer = this.mb[Math.floor(Math.random() * this.mb.length)]; sp.connect(Snd.out); sp.start(); return; } // your own meow files
    const c = this.ctx, t0 = c.currentTime, o = c.createOscillator(), g = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(430, t0); o.frequency.linearRampToValueAtTime(780, t0 + 0.18); o.frequency.linearRampToValueAtTime(470, t0 + 0.6);
    f1.type = f2.type = 'bandpass'; f1.Q.value = f2.Q.value = 5;
    f1.frequency.setValueAtTime(500, t0); f1.frequency.linearRampToValueAtTime(1000, t0 + 0.2); f1.frequency.linearRampToValueAtTime(600, t0 + 0.6);
    f2.frequency.setValueAtTime(1800, t0); f2.frequency.linearRampToValueAtTime(2700, t0 + 0.2); f2.frequency.linearRampToValueAtTime(1900, t0 + 0.6);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.9, t0 + 0.08); g.gain.linearRampToValueAtTime(0.6, t0 + 0.35); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.65);
    o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(Snd.out); o.start(t0); o.stop(t0 + 0.7);
  }
};

Object.assign(Snd, {
  riser(lv) { // rising "riser" synth while you keep tapping (pitch follows the combo)
    if (!S.sound || !this.ctx) return; const c = this.ctx, t0 = c.currentTime, f = 180 + lv * 16;
    if (!this.rs) { const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = 1400; g.gain.value = 0.0001; o.connect(fl); fl.connect(g); g.connect(Snd.out); o.start(); this.rs = { o, g }; }
    this.rs.o.frequency.cancelScheduledValues(t0); this.rs.o.frequency.linearRampToValueAtTime(f, t0 + 0.08);
    this.rs.g.gain.cancelScheduledValues(t0); this.rs.g.gain.linearRampToValueAtTime(0.03 + Math.min(lv, 50) * 0.0012, t0 + 0.05);
  },
  riserStop() { if (!this.rs) return; const { o, g } = this.rs, t0 = this.ctx.currentTime; this.rs = null; g.gain.cancelScheduledValues(t0); g.gain.linearRampToValueAtTime(0.0001, t0 + 0.25); o.stop(t0 + 0.3); },
  mt: null,
  musicStart() { // upbeat chiptune loop while Catnip is active
    if (this.mt) return; const N = [523, 659, 784, 1047, 784, 659, 784, 988, 880, 1047, 1319, 1047, 880, 784, 659, 784], B = [131, 131, 196, 196, 175, 175, 196, 196]; let k = 0;
    this.mt = setInterval(() => { const f = N[k % 16]; this.tone('square', f, f, 0.14, 0.045); if (k % 2 === 0) { const b = B[(k >> 1) % 8]; this.tone('triangle', b, b, 0.28, 0.12); } if (k % 4 === 0) this.noise(0.04, 0.06, 7000); k++; }, 140);
  },
  musicStop() { clearInterval(this.mt); this.mt = null; }
});
/* ============================ ECONOMY ============================ */
const MS = [10, 25, 50, 100, 150, 200, 250, 300], msMult = n => Math.pow(2, MS.filter(x => n >= x).length), nextMs = n => MS.find(x => x > n);
const UPG_PAYBACK = 7200, UPG_GROWTH = 1.2; // global upgrade: +1% to a building type in ALL cats; cost = 2 h of that +1% gain, x1.2 per level
const gm = () => 1 + HALO_BONUS * S.halos;   // global Halo multiplier
const haloTotal = all => Math.max(0, Math.floor(HALO_PER_ORDER * Math.log10(Math.max(1, all / HALO_DIV))));
const haloNeed = n => HALO_DIV * Math.pow(10, n / HALO_PER_ORDER); // all-time coins needed to own n halos
const haloGain = () => Math.max(0, haloTotal(S.all) - S.halos);
const accF = i => i >= 20 || (S.all > 200 && i >= (S.accVer || (S.accs ? 10 : 0))) ? 1 : 0.8 + 0.1 * ((((S.eq || S.accs || {})[i] || 0) & 1) + (((S.eq || S.accs || {})[i] || 0) >> 1 & 1));
const prod = (i, j) => accF(i) * CATS[i].cps[j] * (1 + 0.01 * S.upg[j]) * gm() * msMult(S.own[i][j]);
const bCost1 = (i, j) => CATS[i].cost[j] * Math.pow(GROWTH, S.own[i][j]);
function bulk(i, j, mode) { // price of buying n units at once (geometric series); mode: 1 | 10 | 100 | 'max'
  const b0 = bCost1(i, j); let n = mode;
  if (mode === 'max') n = Math.max(1, Math.floor(Math.log(1 + S.coins * (GROWTH - 1) / b0) / Math.log(GROWTH)));
  return { n, cost: Math.floor(b0 * (Math.pow(GROWTH, n) - 1) / (GROWTH - 1)) };
}
const btnHTML = q => `${PC} <span class="bc">${fmt(q.cost)}</span><small class="bn">×${q.n}</small>`; // inner nodes stay in place so clicks are never lost
const PAW_MAX = 15, pawCost = () => S.paw >= PAW_MAX ? Infinity : Math.floor(50 * Math.pow(1.7, S.paw)), goldCost = () => S.gold >= GOLD_MAX ? Infinity : Math.floor(5000 * Math.pow(2.5, S.gold));
const prodJ = j => { let t0 = 0; CATS.forEach((c, i) => { if (S.cats[i]) t0 += S.own[i][j] * c.cps[j] * msMult(S.own[i][j]); }); return t0 * gm(); }; // base production of one building type across all cats
const catProd = i => { let t0 = 0; BUILDINGS.forEach((b, j) => t0 += S.own[i][j] * prod(i, j)); return t0; }; // production of one cat
const uCost = j => Math.floor(Math.max(CATS[0].cost[j] * 3, UPG_PAYBACK * 0.01 * prodJ(j)) * Math.pow(UPG_GROWTH, S.upg[j]));
const mult = () => Date.now() < S.nip.until ? NIP_MULT : 1;           // Catnip multiplier (production + clicks)
const clickVal = () => ((1 + S.paw) * gm() + base * 0.002 * S.gold) * mult();
const nextIdx = () => S.cats.indexOf(false);
const waveNeed = () => WAVE_FIRST_CPS * Math.pow(WAVE_GROWTH, S.ms);
function recalc() { let s = 0; CATS.forEach((_, i) => S.cats[i] && BUILDINGS.forEach((_, j) => s += S.own[i][j] * prod(i, j))); base = s; }
function gain(v) { S.coins += v; S.total += v; S.all += v; }

function buyBuilding(j) { const q = bulk(S.cur, j, buyMode); if (S.coins < q.cost) return; S.coins -= q.cost; const m0 = msMult(S.own[S.cur][j]); S.own[S.cur][j] += q.n; Snd.cash(); if (msMult(S.own[S.cur][j]) > m0) { toast(t('milestone', { b: t(BUILDINGS[j].k) })); Snd.fanfare(); confetti(); } haptic(); recalc(); renderShop(); renderPile(); bumpBtn(j); save(); }
function buyClickUpg(k) { const c = k === 'paw' ? pawCost() : goldCost(); if (S.coins < c) return; S.coins -= c; S[k]++; Snd.cash(); haptic(); recalc(); renderUpg(); save(); }
let combo = 0, lastTap = 0, comboT;
function showCombo(crit) {
  const c = $('combo'), st = $('stage'), bw = $('nextBar').parentElement; bw.classList.add('hot'); bw.style.setProperty('--hue', combo * 5); Snd.riser(combo);
  if (combo >= 3) { c.textContent = combo >= COMBO_MAX ? t('happyCat') : `x${combo} ${t('combo')}`; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop', 'on'); }
  clearTimeout(comboT); comboT = setTimeout(() => { c.classList.remove('on'); combo = 0; bw.classList.remove('hot'); Snd.riserStop(); }, 900);
  if (crit) { st.classList.add('crit'); setTimeout(() => st.classList.remove('crit'), 350); Snd.crit(); try { tg.HapticFeedback.impactOccurred('heavy'); } catch (e) {} }
  if (combo % 10 === 0) for (let k = 0; k < 4; k++) floatText(innerWidth * (0.3 + Math.random() * 0.4), innerHeight * 0.3, '💖', 'heart');
}
function confetti() { const em = ['🎉', '✨', '🐾', '⭐', '💖', '🎊']; for (let k = 0; k < 26; k++) setTimeout(() => floatText(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * 0.45 + Math.random() * 60, em[k % 6], 'heart'), k * 35); }
const WINGS = (() => { const A = [188, 206, 224, 242], LN = [62, 64, 60, 52]; // angel wings (feather fan) for the ascension animation
  const wing = side => `<g class="${side < 0 ? 'wing-l' : 'wing-r'}"><ellipse cx="${side < 0 ? 80 : 120}" cy="124" rx="16" ry="12" fill="#fff"/>` + A.map((a0, k) => { const a = side < 0 ? a0 : 180 - a0, r = a * Math.PI / 180, sx = side < 0 ? 76 : 124, d = LN[k] / 2 + 6, cx = (sx + d * Math.cos(r)).toFixed(1), cy = (130 + d * Math.sin(r)).toFixed(1);
    return `<ellipse cx="${cx}" cy="${cy}" rx="${LN[k] / 2 + 6}" ry="11" transform="rotate(${a} ${cx} ${cy})" fill="#fff" stroke="#d6cdf2" stroke-width="1.4"/>`; }).join('') + '</g>';
  return `<svg class="wsvg" viewBox="0 0 200 200">${wing(-1)}${wing(1)}</svg>`; })();
const HRING = '<svg class="hring" viewBox="0 0 100 24"><ellipse cx="50" cy="12" rx="30" ry="8" fill="none" stroke="#fff0a8" stroke-opacity=".5" stroke-width="10"/><ellipse cx="50" cy="12" rx="30" ry="8" fill="none" stroke="#ffd45e" stroke-width="5"/></svg>';
function ascendAnim(apply) { // your cat grows wings and a halo and flies up through the clouds; the reset happens behind the white flash
  const o = $('asc'); $('ascCat').innerHTML = WINGS + catSVG(S.cur) + HRING; $('ascTxt').textContent = t('ascending'); o.className = 'asc go'; o.hidden = false;
  Snd.init(); Snd.tone('sine', 300, 1800, 2.2, 0.12); setTimeout(() => { Snd.fanfare(); }, 1700);
  setTimeout(() => { apply(); confetti(); }, 2200); setTimeout(() => { o.className = 'asc go out'; }, 2600); setTimeout(() => { o.hidden = true; o.className = 'asc'; }, 3500);
}
function ascend() {
  const g = haloGain(); if (g < 1) return toast(t('noHalos'));
  askConfirm(t('confirmAscend', { n: fmt(g) }), ok => { if (!ok) return;
    ascendAnim(() => { const fresh = defState(); ['coins', 'total', 'cats', 'cur', 'own', 'upg', 'ms', 'paw', 'gold'].forEach(k => { S[k] = fresh[k]; }); S.halos += g; S.eq = {}; prevIdx = -1; recalc(); renderAll(); save(true); toast(t('ascended', { n: fmt(g) })); });
  });
}
function buyUpgrade(j) { const c = uCost(j); if (S.coins < c) return; S.coins -= c; S.upg[j]++; Snd.cash(); haptic(); recalc(); renderUpg(); renderShop(); save(); }
function buyCat() {
  const n = nextIdx(); if (n < 0 || S.coins < CATS[n].price) return;
  unseen.shop.clear(); unseen.upg.clear(); notifCat = -1; /* gato nuevo: se limpian las burbujas del gato anterior y la tienda del nuevo SÍ avisa lo que ya puedes comprar */ S.coins -= CATS[n].price; window.newCatAt = Date.now(); S.cats[n] = true; S.cur = n; prevIdx = -1; Snd.cash(); Snd.fanfare(); confetti(); toast(t('newCat', { n: CATS[n].name })); recalc(); renderAll(); save(true);
}
// --- CATNIP (diamonds come from future mini-games). Price: 10, 20, 40, 80... resets every day.
const today = () => dayKey(now()); // local day (server-synced): Catnip price, wheel and streak reset at local midnight
const WHEEL_MS = 24 * 3600 * 1000; // la ruleta se renueva 24 horas después de usar el giro gratis (no a medianoche)
const wheelLeft = () => S.wheelAt ? Math.max(0, Math.min(WHEEL_MS, S.wheelAt + WHEEL_MS - now())) : 0; // ms que faltan para la próxima ruleta
function wheelReset() { // la ruleta se reinicia a las 00:00 (hora local), como todo lo demás
  const d = S.daily, td = today();
  const stale = S.wheelDay ? dayNum(td) > dayNum(S.wheelDay) : !!(S.wheelAt && dayKey(S.wheelAt) !== td);
  if (stale) { d.free = 0; d.adSpins = 0; d.dSpins = 0; d.dbl = 0; }
  if (!S.wheelDay || dayNum(td) > dayNum(S.wheelDay)) S.wheelDay = td;
  const n = new Date(now()); S.wheelAt = d.free >= 1 ? new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1).getTime() - WHEEL_MS : 0;
}
function dailyReset() {
  if (S.daily.day && dayNum(today()) < dayNum(S.daily.day)) return; // el reloj nunca hace volver al día anterior (un salto raro de hora no reinicia todo dos veces)
  if (S.nip.day !== today()) { S.nip.day = today(); S.nip.bought = 0; }
  if (S.daily.day !== today()) { const o = S.daily; S.daily = Object.assign(DAILY0(), { day: today(), free: o.free || 0, adSpins: o.adSpins || 0, dSpins: o.dSpins || 0, dbl: o.dbl || 0 }); } // la ruleta NO se reinicia a medianoche
  wheelReset();
}
const nipPrice = () => NIP_BASE_PRICE * Math.pow(2, S.nip.bought);
function buyNip() { Snd.init(); dailyReset(); const p = nipPrice(); if (S.diamonds < p) return; S.diamonds -= p; S.nip.bought++; S.nip.until = Math.max(Date.now(), S.nip.until) + NIP_SECONDS * 1000; Snd.cash(); save(); }

/* ----- Coin shower event (flying coins) ----- */
let waveBusy = false, rainUntil = 0;
function rainOver() { waveBusy = false; rainUntil = 0; document.body.classList.remove('rain'); }
function checkWave() { if (waveBusy && rainUntil && Date.now() > rainUntil) { rainOver(); document.querySelectorAll('.fly').forEach(e => e.remove()); } /* seguro: si la lluvia se queda pegada, se libera */ if (waveBusy || base < waveNeed()) return; S.ms = Math.max(S.ms + 1, Math.floor(Math.log(base / WAVE_FIRST_CPS) / Math.log(WAVE_GROWTH)) + 1); startWave(); } // jump past every threshold already reached: ONE shower, not a chain
function startWave() {
  waveBusy = true; rainUntil = Date.now() + 20000; document.body.classList.add('rain'); const n = 8 + Math.min(Math.floor(S.ms / 5), 4);
  const w = { n, caught: 0, done: 0, sum: 0 }; toast(t('waveStart')); Snd.alert();
  for (let k = 0; k < n; k++) setTimeout(() => spawnCoin(w), 400 + k * 450 + Math.random() * 250);
  save();
}
function spawnCoin(w) {
  const el = document.createElement('div'); let done = false;
  el.className = 'fly'; el.innerHTML = PC; el.style.left = (6 + Math.random() * 78) + 'vw'; el.style.animationDuration = (4.5 + Math.random() * 2) + 's';
  const settle = () => { if (++w.done === w.n) { rainOver(); toast(w.caught === w.n ? t('waveAll', { v: fmt(w.sum) }) : w.caught ? t('waveSome', { c: w.caught, n: w.n, v: fmt(w.sum) }) : t('waveNone')); save(); } };
  el.addEventListener('pointerdown', e => { e.preventDefault(); if (done) return; done = true; const pv = WAVE_COIN_CLICKS * (clickVal() / mult()) + base * WAVE_COIN_SECONDS; /* el x7 del Catnip no se aplica a la lluvia */ w.caught++; w.sum += pv; gain(pv); Snd.coin(); haptic();
    floatText(e.clientX, e.clientY, '+' + fmt(pv), 'big'); el.classList.add('caught'); setTimeout(() => el.remove(), 300); settle(); });
  el.addEventListener('animationend', () => { if (done) return; done = true; el.remove(); settle(); });
  document.body.appendChild(el);
}

/* Durante la lluvia SOLO se pueden tocar las monedas (y el gato): los demás botones no responden, así no se aprieta nada por accidente */
const RAIN_OK = '.fly,.lucky,#catBtn,.modal,.wlg,.house,.adsim,.asc,#strip,#catpickBg,#toast,#infoOv';
function rainBlock(e) {
  if (!waveBusy || (rainUntil && Date.now() > rainUntil)) return; const el = e.target; if (!el || !el.closest) return;
  if (el.closest(RAIN_OK)) return;                                                                   // monedas, el gato y las ventanas que estén abiertas
  if (el.closest('#stage') && !el.closest('#catPrev,#catNext,#buyHere,#nipMain,#wheelBtn,#catName')) return; // el resto del escenario sigue contando como toque al gato
  e.stopPropagation(); e.stopImmediatePropagation(); e.preventDefault();
}
['pointerdown', 'mousedown', 'click'].forEach(ev => window.addEventListener(ev, rainBlock, true));
(() => { const st = document.createElement('style'); st.textContent = 'body.rain .tabs,body.rain .panels,body.rain .wheel-fab,body.rain .nip-fab,body.rain .cat-arrow,body.rain .buy-cat,body.rain .buy-here,body.rain .hud-dia{opacity:.55;transition:opacity .2s}'; document.head.appendChild(st); })();

/* ============================ UI ============================ */
function tiberioSVG() { // Tiberio (in memory): tabby & white, notched left ear, tufted right ear, white blaze/chest/front paws, spotted nose, angel halo + wings
  const T = '#8f877b', D = '#3f382f', W = '#fdfcff', P = '#e7a5a1', ST = '<path d="M0 -5L1.4 -1.4L5 0L1.4 1.4L0 5L-1.4 1.4L-5 0L-1.4 -1.4Z" fill="#ffe9a8"/>';
  return `<svg class="cat-svg" viewBox="0 0 200 200">
<g transform="translate(20 30)"><g class="tw">${ST}</g></g><g transform="translate(182 44)"><g class="tw" style="animation-delay:.6s">${ST}</g></g><g transform="translate(160 8)"><g class="tw" style="animation-delay:1.1s">${ST}</g></g>
<g class="tail"><path d="M152 170C188 168 192 128 168 114" stroke="${T}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M152 170C188 168 192 128 168 114" stroke="${D}" stroke-width="15" fill="none" stroke-dasharray="3 10" opacity=".7"/></g>
<ellipse cx="100" cy="160" rx="55" ry="42" fill="${T}"/>
<path d="M50 150q9 1 13 9M49 168q9-1 14 5M150 150q-9 1-13 9M151 168q-9-1-14 5" stroke="${D}" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M68 146C78 134 122 134 132 146L130 200H70Z" fill="${W}"/>
<rect x="68" y="168" width="26" height="32" rx="13" fill="${W}"/><rect x="106" y="168" width="26" height="32" rx="13" fill="${W}"/>
<path d="M77 190v6M85 190v6M115 190v6M123 190v6" stroke="#d9d4e6" stroke-width="1.5" stroke-linecap="round"/>
<polygon points="48,76 43,25 52,29 58,18 98,50" fill="${T}"/><polygon points="58,62 55,36 80,52" fill="${P}"/>
<polygon points="152,76 157,14 102,50" fill="${T}"/><polygon points="142,62 145,34 120,52" fill="${P}"/>
<path d="M140 56l4-14M134 54l5-12" stroke="#f4e9e0" stroke-width="1.6" opacity=".8"/><path d="M157 14l5-9M154 17l-2-10M151 22l-6-8" stroke="${D}" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="100" cy="95" r="56" fill="${T}"/>
<path d="M46 88q9 2 13 9M45 102q9 0 14 6M154 88q-9 2-13 9M155 102q-9 0-14 6" stroke="${D}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
<path d="M100 42v15M86 45q2 7 1 13M114 45q-2 7-1 13M72 52q4 6 5 12M128 52q-4 6-5 12" stroke="${D}" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M100 66C95 74 92 82 84 90C66 96 60 112 68 126C78 142 122 142 132 126C140 112 134 96 116 90C108 82 105 74 100 66Z" fill="${W}"/>
<g class="eyes-open"><circle cx="77" cy="94" r="11" fill="#b4c26f" stroke="#7a8a3c" stroke-width="1.5"/><circle cx="123" cy="94" r="11" fill="#b4c26f" stroke="#7a8a3c" stroke-width="1.5"/><ellipse cx="77" cy="94" rx="3.6" ry="8" fill="#1b1a12"/><ellipse cx="123" cy="94" rx="3.6" ry="8" fill="#1b1a12"/><circle cx="73" cy="90" r="2.6" fill="#fff"/><circle cx="119" cy="90" r="2.6" fill="#fff"/></g>
<g class="eyes-happy"><path d="M65 97q12-16 24 0M111 97q12-16 24 0" stroke="${D}" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>
<ellipse class="cheeks" cx="66" cy="114" rx="9" ry="5.5" fill="#ff8fb1"/><ellipse class="cheeks" cx="134" cy="114" rx="9" ry="5.5" fill="#ff8fb1"/>
<path d="M93 106h14l-7 9z" fill="#f2a29e"/><circle cx="96.5" cy="108.5" r="1.2" fill="#5b3a38"/><circle cx="102.5" cy="108" r="1.1" fill="#5b3a38"/><circle cx="100" cy="112" r="1" fill="#5b3a38"/><path d="M100 108v6" stroke="#5b3a38" stroke-width="1.2"/>
<ellipse class="tongue" cx="100" cy="126" rx="6" ry="5" fill="#ff7a9c"/><path d="M100 115q-8 10-17 3M100 115q8 10 17 3" stroke="#3d2547" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M64 108h-30M64 116l-26 9M136 108h30M136 116l26 9M64 100l-24-6M136 100l24-6" stroke="#fff" stroke-opacity=".85" stroke-width="1.8" stroke-linecap="round"/>
<g class="halo"><ellipse cx="100" cy="6" rx="30" ry="8" fill="none" stroke="#fff0a8" stroke-opacity=".45" stroke-width="11"/><ellipse cx="100" cy="6" rx="30" ry="8" fill="none" stroke="#ffd45e" stroke-width="5"/></g></svg>`;
}
function pawsFor(f, d, mark) {
  let h = '';
  [68, 106].forEach((x, k) => {
    h += `<rect x="${x}" y="166" width="26" height="34" rx="13" fill="${mark === 'patch' && k ? d : f}" stroke="#2b1a3a" stroke-opacity=".22" stroke-width="2"/>`;
    if (mark === 'stripe') h += `<path d="M${x + 4} 174q9 4 18 0M${x + 4} 182q9 4 18 0" stroke="${d}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    if (mark === 'spots') h += `<circle cx="${x + 9}" cy="177" r="4" fill="${d}"/><circle cx="${x + 18}" cy="185" r="3" fill="${d}"/>`;
    if (mark === 'mask') h += `<path d="M${x} 187h26q-2 13-13 13t-13-13z" fill="${d}" opacity=".85"/>`;
    h += `<path d="M${x + 9} 191v7M${x + 17} 191v7" stroke="#2b1a3a" stroke-opacity=".35" stroke-width="1.8" stroke-linecap="round"/>`;
  });
  return h;
}
function catSVG(i) {
  if (CATS[i].o.custom === 'tiberio') return tiberioSVG();
  const c = CATS[i], o = c.o, f = c.fur, d = o.mc || '#3d2547', fat = 40, eye = o.eye || '#3d2547', earC = o.mark === 'mask' ? d : f, hs = o.mark === 'patch' ? '#fff' : '#3d2547';
  const ears = o.ear === 'r' ? `<circle cx="62" cy="46" r="22" fill="${earC}"/><circle cx="138" cy="46" r="22" fill="${earC}"/><circle cx="62" cy="48" r="12" fill="#ffb3c1"/><circle cx="138" cy="48" r="12" fill="#ffb3c1"/>`
    : o.ear === 't' ? `<polygon points="48,76 40,-4 98,46" fill="${earC}"/><polygon points="152,76 160,-4 102,46" fill="${earC}"/><polygon points="54,60 50,16 82,46" fill="#ffb3c1"/><polygon points="146,60 150,16 118,46" fill="#ffb3c1"/>`
    : `<polygon points="50,72 54,16 98,48" fill="${earC}"/><polygon points="150,72 146,16 102,48" fill="${earC}"/><polygon points="60,58 62,32 84,48" fill="#ffb3c1"/><polygon points="140,58 138,32 116,48" fill="#ffb3c1"/>`;
  const mark = ({ stripe: `<path d="M100 42v14M84 46l3 12M116 46l-3 12" stroke="${d}" stroke-width="6" stroke-linecap="round"/>`,
    patch: `<circle cx="124" cy="86" r="24" fill="${d}"/>`, mask: `<ellipse cx="100" cy="112" rx="26" ry="20" fill="${d}" opacity=".85"/>`,
    spots: `<circle cx="70" cy="60" r="5" fill="${d}"/><circle cx="128" cy="56" r="6" fill="${d}"/><circle cx="100" cy="50" r="4" fill="${d}"/><circle cx="76" cy="168" r="7" fill="${d}"/><circle cx="130" cy="160" r="6" fill="${d}"/>` })[o.mark] || '';
  const fluff = o.fluff ? `<path d="M46 100l-16 6 16 6zM46 118l-16 6 16 4zM154 100l16 6-16 6zM154 118l16 6-16 4z" fill="${f}"/>` : '';
  const acc = ({
    bell: '<path d="M64 140q36 22 72 0" stroke="#ff6f9c" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="100" cy="158" r="8" fill="#ffd34d" stroke="#e5a400" stroke-width="2"/>',
    bow: '<path d="M148 44l22-14v28zM148 44l-22-14v28z" fill="#ff6f9c"/><circle cx="148" cy="44" r="6" fill="#ff3d7f"/>',
    scarf: '<path d="M62 140q38 20 76 0l-4 16q-34 18-68 0z" fill="#ff5d5d"/><rect x="118" y="146" width="16" height="36" rx="6" fill="#ff5d5d"/>',
    glasses: '<g fill="none" stroke="#e9e4ff" stroke-width="4"><circle cx="78" cy="92" r="15"/><circle cx="122" cy="92" r="15"/><path d="M93 92h14"/></g>',
    flower: '<g transform="translate(60 42)"><circle cx="-8" r="7" fill="#fff"/><circle cx="8" r="7" fill="#fff"/><circle cy="-8" r="7" fill="#fff"/><circle cy="8" r="7" fill="#fff"/><circle r="5" fill="#ffd34d"/></g>',
    bandana: '<path d="M62 138h76l-38 38z" fill="#4aa3ff"/><circle cx="100" cy="150" r="3" fill="#fff"/><circle cx="84" cy="146" r="3" fill="#fff"/><circle cx="116" cy="146" r="3" fill="#fff"/>',
    phones: '<path d="M48 90q0-60 52-60t52 60" stroke="#2b2433" stroke-width="8" fill="none"/><rect x="38" y="80" width="18" height="34" rx="8" fill="#ff6f9c"/><rect x="144" y="80" width="18" height="34" rx="8" fill="#ff6f9c"/>',
    witch: '<path d="M58 52q42-14 84 0L112 4H88z" fill="#3b2a55"/><rect x="54" y="46" width="92" height="10" rx="5" fill="#3b2a55"/><rect x="88" y="34" width="24" height="8" fill="#ffb347"/>',
    wiz: '<path d="M62 54q38-12 76 0L100-16z" fill="#5b3fd6"/><path d="M96 20l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd34d"/><rect x="56" y="48" width="88" height="9" rx="4" fill="#5b3fd6"/>',
    crown: '<path d="M72 50l8-24 20 14 20-14 8 24z" fill="#ffd34d" stroke="#e5a400" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="42" r="4" fill="#ff6f9c"/>',
    tie: '<path d="M100 152l-14-10v20zM100 152l14-10v20z" fill="#ff5d5d"/><circle cx="100" cy="152" r="5" fill="#c43c3c"/>',
    shades: '<path d="M60 84h80v10q-10 14-24 4l-2-6h-28l-2 6q-14 10-24-4z" fill="#1b1021"/><path d="M64 88h22" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>',
    party: '<path d="M100-6l-26 56h52z" fill="#ff6f9c"/><circle cx="100" cy="-6" r="6" fill="#ffd34d"/><path d="M86 30h28M79 42h42" stroke="#fff" stroke-width="4"/>',
    halo: '<ellipse cx="100" cy="30" rx="30" ry="8" fill="none" stroke="#ffd34d" stroke-width="6"/>'
  })[o.acc] || '';
  const back = (o.aura ? `<circle cx="100" cy="110" r="92" fill="${f}" opacity=".22"/>` : '') + (o.wings ? '<path d="M48 130q-52-8-44-62q30 6 52 36zM152 130q52-8 44-62q-30 6-52 36z" fill="#fff" opacity=".85"/>' : '');
  const wh = 'stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"';
  return `<svg class="cat-svg" viewBox="0 0 200 200">${back}<path class="tail" d="M150 165c34-4 38-42 14-54" stroke="${f}" stroke-width="15" fill="none" stroke-linecap="round"/>
<ellipse cx="100" cy="158" rx="${fat + 16}" ry="${fat}" fill="${f}"/>${pawsFor(f, d, o.mark)}${ears}<circle cx="100" cy="95" r="56" fill="${f}"/>${fluff}${mark}
<g class="eyes-open"><circle cx="78" cy="92" r="10" fill="${eye}"/><circle cx="122" cy="92" r="10" fill="${eye}"/><circle cx="78" cy="93" r="5.5" fill="#1b1021"/><circle cx="122" cy="93" r="5.5" fill="#1b1021"/><circle cx="75" cy="88" r="3" fill="#fff"/><circle cx="119" cy="88" r="3" fill="#fff"/></g>
<g class="eyes-happy"><path d="M66 95q12-16 24 0M110 95q12-16 24 0" stroke="${hs}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
<ellipse class="cheeks" cx="60" cy="110" rx="10" ry="6" fill="#ff6f9c"/><ellipse class="cheeks" cx="140" cy="110" rx="10" ry="6" fill="#ff6f9c"/>
<path d="M94 104h12l-6 7z" fill="#ff6f9c"/><ellipse class="tongue" cx="100" cy="124" rx="6" ry="5" fill="#ff6f9c"/>
<path d="M100 111q-8 11-17 3M100 111q8 11 17 3" stroke="#2b1a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M60 104h-26M60 112l-24 8M140 104h26M140 112l24 8" ${wh}/>${acc}</svg>`;
}
function renderStrip() {
  const n = nextIdx(), last = n < 0 ? CATS.length : Math.min(CATS.length, n + 6); let h = '';
  for (let i = 0; i < last; i++) h += `<button class="chip ${S.cats[i] ? '' : 'locked'} ${i === (prevIdx >= 0 ? prevIdx : S.cur) ? 'sel' : ''} ${i === n ? 'next' : ''}" data-cat="${i}">${catSVG(i)}<small>${CATS[i].name}</small>${S.cats[i] ? '<small class="cp"></small>' : ''}${i === n ? '<i class="badge" hidden>1</i>' : ''}</button>`;
  if (last < CATS.length) h += `<div class="chip more"><b>+${CATS.length - last}</b><small>🐱🐱🐱</small></div>`;
  $('strip').innerHTML = h; const sel = document.querySelector('.chip.sel'); if (sel) $('strip').scrollLeft = sel.offsetLeft - $('strip').clientWidth / 2 + 32;
}
const isPv = () => prevIdx >= 0 && !S.cats[prevIdx]; // viewing a locked cat
const lockedCard = () => `<div class="card"><span class="ico">🔒</span><div class="info"><b>${CATS[prevIdx].name}</b><small>${t('lockedShop', { n: CATS[prevIdx].name })}</small></div></div>`;
let lastLockToast = 0;
function lockShake() { const b = $('catBtn'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); if (Date.now() - lastLockToast > 1500) { lastLockToast = Date.now(); toast(t('lockedCat')); } }
function renderCat() {
  const pv = prevIdx >= 0 && !S.cats[prevIdx], i = pv ? prevIdx : S.cur; // pv = previewing a locked cat (silhouette + lock + name)
  $('catBtn').innerHTML = catSVG(i) + (pv ? '<span class="lockbadge">🔒</span>' : ''); $('catBtn').classList.toggle('silh', pv); $('stage').classList.toggle('pv', pv);
  const bh = $('buyHere'); bh.hidden = !(pv && i === nextIdx()); bh.innerHTML = `${t('buy')} · ${PC} ${fmt(CATS[i].price)}`;
  $('catName').innerHTML = pv ? `🔒 ${CATS[i].name} · ${PC} ${fmt(CATS[i].price)}` : '#' + (i + 1) + ' ' + CATS[i].name + ' · <span id="catProd"></span>';
}
function renderShop() {
  if (isPv()) { $('tab-shop').innerHTML = lockedCard(); return; }
  const modes = [1, 10, 100, 'max'];
  $('tab-shop').innerHTML = `<div class="modes">${modes.map(m => `<button data-m="${m}" class="${m === buyMode ? 'on' : ''}">${m === 'max' ? 'Max' : 'x' + m}</button>`).join('')}</div>` +
    BUILDINGS.map((b, j) => { const n = S.own[S.cur][j], nm = nextMs(n); return `<div class="row shoprow"><div class="ico2"><span class="ico">${b.e}</span><i class="cnt">${n}</i></div><div class="info"><b>${t(b.k)}</b><small class="l2">+${PC}${fmtP(prod(S.cur, j))}/s${S.upg[j] ? ` <span class="up">⬆+${S.upg[j]}%</span>` : ''}${n >= MS[0] ? ` <span class="up">×${msMult(n)}</span>` : ''}</small>${nm ? `<small class="l3 ms">${t('nextX2', { n: nm })}</small>` : ''}</div><button class="buy" data-b="${j}">${btnHTML(bulk(S.cur, j, buyMode))}</button></div>`; }).join('');
}
function renderUpg() {
  const ck = (k, ico, nm, ds, cost, lvl) => `<div class="row"><span class="ico">${ico}</span><div class="info"><b>${t(nm)}</b><small>${t(ds)} · ${t('upgLvl')} ${lvl}</small></div><button class="buy" data-k="${k}">${PC} ${cost === Infinity ? 'MAX' : fmt(cost)}</button></div>`;
  const rowPaw = ck('paw', FUR_PAW, 'pawName', 'pawDesc', pawCost(), S.paw), rowGold = ck('gold', GOLD_PAW, 'goldName', 'goldDesc', goldCost(), S.gold);
  const bld = BUILDINGS.map((b, j) => `<div class="row"><span class="ico">${b.e}</span><div class="info"><b>${t('upgDesc', { b: t(b.k) })}</b><small>${t('upgLvl')} ${S.upg[j]} · +${PC}${fmtP(0.01 * prodJ(j))}/s</small></div><button class="buy" data-u="${j}">${PC} ${fmt(uCost(j))}</button></div>`).join('');
  const pawMax = S.paw >= PAW_MAX, goldMax = S.gold >= GOLD_MAX; // las de clic que ya están al máximo pasan al fondo de la lista
  $('tab-upg').innerHTML = (pawMax ? '' : rowPaw) + (goldMax ? '' : rowGold) + (pawMax ? rowPaw : '') + (goldMax ? rowGold : '');
}
// Pile of purchased items behind the cat (max PILE_CAP per building); each second they bob and show the CPS they make
const PILE_X = [11, 30.5, 50, 69.5, 89];
const SLOTS = []; // pyramid slots, bottom row first, each row filled from the center outwards
for (let r = 0; r < 8; r++) { const m = 8 - r; Array.from({ length: m }, (_, p) => p - (m - 1) / 2).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b).forEach(x => SLOTS.push({ r, x })); }
function renderPile() {
  let h = ''; BUILDINGS.forEach((b, j) => { const n = Math.min(S.own[S.cur][j], PILE_CAP); if (!n) return; const sl = SLOTS.slice(0, n); let rows = '';
    for (let r = 0; r < 8; r++) { const it = sl.filter(q => q.r === r).map(q => `<span class="pi" style="--x:${q.x};--r:${r}">${b.e}</span>`).join(''); if (it) rows += `<div class="prow" style="animation-delay:${r * 0.12}s">${it}</div>`; }
    h += `<div class="pyr" data-pg="${j}" style="left:${PILE_X[j]}%">${rows}</div>`; });
  $('pile').innerHTML = h;
}
function pileTick() {
  if (isPv()) return;
  BUILDINGS.forEach((b, j) => { const own = S.own[S.cur][j]; const el = own && document.querySelector(`[data-pg="${j}"]`); if (!el) return;
    const r = el.getBoundingClientRect(); floatText(r.left + r.width / 2, r.top, '+' + fmt(own * prod(S.cur, j) * mult()), 'mini'); });
}
function renderHeaven() {
  const g = haloGain();
  $('tab-heaven').innerHTML = `<div class="card col"><div class="ico big">${HALO}</div><b>${t('heaven')}</b><small>${t('heavenDesc', { b: HALO_BONUS * 100 })}</small>
<div class="stats"><span>${HALO} ${fmt(S.halos)}</span><span>x${gm() < 100 ? gm().toFixed(2) : fmt(gm())}</span></div><button id="ascend" class="${g > 0 ? 'can' : ''}">${t('ascend')} (+${fmt(g)} ${HALO})</button>
<small id="hNext">${t('ascendHint', { v: fmt(haloNeed(S.halos + g + 1)) })}</small><small id="hAll"></small></div>`;
}
function renderAll() { renderCat(); renderStrip(); renderShop(); renderUpg(); renderPile(); renderHeaven(); renderMinigames(); applyI18n(); $('sndChk').checked = S.sound; $('musChk').checked = S.music; $('volRng').value = Math.round(S.vol * 100); refresh(); }
function bumpBtn(j) { const b = document.querySelector(`[data-b="${j}"]`); if (b) b.classList.add('bump'); }

const setHTML = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
// ---- Notification bubbles: items that became affordable while their tab was closed (cleared when the tab is opened)
const wasAff = {}, unseen = { shop: new Set(), upg: new Set(), heaven: new Set() }; let curTab = 'shop', notifCat = -1;
function updateNotif() {
  const items = [['upg', 'paw', S.coins >= pawCost()], ['upg', 'gold', S.coins >= goldCost()], ['heaven', 'halo', haloGain() >= 1]]; // heaven: you can ascend now
  BUILDINGS.forEach((b, j) => { items.push(['shop', S.cur + ':b' + j, S.coins >= bulk(S.cur, j, 1).cost]); });
  const silent = notifCat !== -1 && notifCat !== S.cur; notifCat = S.cur; // switching cats must not raise bubbles
  if (silent) { unseen.shop.clear(); unseen.upg.clear(); }
  const folded = document.body.classList.contains('pcol'); // con el panel plegado (tocar la pestaña activa) la pestaña activa también cuenta como cerrada
  items.forEach(([tab, key, aff]) => { if ((!silent || tab === 'heaven') && aff && !wasAff[key] && (curTab !== tab || folded)) unseen[tab].add(key); if (!aff) unseen[tab].delete(key); wasAff[key] = aff; });
  [['bShop', 'shop'], ['bUpg', 'upg'], ['bHeaven', 'heaven']].forEach(([id, tab]) => { const e = $(id), n = unseen[tab].size; e.hidden = !n; e.textContent = n; });
}
const viewIdx = () => prevIdx >= 0 ? prevIdx : S.cur;
const nipOnNow = () => Date.now() < S.nip.until; // mientras hay Catnip activo no se cambia de gato
const lastNav = () => { const n = nextIdx(); return n < 0 ? CATS.length - 1 : Math.min(CATS.length - 1, n + 6); };
let sliding = false;
function slideTo(d, apply) { // slide the cat, its name and its pyramid out, swap, slide the new ones in
  if (sliding) return; sliding = true; const els = ['catBtn', 'catName', 'pile'].map($), dir = d > 0 ? 1 : -1;
  els.forEach(e => { e.style.transition = 'transform .16s ease-in, opacity .16s'; e.style.transform = `translateX(${-dir * 110}%)`; e.style.opacity = 0; });
  setTimeout(() => { apply(); els.forEach(e => { e.style.transition = 'none'; e.style.transform = `translateX(${dir * 110}%)`; e.style.opacity = 0; }); void els[0].offsetWidth;
    els.forEach(e => { e.style.transition = 'transform .32s cubic-bezier(.2,.9,.3,1), opacity .25s'; e.style.transform = ''; e.style.opacity = ''; });
    setTimeout(() => { sliding = false; els.forEach(e => e.style.transition = ''); }, 340); }, 170);
}
function goCat(d) { // arrows next to the cat: right = next cat (up to the first locked ones), left = previous
  if (nipOnNow()) { toast(t('nipLock')); return; } const i = viewIdx() + d; if (i < 0 || i > lastNav() || sliding) return; Snd.init();
  slideTo(d, () => { if (S.cats[i]) { S.cur = i; prevIdx = -1; } else { prevIdx = i; if (i !== nextIdx()) toast(t('needPrev')); } renderAll(); });
}
// Light per-tick update (no DOM rebuild): numbers, affordability, bar
function refresh() {
  $('coins').textContent = fmt(S.coins); $('cps').textContent = fmt(base * mult()); $('dia').textContent = fmt(S.diamonds);
  setHTML($('nextWave'), t('nextWave', { v: PC + ' ' + fmt(waveNeed()) + t('perSec') }));
  document.querySelectorAll('[data-b]').forEach(b => { const q = bulk(S.cur, +b.dataset.b, buyMode); b.classList.toggle('can', S.coins >= q.cost); if (buyMode === 'max') { const bc = b.querySelector('.bc'), bn = b.querySelector('.bn'), a = fmt(q.cost), c2 = '×' + q.n; if (bc.textContent !== a) bc.textContent = a; if (bn.textContent !== c2) bn.textContent = c2; } });
  document.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('can', S.coins >= (b.dataset.k === 'paw' ? pawCost() : goldCost())));
  document.querySelectorAll('[data-u]').forEach(b => b.classList.toggle('can', S.coins >= uCost(+b.dataset.u)));
  const n = nextIdx(), bar = $('nextBar'), txt = $('nextTxt'), bt = $('buyCat');
  if (n < 0) { bar.style.width = '100%'; txt.textContent = t('allCats'); bt.hidden = true; }
  else { const p = CATS[n].price, r = Math.min(1, S.coins / p); bar.style.width = (r * 100) + '%'; txt.textContent = `${t('nextCat')}: ${CATS[n].name} · ${fmt(Math.min(S.coins, p))}/${fmt(p)}`;
    bt.hidden = S.coins < p; bt.textContent = t('buy') + ' 🐱'; }
  const nip = Date.now() < S.nip.until, left = Math.ceil((S.nip.until - Date.now()) / 1000); dailyReset();
  $('app').classList.toggle('nip', nip); $('nipBadge').hidden = !nip; if (nip) $('nipBadge').textContent = `🌿 x${NIP_MULT} · ${left}s`;
  $('nipTimer').textContent = nip ? `${t('active')}: ${left}s` : ''; const p = nipPrice(), bn = $('buyNip');
  bn.textContent = '💎 ' + fmt(p); bn.classList.toggle('can', S.diamonds >= p);
  const nm = $('nipMain'); nm.classList.toggle('on', nip); nm.classList.toggle('can', S.freeNip > 0 || S.diamonds >= p); $('nipMainSub').textContent = nip ? `${left}s` : 'x' + NIP_MULT; nm.style.setProperty('--p', nip ? Math.min(100, (S.nip.until - Date.now()) / (NIP_SECONDS * 10)) : 0); $('nipMainPrice').textContent = S.freeNip > 0 ? `🌿 ${t('free')} x${S.freeNip}` : '💎 ' + fmt(p);
  const as = $('ascend'); if (as) { const g = haloGain(); setHTML(as, `${t('ascend')} (+${fmt(g)} ${HALO})`); as.classList.toggle('can', g > 0); }
  updateNotif();
  const nipOn = Date.now() < S.nip.until; $('x7').classList.toggle('on', nipOn); const synthOn = nipOn && S.music && (!AUDIO.catnip || Bgm.fail.catnip); if (synthOn && !Snd.mt) Snd.musicStart(); if (!synthOn && Snd.mt) Snd.musicStop();
  Bgm.want(S.music ? (nipOn ? 'catnip' : combo >= COMBO_MAX ? 'combo' : 'idle') : null);
  const rd = new Date(now()); rd.setHours(24, 0, 0, 0); const rs = Math.max(0, Math.floor((rd - now()) / 1000)), p2 = v => String(v).padStart(2, '0');
  $('nipReset').textContent = `↻ ${p2(Math.floor(rs / 3600))}:${p2(Math.floor(rs % 3600 / 60))}:${p2(rs % 60)}`;
  const wq = Math.floor(wheelLeft() / 1000), fr = S.daily.free < 1, hm = `${p2(Math.floor(wq / 3600))}:${p2(Math.floor(wq % 3600 / 60))}`; $('wBadge').hidden = !fr; $('wheelSub').textContent = fr ? t('free').toUpperCase() : hm;
  const sn = $('stNext'); if (sn) sn.textContent = `${p2(Math.floor(rs / 3600))}:${p2(Math.floor(rs % 3600 / 60))}:${p2(rs % 60)}`;
  const wn = $('wNext'); if (wn) wn.textContent = `${t('nextFree')} ${hm}:${p2(wq % 60)}`;
  const vi = viewIdx(), nn = nextIdx(), canCat = nn >= 0 && S.coins >= CATS[nn].price; $('catPrev').disabled = vi <= 0; $('catNext').disabled = vi >= lastNav();
  $('buyHere').classList.toggle('can', canCat); const cb = document.querySelector('.chip.next .badge'); if (cb) cb.hidden = !canCat;
  const cpEl = $('catProd'); if (cpEl) setHTML(cpEl, PC + ' ' + fmt(catProd(S.cur) * mult()) + t('perSec'));
  document.querySelectorAll('.chip .cp').forEach(el => { const tx = fmt(catProd(+el.parentElement.dataset.cat) * mult()) + t('perSec'); if (el._t !== tx) { el._t = tx; el.textContent = tx; } });
  const hn = $('hNext'); if (hn) { hn.textContent = t('ascendHint', { v: fmt(haloNeed(S.halos + haloGain() + 1)) }); $('hAll').textContent = t('allTime', { v: fmt(S.all) }); }
}
let toastT; function toast(m) { const e = $('toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2200); }
function floatText(x, y, txt, cls) { const e = document.createElement('div'); e.className = 'float ' + (cls || ''); e.textContent = txt; e.style.left = x + 'px'; e.style.top = y + 'px';
  e.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); document.body.appendChild(e); e.addEventListener('animationend', () => e.remove()); }

/* ============================ EVENTS ============================ */
let happyT;
$('stage').addEventListener('pointerdown', e => {
  e.preventDefault(); Snd.init(); if (isPv()) return lockShake(); const now = Date.now(); combo = now - lastTap < 700 ? Math.min(combo + 1, COMBO_MAX) : 1; lastTap = now;
  const crit = Math.random() < CRIT_CHANCE, v = clickVal() * (1 + combo * 0.01) * (crit ? CRIT_MULT : 1); gain(v); S.clicks++; Snd.pop(1 + combo * 0.012); haptic(); showCombo(crit);
  if (Math.random() < 0.06) Snd.meow();
  const st = $('stage'), svg = $('catBtn').firstElementChild; st.classList.add('happy'); clearTimeout(happyT); happyT = setTimeout(() => st.classList.remove('happy'), 700);
  svg.classList.remove('scratch'); void svg.getBoundingClientRect(); svg.classList.add('scratch');
  floatText(e.clientX, e.clientY - 20, (crit ? t('crit') + ' ' : '') + '+' + fmt(v) + ' ' + t(Math.abs(v - 1) < 1e-9 ? 'coin' : 'coins'), crit ? 'big' : '');
  if (Math.random() < 0.5) floatText(e.clientX + (Math.random() * 80 - 40), e.clientY - 40, ['❤️', '✨', '💖'][Math.floor(Math.random() * 3)], 'heart');
});
$('catBtn').addEventListener('animationend', e => e.target.classList && e.target.classList.remove('scratch'));
$('strip').addEventListener('click', e => { const c = e.target.closest('[data-cat]'); if (!c) return; const i = +c.dataset.cat; if (i === viewIdx() || sliding) return; if (nipOnNow()) { toast(t('nipLock')); return; }
  slideTo(i > viewIdx() ? 1 : -1, () => { if (S.cats[i]) { S.cur = i; prevIdx = -1; } else prevIdx = i; renderAll(); if (!S.cats[i] && i !== nextIdx()) toast(t('needPrev')); }); });
const shake = el => { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); };
$('buyCat').addEventListener('click', buyCat);
$('buyHere').addEventListener('click', () => { const n = nextIdx(); if (n >= 0 && S.coins < CATS[n].price) { toast(t('needCoins')); shake($('buyHere')); } else buyCat(); });
$('catPrev').addEventListener('click', () => goCat(-1)); $('catNext').addEventListener('click', () => goCat(1));
['catPrev', 'catNext', 'buyHere'].forEach(id => $(id).addEventListener('pointerdown', e => e.stopPropagation())); // buttons inside the stage are not cat taps
$('strip').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $('strip').scrollLeft += e.deltaY; } }, { passive: false }); // mouse wheel scrolls the strip on PC
$('buyNip').addEventListener('click', buyNip);
$('tab-shop').addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) { buyMode = m.dataset.m === 'max' ? 'max' : +m.dataset.m; renderShop(); return; } const b = e.target.closest('[data-b]'); if (b) buyBuilding(+b.dataset.b); });
$('tab-upg').addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) return buyClickUpg(k.dataset.k); const b = e.target.closest('[data-u]'); if (b) buyUpgrade(+b.dataset.u); });
const TAB_ORDER = ['shop', 'upg', 'play', 'heaven', 'set']; let tabT = 0;
function openTab(n) { // old panel fades/slides out, new one slides in from the side you are heading to, rows pop in one after another
  clearTimeout(tabT); const vis = [...document.querySelectorAll('.panel')].filter(p => !p.hidden); vis.forEach(p => { p.style.cssText = ''; });
  const old = vis[0], nu = $('tab-' + n), oldName = old ? old.id.slice(4) : n;
  document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === n));
  if (n === 'heaven') renderHeaven(); if (n === 'play') renderMinigames(); if (n === 'shop') renderShop(); if (n === 'upg') renderUpg(); curTab = n; if (unseen[n]) unseen[n].clear();
  if (old === nu) return;
  const dir = TAB_ORDER.indexOf(n) >= TAB_ORDER.indexOf(oldName) ? 1 : -1;
  vis.forEach(p => { if (p !== old) p.hidden = true; });
  const show = () => { if (old) { old.hidden = true; old.style.cssText = ''; } nu.style.setProperty('--sx', dir * 34 + 'px'); nu.hidden = false; nu.classList.remove('in'); void nu.offsetWidth; nu.classList.add('in'); };
  if (old && !document.hidden) { old.style.transition = 'opacity .12s ease-in, transform .12s ease-in'; old.style.opacity = 0; old.style.transform = `translateX(${-dir * 26}px)`; tabT = setTimeout(show, 120); } else show();
}
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) openTab(b.dataset.tab); });
$('nipMain').addEventListener('pointerdown', e => e.stopPropagation()); // tapping the button must not count as a cat tap
$('diaBtn').addEventListener('click', () => openTab('play'));
$('nipMain').addEventListener('click', () => { dailyReset(); if (S.freeNip > 0) useFreeNip(); else if (S.diamonds >= nipPrice()) buyNip(); else { toast(t('needDia')); openTab('play'); } });
$('tab-heaven').addEventListener('click', e => { if (e.target.closest('#ascend')) ascend(); });

// Settings
$('langSel').innerHTML = Object.entries(LANG_NAMES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
$('langSel').addEventListener('change', e => { lang = S.lang = e.target.value; S.langSet = 1; save(); renderAll(); }); // al elegir idioma a mano, ya no se cambia solo
$('sndChk').addEventListener('change', e => { S.sound = e.target.checked; save(); });
$('musChk').addEventListener('change', e => { S.music = e.target.checked; save(); });
$('volRng').addEventListener('input', e => { S.vol = e.target.value / 100; Snd.setVol(); });
$('volRng').addEventListener('change', () => { Snd.init(); Snd.pop(); save(); });
$('expFile').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportCode()], { type: 'text/plain' }));
  a.download = 'purr-tycoon-backup-' + today() + '.txt'; document.body.appendChild(a); a.click(); a.remove(); });
$('expCopy').addEventListener('click', async () => { const c = exportCode(); try { await navigator.clipboard.writeText(c); } catch (e) { $('impTxt').value = c; $('impTxt').select(); document.execCommand('copy'); } toast(t('copied')); });
$('impBtn').addEventListener('click', () => importText($('impTxt').value));
$('impFileBtn').addEventListener('click', () => $('impFile').click());
$('impFile').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => importText(String(r.result)); r.readAsText(f); e.target.value = ''; });
$('resetBtn').addEventListener('click', () => askConfirm(t('confirmReset'), ok => { if (ok) { const ls = S.langSet; S = defState(); S.lang = lang; S.langSet = ls; recalc(); save(true); renderAll(); } }));

/* ============ AD PROVIDERS ============
   Fill ADS_CONFIG when you get approved. Telegram -> Adsgram (block id from partner.adsgram.ai). Website -> Google "H5 Games Ads" (needs an approved AdSense account
   and its script in index.html). Providers are tried in order until one has an ad; the anti-abuse rules (AdGate) apply to all of them. Keep DEV_ADS = false in production. */
const ADS_CONFIG = { adsgramBlockId: '', adsenseH5: false };
const IN_TG = !!(tg && tg.initData); let adsCtl = null;
const AD_PROVIDERS = [
  { name: 'adsgram', ready: () => IN_TG && !!ADS_CONFIG.adsgramBlockId && !!window.Adsgram, show: () => { adsCtl = adsCtl || window.Adsgram.init({ blockId: ADS_CONFIG.adsgramBlockId }); return adsCtl.show().then(() => true, () => false); } }, // resolves only if the ad was watched to the end
  { name: 'adsense-h5', ready: () => !IN_TG && ADS_CONFIG.adsenseH5 && typeof window.adBreak === 'function', show: () => new Promise(res => { let ok = false; window.adBreak({ type: 'reward', name: 'game-reward', beforeReward: showAd => showAd(), adViewed: () => { ok = true; }, adDismissed: () => {}, adBreakDone: () => res(ok) }); }) }
];
/* ============================ ADS & MINI-GAMES API (future) ============================ */
// Public hooks for the upcoming modules.
window.CatGame = {
  getState: () => S,
  addDiamonds(n) { S.diamonds += n; save(); },          // call when a mini-game awards diamonds
  Ads: {
    // TODO (REWARDED ADS): integrate the ad network SDK here (e.g. Adsgram / Monetag for Telegram).
    // Must resolve true only if the user finished the ad. Used by mini-game helpers.
    async showRewarded(placement) { if (DEV_ADS) return fakeAd(); for (const p of AD_PROVIDERS) { if (!p.ready()) continue; try { if (await p.show(placement)) return true; } catch (e) {} } return false; } // placement: 'spin' | 'dbl' | 'off' | 'help' | 'last' | 'more' | 'wdbl'
  }
};

/* ============================ BOOT ============================ */
/* ============ YOUR OWN AUDIO (optional) ============
   Create a folder named "audio" next to index.html and put your files there with these names (extension m4a, mp3, ogg or wav):
   idle (normal background loop) - combo (x50 combo loop) - catnip (Catnip loop) - meow1, meow2, meow3... (cat sounds, numbered without gaps).
   Missing files are simply skipped (Catnip falls back to the built-in music). Loops: 45-90 s, ~128 kbps, trimmed with no silence at the ends. Priority: catnip > combo > idle. See audio/LEEME.txt */
const AUDIO_EXT = ['m4a', 'mp3', 'ogg', 'wav'], AUDIO = { idle: 'idle', combo: 'combo', catnip: 'catnip', meows: 6 }; // names without extension; meows = how many meowN files to look for
async function loadAudio(name) { for (const ext of AUDIO_EXT) { try { const r = await fetch('audio/' + name + '.' + ext); if (!r.ok) continue; return await Snd.ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) {} } return null; }
const Bgm = {
  bufs: {}, fail: {}, cur: null, node: null,
  async want(k) {
    const c = Snd.ctx; if (!c || k === this.cur) return; this.cur = k; this.fade(); if (!k || !AUDIO[k]) return;
    if (this.bufs[k] === undefined) { this.bufs[k] = null; const b = await loadAudio(AUDIO[k]); if (b) this.bufs[k] = b; else this.fail[k] = true; }
    if (this.cur !== k || !this.bufs[k]) return;
    const sp = c.createBufferSource(), g = c.createGain(); sp.buffer = this.bufs[k]; sp.loop = true; g.gain.value = 0; sp.connect(g); g.connect(Snd.out); sp.start(); g.gain.linearRampToValueAtTime(0.5, c.currentTime + 1); this.node = { sp, g };
  },
  fade() { if (!this.node) return; const { sp, g } = this.node, c = Snd.ctx; this.node = null; g.gain.cancelScheduledValues(c.currentTime); g.gain.linearRampToValueAtTime(0, c.currentTime + 0.8); sp.stop(c.currentTime + 0.9); }
};
Object.assign(Snd, {
  setVol() { if (this.out) this.out.gain.value = S.vol; },
  tick() { this.tone('square', 900, 700, 0.03, 0.08); },
  async loadMeows() { this.mb = []; for (let i = 1; i <= AUDIO.meows; i++) { const b = await loadAudio('meow' + i); if (!b) break; this.mb.push(b); } },
});

/* ============ ADS (anti-abuse gate) ============
   Every rewarded ad goes through AdGate: opt-in only (player taps a clearly labeled button), reward ONLY after the ad is completed,
   minimum gap between ads, daily caps per feature and in total. Counters are server-clock based, kept in Telegram CloudStorage too,
   and cannot be reset by importing an old backup. For real protection add a server that validates rewards (see notes). */
const DEV_ADS = true; // TEST MODE: fake 3-second ad. SET TO false and connect a real SDK in CatGame.Ads.showRewarded before publishing.
const AD_CFG = { gapMs: 30000, gapDbl: 6000, gapHelp: 60000, spins: 3, dbl: 10, offDbl: 3, help: Infinity, last: Infinity, more: Infinity, wdbl: Infinity, ttmore: Infinity, ttdbl: Infinity, rematch: Infinity, c4more: Infinity, c4dbl: Infinity, c4re: Infinity, wsmore: Infinity, wsdbl: Infinity, total: Infinity, tiers: [[30, 1], [60, 2], [100, 4], [Infinity, 8]] } // tiers: [ads watched today below, multiplier of the pause between ads] -> heavy users get longer pauses, never a hard stop; // gapMs: between ad-spins; gapDbl: before a x2 (shorter than the spin animation, so x2 is always ready)
const DSPIN_PRICES = [5, 8, 12], DSPIN_CAP = 3, dspinPrice = n => DSPIN_PRICES[Math.min(n, DSPIN_PRICES.length - 1)]; // spins with diamonds: 5, 8, 12 per day
const fakeAd = () => new Promise(res => { const o = document.createElement('div'); let n = 3; o.className = 'adsim'; o.innerHTML = '<div>🎬 TEST AD<br><b>3</b></div>'; document.body.appendChild(o);
  const iv = setInterval(() => { n--; o.querySelector('b').textContent = n; if (n <= 0) { clearInterval(iv); o.remove(); res(true); } }, 1000); });
const KIND = { spin: ['adSpins', 'spins'], dbl: ['dbl', 'dbl'], off: ['offDbl', 'offDbl'], help: ['help', 'help'], last: ['last', 'last'], more: ['more', 'more'], wdbl: ['wdbl', 'wdbl'], ttmore: ['ttmore', 'ttmore'], ttdbl: ['ttdbl', 'ttdbl'], rematch: ['rematch', 'rematch'], c4more: ['c4more', 'c4more'], c4dbl: ['c4dbl', 'c4dbl'], c4re: ['c4re', 'c4re'], wsmore: ['wsmore', 'wsmore'], wsdbl: ['wsdbl', 'wsdbl'] }; // [daily counter, cap name]
const helpMono = {}; // cuándo se usó cada ayuda según el cronómetro del propio aparato (no se desajusta si la hora del servidor cambia)
const helpCool = g => { // ms que faltan para la próxima ayuda EN ESE juego (g = 'wl' Palabra secreta, 'ws' Sopa de letras, 'sd' Sudoku): cada juego tiene su propia cuenta atrás
  const gap = AD_CFG.gapHelp, h = (S.helpAt && S.helpAt[g]) || 0;
  if (helpMono[g] === undefined && h > now() + 2000) { S.helpAt[g] = now(); helpMono[g] = performance.now(); } // fecha guardada en el futuro (reloj mal puesto): la cuenta empieza ahora, nunca queda congelada
  const left = helpMono[g] !== undefined ? gap - (performance.now() - helpMono[g]) : h + gap - now();
  return Math.max(0, Math.min(gap, left));
};
const HOUSE_CFG = { cap: 8, seconds: 8, ads: [ // your own promo, shown ONLY when a network ad can't be shown right now (too soon / no ad). Reward = for WATCHING, never for clicking or following.
  { title: { en: 'Thanks for playing!', es: '¡Gracias por jugar!' }, text: { en: 'New games every week. Follow us so you never miss one!', es: 'Juegos nuevos cada semana. ¡Síguenos para no perderte ninguno!' }, url: '', label: { en: 'Visit us (optional)', es: 'Visítanos (opcional)' } } // put your TikTok / channel link in url
] };
function showHouse() {
  return new Promise(res => {
    const a = HOUSE_CFG.ads[Math.floor(Math.random() * HOUSE_CFG.ads.length)], L = lang === 'es' ? 'es' : 'en', o = $('house'), go = $('houseGo'), lk = $('houseLink'); let sec = HOUSE_CFG.seconds;
    $('houseTag').textContent = t('houseTag'); $('houseLogo').innerHTML = PARROT; $('houseTitle').textContent = a.title[L]; $('houseText').textContent = a.text[L];
    lk.hidden = !a.url; if (a.url) { lk.textContent = a.label[L]; lk.href = a.url; lk.onclick = e => { if (tg && tg.openLink) { e.preventDefault(); tg.openLink(a.url); } }; }
    const hx = $('houseX'); // la X solo se ve mientras corre la cuenta atrás (cerrar antes = sin premio). Al terminar desaparece y solo queda "Reclamar premio"
    const paint = () => { go.textContent = sec > 0 ? t('houseWait', { s: sec }) : t('houseDone'); go.disabled = sec > 0; hx.hidden = sec <= 0; }; paint();
    const iv = setInterval(() => { sec--; paint(); if (sec <= 0) clearInterval(iv); }, 1000);
    go.onclick = () => { o.hidden = true; res(true); }; $('houseX').onclick = () => { clearInterval(iv); o.hidden = true; res(false); }; o.hidden = false;
  });
}
const AdGate = {
  last: 0, busy: false,
  gapFor(k) { const n = S.daily.ads, f = AD_CFG.tiers.find(x => n < x[0])[1]; return (k === 'spin' ? AD_CFG.gapMs : AD_CFG.gapDbl) * f; }, // pause between network ads grows with the ads watched today
  tooSoon(k) { return Date.now() - this.last < this.gapFor(k); },
  capped(k) { return S.daily.ads >= AD_CFG.total || S.daily[KIND[k][0]] >= AD_CFG[KIND[k][1]]; },
  done(k, net, g) { if (net) { this.last = Date.now(); S.daily.ads++; } S.daily[KIND[k][0]]++; if (k === 'help' && g) { S.helpAt[g] = now(); helpMono[g] = performance.now(); } save(true); },
  async house(k, why, g) { const d = S.daily; if (d.house >= HOUSE_CFG.cap) { toast(t(why)); return false; } this.busy = true; const ok = await showHouse(); this.busy = false; if (!ok) return false; d.house++; this.done(k, false, g); return true; },
  async show(k, g) {
    if (this.busy) { toast(t('adWait')); return false; }
    if (k === 'help' && helpCool(g) > 0) { toast(t('adWait')); return false; } // hint cooldown is a game rule: never skipped
    if (this.capped(k)) { toast(t('adLimit')); return false; }
    if (this.tooSoon(k)) return this.house(k, 'adWait', g); // too soon for the network -> own message (also gives time)
    this.busy = true; let ok = false; try { ok = await window.CatGame.Ads.showRewarded(k); } catch (e) {} this.busy = false;
    if (!ok) return this.house(k, 'adFail', g); // network has no ad right now -> own message, player keeps playing
    this.done(k, true, g); return true;
  }
};

/* ============ REWARDS: coins that scale with your production ============ */
const prizeCoins = m => Math.max(base * 60 * m, clickVal() * 40 * m); // m minutes of production (with a floor for new players)
const SREW = [{ k: 'coins', m: 3 }, { k: 'coins', m: 5 }, { k: 'dia', v: 2 }, { k: 'coins', m: 8 }, { k: 'dia', v: 3 }, { k: 'coins', m: 12 }, { k: 'nip', v: 1 }]; // daily login: minutes of production / diamonds / free catnip
const rewTxt = r => r.k === 'coins' ? `${PC} ${fmt(prizeCoins(r.m))}` : r.k === 'dia' ? `💎 ${r.v}` : '🌿 ' + (lang === 'es' ? 'Catnip Gratis' : 'Free Catnip');
function giveReward(r, x = 1) { if (r.k === 'coins') gain((r.v !== undefined ? r.v : prizeCoins(r.m)) * x); else if (r.k === 'dia') S.diamonds += r.v * x; else S.freeNip += r.v * x; }
function useFreeNip() { if (S.freeNip < 1) return; S.freeNip--; S.nip.until = Math.max(Date.now(), S.nip.until) + NIP_SECONDS * 1000; Snd.init(); Snd.fanfare(); save(true); }

/* ============ MODAL + DAILY WHEEL ============ */
const openModal = () => { $('modal').hidden = false; }, closeModal = () => { $('modal').hidden = true; };
const WPRIZES = [{ id: 'c2', k: 'coins', m: 2, w: 40 }, { id: 'c5', k: 'coins', m: 5, w: 30 }, { id: 'c10', k: 'coins', m: 10, w: 17 }, { id: 'c20', k: 'coins', m: 20, w: 3.7 },
  { id: 'da', k: 'dia', v: 5, w: 7 }, { id: 'db', k: 'dia', v: 10, w: 2 }, { id: 'nip', k: 'nip', v: 1, w: 0.3 }]; // weights = % chance. Coin prizes = minutes of YOUR production (average ~5 min, was ~12)
const WSEGS = ['c2', 'da', 'c5', 'c10', 'c2', 'db', 'c20', 'c5', 'c10', 'nip'], WCOL = ['#ff6f9c', '#7c5cff', '#ffb52e', '#35d6a0', '#ff6f9c', '#7c5cff', '#ffb52e', '#ff6f9c', '#35d6a0', '#1a8a66'], wAmt = {};
let wheelRot = 0, spinning = false, wMode = '';
function wheelHTML() {
  const n = WSEGS.length, a = 360 / n;
  const grad = WSEGS.map((_, i) => `${WCOL[i]} ${i * a}deg ${(i + 1) * a}deg`).join(',');
  const labels = WSEGS.map((id, i) => { const p = WPRIZES.find(q => q.id === id); const tx = p.k === 'coins' ? `${PC}<br>${fmt(wAmt[p.id] = prizeCoins(p.m))}` : p.k === 'dia' ? `💎<br>${p.v}` : '🌿<br>' + t('free'); return `<div class="wl" style="--a:${i * a + a / 2}deg"><span>${tx}</span></div>`; }).join('');
  return `<div class="wheel-wrap"><div class="wptr">▼</div><div class="wheel" id="wheel" style="background:conic-gradient(${grad});transform:rotate(${wheelRot}deg)">${labels}</div><div class="whub">🐱</div></div>`;
}
function renderWheel() {
  wMode = 'wheel'; const d = S.daily, free = d.free < 1, p = S.pendPrize, left = AD_CFG.spins - d.adSpins; let b = wheelHTML();
  if (p) b += `<div class="prize">${p.k === 'coins' ? '+' + PC + ' ' + fmt(p.v) : p.k === 'dia' ? '+💎 ' + p.v : '🌿 ' + (lang === 'es' ? 'Catnip Gratis' : 'Free Catnip')}</div><div class="btns"><button id="wClaim" class="go">${t('claim')}</button>${d.dbl < AD_CFG.dbl ? `<button id="wX2" class="ad">🎬 ${t('claimX2')}</button>` : ''}</div>`;
  else {
    b += `<div class="btns col"><button id="wSpin" class="${free ? 'go' : ''}" ${free ? '' : 'disabled'}>🎁 ${free ? t('spinFree') : t('freeUsed')}</button>
<button id="wSpinA" class="ad" ${left > 0 ? '' : 'disabled'}>🎬 ${t('spinAd', { n: left })}</button></div>`; }
  $('mbox').innerHTML = `<h3>🎡 ${t('wheel')}</h3>${b}<small class="adnote">${t('adNote')}</small><button class="mclose" id="wClose">✕</button>`;
}
function openWheel() { Snd.init(); renderWheel(); openModal(); }
async function spinWheel(kind) { // kind: 'free' | 'ad' | 'dia'
  if (spinning || S.pendPrize) return; const d = S.daily;
  if (kind === 'free') { if (d.free >= 1) return; d.free++; S.wheelAt = now(); }
  else if (kind === 'ad') { if (!(await AdGate.show('spin'))) return; }
  else return; // (los giros con diamantes ya no existen: solo giro gratis y giros con anuncio)
  spinning = true;
  const tot = WPRIZES.reduce((a, q) => a + q.w, 0); let r = Math.random() * tot, pr = WPRIZES[0]; for (const q of WPRIZES) { if ((r -= q.w) < 0) { pr = q; break; } }
  S.pendPrize = { k: pr.k, v: pr.k === 'coins' ? (wAmt[pr.id] || prizeCoins(pr.m)) : pr.v }; save(true); // stored right away: closing the app mid-spin never loses the prize
  const ids = WSEGS.map((id, i) => id === pr.id ? i : -1).filter(i => i >= 0), idx = ids[Math.floor(Math.random() * ids.length)], a = 360 / WSEGS.length;
  const center = idx * a + a / 2 + (Math.random() - 0.5) * a * 0.7, cur = ((wheelRot % 360) + 360) % 360; wheelRot += 360 * 8 + ((360 - center) - cur + 360) % 360;
  document.querySelectorAll('#mbox .btns button').forEach(x => x.disabled = true); const el = $('wheel'); el.style.transition = 'transform 7s cubic-bezier(.12,.75,.12,1)'; el.style.transform = `rotate(${wheelRot}deg)`;
  for (let i = 0; i < 34; i++) setTimeout(() => Snd.tick(), 7000 * Math.pow(i / 34, 1.8));
  setTimeout(() => { spinning = false; pr.k === 'coins' ? Snd.cash() : Snd.fanfare(); confetti(); renderWheel(); }, 7200);
}
function claimPrize(x) { const p = S.pendPrize; if (!p) return; S.pendPrize = null; giveReward(p, x); Snd.cash(); save(true); }
function closeWheel() { if (spinning) return; if (S.pendPrize) claimPrize(1); closeModal(); }

/* ============ WELCOME BACK: gift box + offline earnings (x2 with ad) + daily streak ============ */
let wOpened = false;
function rollStreak() { const sr = S.streak, td = today(); if (sr.day === td) return; sr.n = sr.day === dayKey(now() - 864e5) ? (sr.n % 7) + 1 : 1; sr.day = td; sr.claimed = false; }
function awayReward(sec, already = 0) {
  if (!$('modal').hidden) return; dailyReset(); rollStreak();
  const g = Math.max(0, base * Math.min(sec, OFFLINE_MAX_H * 3600) * OFFLINE_RATE - already); if (g >= 1 && sec >= 120) S.pend += g;
  if (S.pend > 0 || !S.streak.claimed) { save(); wOpened = false; renderWelcome(sec); openModal(); }
}
function renderWelcome(sec) {
  wMode = 'welcome'; const sr = S.streak, m = Math.floor(sec / 60), away = sec < 60 ? '' : m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm'; let h = `<h3>${t('welcomeBack')}</h3>`;
  if (!wOpened) h += `<div class="chest" id="chest">🎁</div><p>${t('tapOpen')}</p>`;
  else {
    h += '<div class="chest open">🎉</div>'; if (S.pend > 0) h += `${away ? `<p>${t('awayFor', { v: away })}</p>` : ''}<div class="prize" id="wcAmt">+${PC} 0</div>`;
    if (!sr.claimed) h += `<div class="streak">${SREW.map((r, i) => `<div class="sd ${i + 1 === sr.n ? 'cur' : ''} ${i + 1 < sr.n ? 'done' : ''}">${r.k === 'coins' ? PC : r.k === 'dia' ? '💎' : '🌿'}<small>${i + 1}</small></div>`).join('')}</div><p>${t('streakDay', { n: sr.n })}: <b>${rewTxt(SREW[sr.n - 1])}</b></p>`;
    h += `<div class="btns"><button id="wcClaim" class="go">${t('claim')}</button>${S.pend > 0 && S.daily.offDbl < AD_CFG.offDbl ? `<button id="wcAd" class="ad">🎬 ${t('claimX2')}</button>` : ''}</div>`;
  }
  $('mbox').innerHTML = h + `<small class="adnote">${t('adNote')}</small>`;
  if (wOpened && S.pend > 0) { const t0 = performance.now(), g = S.pend, step = tm => { const p = Math.min(1, (tm - t0) / 1000), e = $('wcAmt'); if (e) e.innerHTML = `+${PC} ${fmt(g * p)}`; if (p < 1 && e) requestAnimationFrame(step); }; requestAnimationFrame(step); }
}
function claimWelcome(x) {
  gain(S.pend * x); S.pend = 0; if (!S.streak.claimed) { S.streak.claimed = true; giveReward(SREW[S.streak.n - 1]); }
  Snd.cash(); confetti(); save(true); closeModal();
}
$('mbox').addEventListener('click', async e => {
  const b = e.target.closest('button, .chest'); if (!b) return;
  if (b.id === 'wSpin') spinWheel('free'); else if (b.id === 'wSpinA') spinWheel('ad'); else if (b.id === 'wClaim') { claimPrize(1); renderWheel(); } else if (b.id === 'wClose') closeWheel();
  else if (b.id === 'wX2') { const p = S.pendPrize; if (p && await AdGate.show('dbl')) { claimPrize(2); renderWheel(); toast(t('doubled', { v: p.k === 'coins' ? '+' + fmt(p.v * 2) + ' 🐾' : p.k === 'dia' ? '+' + p.v * 2 + ' 💎' : '🌿 x2' })); } }
  else if (b.id === 'chest') { wOpened = true; Snd.init(); Snd.fanfare(); renderWelcome(0); }
  else if (b.id === 'stClose') closeModal(); else if (b.id === 'wcClaim') claimWelcome(1); else if (b.id === 'wcAd') { const g = S.pend; if (await AdGate.show('off')) { claimWelcome(2); toast(t('doubledOff', { v: fmt(g * 2) })); } }
});
$('wheelBtn').addEventListener('click', openWheel); $('wheelOpen').addEventListener('click', openWheel);
['wheelBtn'].forEach(id => $(id).addEventListener('pointerdown', ev => ev.stopPropagation()));

/* ============ MINI-GAME: WORLDLY (guess the 6-letter word, 6 tries) ============
   Words come from words.js (a = answers, v = extra accepted guesses). Spanish words if the game language is Spanish, English otherwise.
   Rules: 3 games/day (+3 per ad, max 2 ads/day); a game counts when it starts; win = 3 diamonds (x2 with ad);
   hint ad (60 s cooldown, max 3/game) reveals a correct letter in its position; one "last chance" ad per lost game. */
const WL_WORDS = { // answers only (common words, filtered); guesses are not validated
  en: 'PEOPLE SHOULD REALLY BEFORE AROUND ALWAYS BETTER LITTLE THINGS DURING SCHOOL FAMILY PLEASE SECOND NUMBER CALLED HAVING PUBLIC SYSTEM PERSON CHANGE ENOUGH MAKING THOUGH SEASON TRYING COURSE HEALTH WITHIN THANKS OTHERS SOCIAL SINGLE BECOME COMING OFFICE ALMOST TAKING ANYONE MATTER PRETTY FRIEND SAYING WANTED MONTHS SERIES EITHER FUTURE POLICE RATHER REASON REPORT MYSELF LIVING BEHIND MARKET FORMER STREET CHANCE FATHER ACROSS ACTION MOMENT MOTHER ENERGY PLAYED POINTS SUMMER STRONG PERIOD RECORD COMMON LIKELY CENTER COUNTY COUPLE HAPPEN INSIDE ISSUES ONLINE PLAYER RETURN RIGHTS HIGHER MEMBER MIDDLE NEEDED RESULT ANSWER DESIGN POLICY CHURCH LONGER WORKED BECAME GIVING GROUND SOURCE FOLLOW AMOUNT LEAGUE GROUPS REVIEW CANNOT LOOKED AUGUST ITSELF ENTIRE TURNED CHOICE EVENTS SIMPLE SIMPLY CAREER FIGURE MODERN FORGET LISTEN ACCESS RECENT SEEING GROWTH PLACES CHARGE CREATE EFFECT EXCEPT MOVING WEIGHT DOUBLE EXPECT NORMAL CREDIT FEMALE NEARLY TRAVEL BEYOND FORCES MINUTE NATURE UNLESS INCOME LEVELS POSTED SAFETY SOUNDS ASKING SEARCH AUTHOR GLOBAL LEADER LETTER NOBODY SISTER ANNUAL BATTLE DEGREE SPORTS ACTIVE MASTER WONDER EFFORT IMPACT LATEST PASSED SECRET SENIOR SPRING ANYWAY BOUGHT CHOOSE DIRECT EASILY FINISH CAUGHT CLOSED DAMAGE DOCTOR NOTICE HIGHLY WINTER ADVICE BROKEN CAUSED HELPED NATION PRICES THEORY AGENCY CAMERA STATUS CLAIMS COFFEE FLIGHT SHOWED ACCEPT ACTUAL APPEAR EATING LOSING MOBILE PLACED SCREEN SIGNED SPEECH AGREED BOTTOM CITIES DEMAND ENGINE FAMOUS RAISED SQUARE FORCED FOURTH MENTAL MISSED MOSTLY PHOTOS REMAIN STARTS ACTING BUDGET ESTATE FAILED LARGER SEEMED TARGET ANIMAL MEMORY SERVED SILVER SPREAD SUPPLY ARTIST METHOD OPTION PRISON SENATE WINDOW WINNER HANDLE INDEED LEAVES MOVIES SPIRIT VIDEOS DECIDE DINNER THINKS BRIDGE GARDEN LENGTH SKILLS EASIER FELLOW VOLUME BEAUTY BUYING CORNER DRIVER IMAGES PAYING UNIQUE BIGGER INJURY LOVELY MODELS OFFERS STATED CLOSER HONEST ISSUED JOINED ORDERS REDUCE STRESS HOUSES PICKED PIECES PLENTY PRINCE PROPER TOWARD USEFUL VALLEY AWARDS FLYING MUSEUM PLANTS REMOVE AFRAID BORDER DATING ENSURE FILLED FOREST POWERS PROFIT BODIES LAUNCH LISTED NATIVE SURVEY UPDATE WRITER YELLOW ENDING FORMED PLANET SHARED TAUGHT ADDING ALLOWS APPEAL DEVICE FACTOR GOLDEN HOPING LAWYER PULLED VALUES WALKED SECTOR STRIKE STUDIO OWNERS TWENTY DEBATE ESCAPE FASTER LADIES LIGHTS SECURE TALENT TROOPS CAUSES FORGOT SCORED SLOWLY STORES VISION BEGINS CRISIS EDITOR ORANGE SIGNAL STREAM TALKED VOTING BRIGHT BRINGS CHOSEN DESIRE GUILTY HUMANS MEDIUM PAPERS STANDS TICKET UNABLE FIELDS MAINLY SCARED SHARES SWITCH THREAT ADULTS AFFECT DANGER DOLLAR DREAMS GENDER MOTION SAVING BRANCH HEAVEN RANDOM SCENES AFFORD ASSUME BOTTLE CHEESE DETAIL HARDER PARENT PREFER SCHEME UNLIKE WEEKLY ASSETS BUTTON COMBAT CRYING EXCUSE EXPERT LATTER MINING OBJECT SEVERE TURKEY AGENTS ARREST ATTEND CARBON CIRCLE DEPUTY EARNED HEADED MANNER NEARBY ORIGIN RELIEF RETAIL SURELY CLIENT DRIVEN EMPIRE LINKED MANAGE SOVIET WIDELY HARDLY HEIGHT HIDDEN MARINE POUNDS REFORM SAMPLE STAYED BREATH DECADE RISING SINGER CAMPUS COMEDY COVERS DEFEAT WEALTH FACING FAIRLY MARKED MILLER RACING SHOWER VISUAL BARELY FOUGHT GAINED JUNIOR REPEAT RIDING SOUGHT EXISTS FINGER GUITAR IGNORE POCKET PROVED RESCUE SOCCER STABLE TESTED DEFEND EXTENT FORMAT GOTTEN LESSON LIMITS LOVING MIRROR NIGHTS BELIEF BREAKS COLORS COURTS SERVER VOTERS BABIES CASTLE FINALS FORMAL HORSES HUNGRY LOSSES PALACE PASSES PHONES RATING SELECT SILENT SPOKEN SUFFER TEMPLE TRACKS WATERS DEEPLY HEARTS LEGEND MUSCLE SHADOW THREAD AVENUE BLOCKS BORING COPIES CRIMES CUSTOM DENIED DRINKS HORROR LOCKED OUTPUT PUSHED REVEAL SCORES SPEAKS STAGES WORKER ASSIST BEHALF FLOWER GUESTS HANDED HOCKEY JUDGES PRAYER RARELY STRUCK WALKER ASPECT BANNED BUREAU COUSIN DRAGON LATELY LOWEST REMOTE REPAIR STOLEN TITLES ACTORS BURIED BUTTER DECENT DESERT INSANE OBTAIN POETRY RECALL SMOOTH STRING SUDDEN THROWN ABROAD BOTHER FALLEN LIQUID MAKEUP NARROW REFUSE SERVES ARRIVE BELONG BISHOP KICKED SHAPED STYLES THIRTY HUNTER LEGACY MERELY REGRET REMIND RESORT SETTLE TONGUE ARGUED ASLEEP ENGAGE GAMING REGARD SALARY SCRIPT WRITES BREAST CARTER COTTON EXPAND HEROES INCHES LUXURY LYRICS RANKED TENNIS TWELVE VOICES WISHES EXTEND OCCURS READER COLUMN COMMIT FOSTER GENIUS PRIEST PROVEN REWARD WOODEN BRANDS DUTIES FROZEN GUARDS HIDING INVEST JACKET MANUAL PURPLE TISSUE TRENDS TRIALS BOARDS BURNED CHECKS DEFINE DOMAIN EDITED GIANTS PACKED PRAISE ROCKET STEADY STONES SYMBOL TOILET TREATY TRIPLE VIEWED AFFAIR AGENDA DEEPER ENABLE EQUITY GRAHAM INVITE PARTLY PHRASE REGIME RIVERS ROUNDS SHIELD SUMMIT THROAT VISITS WISDOM FUNDED POLISH RULING TABLES TIMING WORTHY COUNTS DRIVES FILTER GALAXY GRADES INTENT KNIGHT MATURE SPACES STOCKS SUBMIT ALLIES COPPER FIRING MARGIN TOPICS TRAINS VESSEL ANGELS AUTUMN BACKED COOPER FISCAL MUTUAL PURSUE RUINED WAITED WARREN ERRORS GARAGE HOSTED JUMPED LOADED LONELY OXYGEN POWDER QUOTES REFERS SOONER SPIDER WHEELS BULLET DIVINE EMAILS EXPORT GATHER LANDED NELSON OLDEST RELATE SACRED TUNNEL UNIONS BURDEN CASUAL HIRING LAPTOP RECIPE RUBBER SERIAL STRICT WORLDS CRUISE DELETE EAGLES HOTELS OUTFIT PERMIT PLATES SAFELY SHIRTS SLIGHT BACKUP BEATEN BITTER CLEVER CLINIC EXCESS HABITS HOLDER METERS QUOTED ROLLED BRONZE CARING DEPEND EIGHTH RESIST SOLELY TRUCKS WRIGHT ALBUMS BEINGS BESIDE CENSUS DEALER DEEMED ETHICS FIGHTS POSTER ROUTES THEMES TURNER WASTED CANCEL CARPET GOSPEL PATENT PUPILS RUNNER STORED VICTOR WARNED BARREL BOXING CINEMA COMICS GENTLE LAYERS NOTION TROPHY UNFAIR BUBBLE BUYERS CASINO CHARTS CLOUDS DEADLY HAMMER LAYING MAKERS MARVEL PARADE PLANES RETAIN SAINTS SHEETS BLACKS CATTLE FARMER FINEST GRANTS HARBOR INFORM LOVERS MINDED STRAIN TACKLE TRADED TRICKS URGENT WALLET ABOARD ACCENT DINING IMMUNE NURSES PATROL PEPPER SCREAM STAIRS STICKS TATTOO TRAUMA BREACH CHEERS CLOSET DISHES DOZENS FITTED ICONIC LESSER MURPHY ROOKIE BANNER COLONY DIVIDE ELEVEN ENTITY JUNGLE LINEAR PILOTS RESUME SEALED CHAINS COOKED DENTAL FREEZE HUMBLE HYBRID MIXING OPENLY PARISH POTATO POTTER THRONE WARNER BRUTAL HUNGER IMPORT LIFTED MIGHTY NOVELS POORLY PURELY RENTAL TITLED WASHED ADVISE FIXING HEATED INDOOR INTEND LASTED ROSTER STATUE TENDER VACUUM AGREES BUTLER ESSAYS FABRIC GENTLY LABELS LAUGHS LAYOUT PASTOR POISON PRINTS SOLVED SUBTLE TASTES THROWS ADJUST ALLIED ASSESS BASKET BRAINS BUCKET BURGER CHIEFS FREELY FRUITS MATRIX MONKEY NICELY REBELS SHORTS VALUED WOUNDS ASSURE BAILEY BALLOT FILMED GUIDED PANELS PROVES QUEENS RIPPED STREAK TREATS WHITES BOOKED DETECT DIESEL FILING MEDIAN RABBIT RAISES RANGES RETIRE RHYTHM SPEEDS STANCE STATIC SUBWAY TABLET THESIS ARGUES BLONDE COLLAR COMPLY DONATE FINALE FLAVOR FLOORS GLOVES JOKING LINEUP NEWEST SKETCH SMELLS SUNSET TRADES ALIENS ARCTIC CHAPEL DIFFER FLAMES INSIST KIDNEY LADDER MODEST MOTORS REJECT SEIZED SUITED TRIBAL TRIBES VARIED ANCHOR BOUNCE CANNON CHAIRS DIVING FISHER FRIDGE FUSION HELMET KEEPER NAMELY NERVES RITUAL STAKES TOWERS ENTERS FRAMES INSERT MESSED NEPHEW PRIZES RUMORS SALMON SELLER SHIFTS TIMBER TWEETS UPSIDE WOLVES BANANA BEHAVE BORROW ESCORT FIRMLY KINDLY LEAKED LOCALS NOTING ORGANS OUTLET PLEDGE PORTAL SHADES WISHED CLAUSE DANCER DENIAL FOSSIL GUIDES INFANT INSULT LIKING OFFSET RIDERS ROBOTS ROLLER SHAPES SKINNY UPLOAD VECTOR WICKED ABSENT ATOMIC CIRCUS DELAYS EXPOSE HAZARD INTACT INTAKE MEDALS NEEDLE RUSHED SCALES SEQUEL SLOWER ADMIRE MERGER PRICED RESIGN APPLES CANVAS CANYON CLOSES COOLER EMPLOY JUDGED MARBLE PILLOW PIRATE PUZZLE SHARKS SHOOTS SPRINT SUPERB THEIRS TRAITS TRICKY VIABLE ABSURD BALLET BINARY BUILDS CRITIC DOUBTS HERALD HOLLOW KISSED LOCKER METALS PENCIL PLASMA PUNISH RIVALS SPENDS SPOUSE WAKING ADMITS CEMENT CITING FEARED LOCATE MASSES MOTIVE OPPOSE POSTAL REFUND ROBUST STORMS THEMED VARIES VIRTUE ZOMBIE BUNDLE COSTLY CYCLES DARKER ENJOYS MENTOR MINERS OCCUPY PIERCE SHELLS SLEEVE TENURE WIZARD BAKING DEBRIS EXCEED FIERCE GARLIC HOOKED IMPOSE LOUNGE POLITE RUNWAY SENSES SENSOR SMOKED TOPPED TRAILS VENUES AERIAL ALBEIT AMAZED ANTHEM EXOTIC GLANCE PARKED REFUGE SMILES SPHERE STAMPS THIRDS TURTLE VERBAL VOCALS ANGLES ARMIES BLAMED BOSSES BRAKES CHORUS CHROME CRACKS DUMPED ESTEEM FRAMED PEANUT TITANS UNLOCK AIMING ALUMNI AWHILE BROKER EMERGE GIFTED LIABLE MISERY MODULE PLAGUE PLAINS SEATED TRACES VOYAGE WEAKER YIELDS CANDLE CARVED CLUTCH GHOSTS GOSSIP HEADER LINING METRIC NAMING RANGER RENTED ROBBED VERIFY YEARLY BLADES CABLES CHICKS CROWDS GRAVES HIKING LEARNT MARKER REPEAL SODIUM BREEZE COUPON CURVES FRINGE GREENS HONORS LEGION LIVELY PICKUP PROMPT RADIUS SCROLL SMILED SNACKS SNAKES STRIPS COWBOY FORUMS MISSES POPPED SPINAL SPIRAL SPLASH TIMELY TOMATO HATING HEROIC OWNING SIGHTS SKIING TYPING CONVEY CURVED DONORS INLAND INNING OVERLY PHASES SORTED STAGED WHOLLY BASICS CAPITA CHEEKS DECREE ENDURE ENZYME HACKED JOINTS LOSERS LOUDER MAIDEN NICKEL PARDON POURED RELIED REMEDY REPLAY ROOTED SPELLS TAGGED VERSES ABSORB ACCORD ARCHER BARBER BRICKS CEASED CODING DUBBED KINDLE RELIES RIBBON ROTTEN SUBURB TEMPER ARROWS EVOLVE FILTHY IRONIC LACKED MADAME PICNIC PUPPET STICKY TRACED TRUSTS VACANT WARMTH COPIED DANCES FULLER GAMBLE LOUDLY MODIFY PUMPED REMAKE SHRIMP SLOPES VENDOR BANKER BODILY BUFFER COSMIC DEPTHS DRAWER DRONES EXEMPT FLOODS FOLDED IDEALS MELTED ONIONS PAIRED PARODY PAROLE PYTHON RENDER SAILOR SLIDES TENANT BITING BUSTED FLORAL LENSES MEMOIR NAILED PACKET SCOUTS SHORES SOFTLY STEREO SURREY TRADER VIEWER WHALES BEHOLD BIASED BYPASS ELDERS INSECT NEURAL OCEANS PUSHES RECKON SPARKS SWORDS TWITCH VOICED WARMER YELLED ARMOUR ATTACH EIGHTY FINITE GALLON GREEDY MAJORS MORTAR NOISES TENDED TOSSED UNSURE WAVING BEACON BOUNTY CEREAL CHASED CLERGY DRYING EQUALS FALCON FAVORS FOLDER GROOVE KISSES LEARNS POTENT RANGED SUPPER VANITY VIOLIN ANALOG ARCADE CRAFTS DENIES FLUIDS GRAPES MAGNET NOTIFY PATRON REGAIN REVOLT SACKED SADDLE SHRINE SHRINK SORROW TALLER THRIVE UNPAID AUBURN CLASSY CLICKS DELUXE FLAWED FORGED GENRES GREASE INDIES MOUTHS PETROL ROYALS SLOGAN STEALS STRIVE THRILL TONNES ACCUSE BARRED BOILER CONVOY DIGEST HOURLY LITTER NINETY POSING RICHER SAILED SALUTE SLEEPS SLOWED TACTIC UPWARD WILDLY BEASTS BEWARE BIKINI COPING CUTTER DARING DEPLOY GENOME GRAINS GRAVEL HAIRED JUMPER ORACLE QUARTZ RULERS TASTED TRENCH AVATAR BUMPER COATED ELDEST EXODUS FLYERS HOUSED LASTLY MIDWAY MINORS PLAQUE POETIC PREACH PURITY SCOTCH SEWING STIGMA TAPPED THUMBS TINDER TRUTHS WEIGHS ADDICT BOILED BOUNDS BREEDS DANCED DEFECT FAULTS RANSOM REVIVE SLEEPY STAPLE STRAND URGING ADVENT BAKERY BUNKER CAPPED COWARD DEPART GLADLY GOVERN HACKER INTERN MERGED MERITS PARCEL PRAYED RESIDE SAVIOR SCENIC THIGHS TIPPED TUNING UNSAFE WANDER ASSIGN CLIFFS CRUNCH DEMISE DIGITS FORBID HEALED HEREIN MORALE PAINTS PINNED RAVENS REMARK SCARES SHAVED SOAKED SPEARS SWINGS ARTERY BAMBOO EVENLY GOTHIC HAMLET HUGELY LOGGED MASKED MORALS RAGING SATIRE SHAKES SPEEDY TORQUE TOWELS BIRTHS COOLED CORPUS FIBERS KITTEN LENDER MUTANT PILLAR RAPIDS SCREWS SPARED STITCH SULTAN THIRST UNUSED DIVERS EDIBLE INPUTS LIZARD PODIUM RATIOS RIGGED SAFARI SCORER SELDOM SLICES SQUASH STYLED WARDEN WHISKY YOGURT ALPINE ASSERT CANNED CARROT DONKEY ELITES FAULTY GLUTEN HUMANE LAWFUL LEASED MANTLE MASCOT RIDDEN SWEETS TERMED TROLLS TUCKED VASTLY WISELY ARISES BEAVER BOASTS CALLER CAVITY FADING FAMINE GRANNY HOMAGE INVADE PAYDAY PIGEON PSEUDO ROTARY SCARCE STOREY TAILOR UNREST UNSEEN UTMOST WAITER YOUTHS ATTAIN CELLAR CHAMPS CLIMAX CONSUL EXTRAS FENCES FOOLED HEREBY HOTTER KNOCKS MEADOW MYSTIC POORER QUARRY RUGGED SHAKEN SHEIKH SHINES STARED STRAIT TEAMED WEAVER BARKER BILLED BROWSE CORTEX DRILLS ECHOES FLUFFY JAILED JEWELS LUMBER RESTED SERMON SLOPPY SPONGE UNREAL UPHELD VALVES WICKET AIRING BEGGED BUSHES CARTEL CAUCUS CHEESY CITRUS CLOCKS DRAFTS EMBLEM GEARED HUNTED INFLUX KERNEL LARVAE MOSAIC OPTICS ORPHAN ROTATE ADHERE ALARMS CRISES FUELED HASSLE INVENT JOCKEY OFFEND REACTS RICHES RUBBED SEEDED SKIRTS SLICED SUMMED WINGER ALERTS BATTER BRAVES CALMLY CLEARS FREAKS FRONTS INDUCE SAFEST WALNUT AMBUSH AWAITS BLAMES CLOUDY CRATER DRAINS DRAMAS FULFIL GARNER GRAPHS HEATER KARATE METEOR PLURAL SCALED SEWAGE SITCOM SPICES SUMMON TAVERN UNEVEN BREWER BUFFET BURNER CHARMS CHORES COLDER COVERT CRINGE DIPPED EXPIRE INMATE KETTLE LASERS MENACE MISUSE NAUSEA OUNCES OYSTER PEARLS REBOOT SHOUTS SOFTER SQUADS STROLL ALMOND AMUSED BEETLE CHOKED DEVOTE FUNGUS MARROW PASTRY QUIRKY RECESS REDEEM ROCKED RUNOFF SHOCKS SPIKES SPOOKY SUBSET SYNTAX TANDEM TASKED TOKENS UPBEAT USABLE WAIVER WIRING ASHORE BONDED CANOPY DOSAGE FINELY FLUENT HALTED HARDEN MOUNTS NICEST PIRACY REIGNS SNEAKY SOCKET STARVE UPHOLD ZONING BENIGN BLEACH CHEEKY COSMOS DERIVE FANDOM JAGUAR OUTLAW STALLS STRIPE ANKLES AVOIDS BADGES BRIDAL BUCKLE BURSTS CHILLY CHORDS CLOWNS CRADLE FELLAS HATERS HITTER LEGGED MAILED MANTRA MAPPED MATING OUTING PEAKED PRIMER ROUTER SHOVEL SPLITS TWISTS',
  es: 'CUANDO PORQUE TIEMPO ESTADO AUNQUE CONTRA CUENTA CIUDAD VERDAD ADEMAS PRIMER MANERA NOMBRE HOMBRE PASADO DENTRO PUEBLO ALGUNA EQUIPO GUERRA MAÑANA SEMANA DINERO SOCIAL NUMERO HABLAR CENTRO CAMBIO TRAVES FRENTE CUATRO SEGURO LLEGAR UNIDOS CIERTO GRANDE PAISES TIERRA CUERPO ULTIMO CABEZA SEGUIR CUANTO NINGUN PUESTO CAMINO PENSAR SUERTE DEBIDO FUERTE MUSICA FUERZA PROPIO ULTIMA FUTURO IMAGEN PROPIA VOLVER ACTUAL PARTIR VUELTA PRECIO AGOSTO COMIDA LLEVAR PAGINA ACCION PRONTO ACERCA ENCIMA BLANCO PRUEBA BUSCAR MEDIDA ARRIBA ENTRAR ESTILO PUERTA AYUDAR FUTBOL ACCESO ESPERA EVITAR FUENTE SECTOR MODELO CRISIS CAMARA DIARIO PERDER TITULO SANGRE RAPIDO FIESTA NORMAL APENAS CODIGO EFECTO PIENSO QUIZAS ORIGEN PREMIO SIMPLE UNIDAD JUICIO PRENSA ASUNTO HUMANO MARCHA VERANO CUARTO GENERO NACION VISITA ATAQUE LENGUA SEÑORA DETRAS DOCTOR PAREJA ESPOSA HAMBRE MOTIVO OPCION RIESGO SENTIR GRATIS MEDICO SALIDA CONTAR DORMIR FISCAL TRATAR BARRIO CIENTO LLAMAR PARQUE TRISTE ALGUNO DEBATE DISEÑO INICIO TEATRO EMPLEO ESCENA MISION EVENTO PERDON PLANTA TEORIA COMPRA ENORME LOGRAR TAMAÑO AFUERA DEJADO RECIEN SABADO TERCER VISION ALTURA DEBAJO MENUDO CORREO ELEGIR FIGURA GENIAL OBJETO CARCEL GANADO MAXIMO PIEDRA CADENA HUMANA QUERER BASURA IDIOMA QUEDAR MINIMO PERFIL CUESTA MIRADA PEDIDO CIERTA COCINA COMITE FISICA JUEVES NOVELA PUENTE LATINA PATRIA MADERA MINUTO FORMAR GLOBAL SITIOS ANIMAL APARTE CUENTO REGALO SEGURA BONITO MARTES VIENTO VUELTO LUCHAR METODO OFERTA SESION SONIDO TOMADO CAMBIA ESCALA MONTON PASADA PROBAR ACABAR APOYAR EXAMEN INDICA PLACER VENDER VIAJAR ACTUAR CERRAR CUELLO DECADA FAMOSO ABUELA LLUVIA MARIDO CORRER MONEDA CARIÑO ENTERO MILLON AMBITO LIMITE MEZCLA POESIA AMPLIA BOSQUE ILEGAL ROMPER ROSTRO CIERRE ENLACE JARDIN MADURO SALIDO ALEMAN AMPLIO ENVIAR MENTAL PASION ACTIVA ACTIVO AGENTE SERVIR MAXIMA NACIDO SENADO CORTES CUADRO RAPIDA SALVAR ANOCHE FISICO LLORAR TALLER ABRAZO AFECTA ESPOSO VECINO ABUELO EXACTO FRANCO LOGICA MANEJO OSCURO PUESTA SUJETO TORNEO CRECER HIERRO SALUDO CORONA MARGEN VEINTE ACEITE AZUCAR INDICE ENTERA AVANCE BAILAR FACTOR MANDAR SUFRIR TEMPLO ARMADA CANTAR CUARTA FRAUDE MEJORA PREVIA VIVIDO CUBRIR MEDICA PORTAL SUELDO BASADA ESPEJO JURADO RETIRO SOMBRA AGENDA ATACAR CARIBE CUIDAR DIBUJO PILOTO URBANO BASICA SABIDO ALERTA CASADO ENSAYO RELATO CARTEL CORTAR FAMOSA PELOTA EDITOR MOSTRO PATRON QUINTO TIPICO ACEPTA ASUMIR CUMBRE EXCUSA LECTOR OLVIDO PARADA PREVIO ORGANO BASICO CONCHA HUELGA LIMPIA MANUAL QUITAR ACTRIZ ESPADA MINIMA URBANA FORMAL GUARDA TESORO ARMADO LIMPIO AMANTE CHISTE FIRMAR HERIDO QUINCE AHORRO AMABLE INUTIL LEGADO PASTOR PEDAZO BLOQUE EXCESO LLENAR BARATO CRUZAR CUENCA EXIGIR OCUPAR OCEANO ALEGRE CANCHA CAUSAR CORREA GRABAR PELEAR ESTIMA HERIDA JUZGAR LANZAR MANCHA VISUAL CAMION CUBANO DIARIA ENSEÑA LATINO VENCER ANILLO APORTE CARBON COBRAR EFICAZ FIEBRE GRIEGO PIERNA VIDRIO VIRTUD COMODO FRESCO METIDO NUCLEO PESADO AÑADIR GRITAR RUTINA ALARMA ALEGRO ASALTO ESCUDO HELADO LOGICO OFICIO PARADO RECETA RECIBO RINCON ALEGRA CAMISA CARGAR HOMBRO MERITO OSCURA PASAJE ROBADO TRAMPA TRIPLE ADULTO ALUMNO BRUTAL CUBANA MORTAL PANICO ROMANO TOCADO ARABES AJUSTE CORAJE CUERDA GASTAR HORROR INVITA MASIVA BEBIDA MENTIR TEJIDO CHOQUE ETERNO LAGUNA MARCAR PIEDAD REUNIR AUTORA BORRAR HARINA LAVADO LESION OCULTA QUEMAR DIVINA ELECTO SUBIDO TOMADA TIPICA VECINA BRONCE FUTURA LADRON LIGERA MONTAR OPERAR SUBIDA ACENTO ATRAER COLEGA DORADO MAGICO OBRERO PRESTA RESEÑA TABACO ACEPTO ESFERA HUELLA JUGADA LIGERO MONTES MUSICO ANGULO ARROYO EMPATE ENGAÑO ETERNA EXILIO ORILLA PESADA PINTOR TERCIO TOMATE ACORDE BESTIA CASADA GRANJA PINTAR RENDIR SALTAR TANQUE TARIFA ABARCA ESCAPE FUSION INVITO DERIVA DIVINO EMITIR FILTRO GUSTAR TRAIDO ENSEÑO EXACTA IRONIA ACUDIR INDICO MASIVO PASTEL RITUAL SORTEO BARATA BRONCA MINERA RECTOR SUELTA TIRADO VIENES ESCASA FALTAR LIDIAR RANCHO VESTIR ALIADO ALIVIO ATENTO DESEAR HIERBA LEONES PASEAR BRILLO CUADRA CUANTA DRAGON EMPLEA FRANJA LEJANO MUÑECA POSTRE ROMANA VENENO CASINO FIANZA FRENAR GRIEGA POSTAL SUCESO SOLIDO COMIDO COMODA FUERAS HIGADO ADUANA AFECTO BRECHA COLINA DOCENA FRESCA GRUESO JUNTAR MATRIZ MAGICA OCULTO PIRATA VACUNA CUPULA MALDAD MIENTE MOCION SOLIDA VOLCAN EDITAR EDUCAR FIJADO MARRON COMUNA HABITO MINERO NOCION PAYASO PEGADO RIBERA VALIDO ABRIGO BOLETO DORADA ESTAFA HALLAR VARIAR VIOLAR CONEJO ECHADO NIEBLA POSEER OPTICA APAGAR COPIAR CULPAR ELEVAR PATADA REMOTO ANTENA AVISAR CARTON CHOFER DEMORA PLURAL REMATE SOLTAR ADONDE CALLAR CAPTAR CIVICA DECIMO GOLPEO MOLINO MUELLE NATIVO RASTRO RELATA AGUILA BALCON CASUAL GREMIO HEMBRA TRONCO AZTECA CAUDAL COLLAR CRANEO MADERO MERCED OBRERA PUÑADO SUELTO SURGIR BONDAD CARRIL CELOSO CRIADO FLECHA HUERTA MADURA NACIDA OCTAVO OPINAR PRENDA UMBRAL VERBAL ADULTA ATLETA BODEGA CASERO CUÑADO CEDULA DIENTE ESCASO FRAGIL MOVIDA POLACO SEVERO TIMBRE TOALLA CHEQUE CALIDO FINGIR FORZAR NEGADO TIERNO TRAUMA TREGUA TROFEO HUMEDO LLANTO SIESTA SILLON SUJETA TARDAR TIRADA CLARIN CIVICO COLERA ESCAPO FALLAR MALETA MARMOL PULMON RACIAL SEVERA ORBITA ACUSAR CABIDA CESPED COMICO DILEMA HOSTIL TEXTIL ABISMO ANULAR ATENTA BAJADA COSTAR CELULA DECANO ESPUMA MODULO SENTAR VULGAR AGARRO AGRADO COLGAR ESTELA FLUIDO GERMAN LIBERA LINEAL REMOTA SINGLE VIABLE ANOTAR CALMAR CORDON FIERRO FILIAL OCTAVA PASIVO RODAJE SEQUIA VIRREY ZAPATO BIGOTE COGIDO CORRAL CONSUL EMPEÑO MARFIL NOMINA PRIETO ADICTO CABAÑA FUNDAR HINCHA LIGADO MENUDA OTORGO POSADA RECREO VEREDA INDOLE INTIMO BRILLA CHAVAL DEBIDA LOZANO MASAJE PALIZA RENCOR CALCIO CALLAO COMETA CUERVO DECIMA ELENCO EMPUJE MOVIDO NATIVA NEVADA PLASMA PUREZA PESIMO SERVIA ANDINA CANTON COHETE IMITAR MUÑECO NIEVES ESTERO GARAJE NOVENA NOVENO PREDIO REPOSO ASEDIO CESION DAÑADO DUREZA LIENZO LIGADA MEDULA RADIAL BARRIL BOVEDA CANELA CHORRO ESPINA MORADA PASIVA TIERNA TUTELA ANIMAR DENTAL LLOVER MANADA METIDA MORADO PICADO RAMIRO VIOLIN ANTAÑO CENIZA CUERNO FLAUTA FRANCA GRUESA LINAJE PANCHO REMERA SENIOR SUEGRA SOTANO CHUPAR DORSAL LEGION PRESTE ROSADO TAMBOR BASTON CADERA CELOSA CRESTA FACIAL FIABLE MIRADO PADRON PRESTO SALADO UBICAR AMARGA CASERA COSMOS CUELGA FATIGA GARZON MOTIVA NEVERA PESCAR ARROJO CHISPA CRIADA CAPITA HUERTO PULGAR TEJADO VELADA ANDINO CAJERO CURSAR HONRAR TRAGAR ANTOJO BANANA BAÑERA CROATA ENOJAR GACETA INFIEL INMUNE PARCHE QUIETO REBAÑO TIRANO ABUSAR ALTEZA DESVIO DOBLAR FRASCO MANOLO NERVIO PALIDO REGALA RELEVO TEMPLE VILLAR INTIMA ANHELO APELAR BLANDO CRESPO ENCAJE HAZAÑA MUEBLE PESIMA SABANA SIRENA SUEGRO ADORNO AGONIA CAUCHO CHICLE LEJANA PARAJE PICADA DUDOSA FERTIL GANCHO GUSANO HOCICO REPASO SALADA ACOGER APAGON AVANZO CEREAL CICLON CUÑADA EVADIR HUMEDA MITICO PEREZA PILETA SALIVA SOLANO URANIO VOCERO ALEJAR COCIDO CONVOY DOMINO FAUSTO IGUALA NAVAJA PLATON PRONTA SATIRA TARDIA TIMIDO BATIDO CHOCAR GANADA OCULAR REBAJA RESACA TRAZAR COMPAS DIVISA ERMITA FALCON HELADA PALETA SERMON CRECES ENIGMA GENTIL OLEADA AZUFRE CINICO DELFIN ESCAÑO GESTOR GORILA GRIETA GUANTE ORADOR PATATA ROTURA SALMON SULTAN TIMIDA ABASTO ALUMNA CURADO ELUDIR ESTUFA JINETE MENTOR MORDER NEUTRO OPORTO PENOSO PINZAS ROSADA TRANCE TRUENO CIERRO FACETA FIRMAN LAMINA NOVATO PELADO POLACA PULIDO SACADA AISLAR ATENEO ATRASO AZOTEA BOLETA CHARCO DICTAR ENFADO GUIADO HALCON PLEITO ROBADA RIGIDO OPTIMO BLANDA CARNAL COMICA DUENDE ESPIAR LANCHA LIBERO LIRICA PATEAR PLAGIO SONORO TITERE APACHE CALADO DEVOTO GROSOR INCISO LUJOSO MERINO PILLAR PORTAR PSEUDO PUERCO REBOTE SASTRE SOLITO TENDER APOGEO CADETE CLAMOR DAÑADA FEUDAL PARABA RECESO AGUERO CALETA ELOGIO ENVASE ESCOBA JAGUAR ODISEA OLFATO OLIMPO SARTEN SOSTEN TARDIO TRIBAL VECTOR ARTICO APUNTE CEBADA DONADO ELIJAN EMISOR FARAON GOTICA MOJADA NIÑERA PEPINO PIJAMA PRECOZ QUEJAR TOPICO BIENAL CALIZA EMPUJO FLANCO HUNDIR IMPUNE PERITO RAMBLA TORERO TUNICA OPTIMA FERREA IBERIA JARABE LUCERO MESETA PAREJO POLIZA SONDEO ADICTA ALEGAR CHICHA DEBITO GOTICO MANIJA MILLAR PASITO PELUCA PARAMO REFRAN SENDAS ANEMIA CARETA CIERVO CUARZO ENTRES HERVIR JURADA MACIZO PALIDA VENADO VENIDA AMADOR ASTUTO BOCINA BUITRE COPADO CULATA EXENTO FERVOR FRAILE LADERA NATURA PLIEGO PESAME RACION SOBRIO VISADO ALOJAR CRATER ERARIO JUBILO PREVER RULETA SIERVO OPTICO ACOPIO ARRIBO BELICO CHACON CONDOR DEIDAD GEMELA LIBRAR MITICA PERICO PLANEO QUIETA SITUAR VENGAR ABADIA ABONAR ALIADA CONQUE ESPESA FICHAR LASTRE LEXICO RUMANO RIGIDA TAPADO ACATAR ACIDEZ AVILES BALAZO BOCADO CAÑADA CHASIS ESCOTE LIEBRE PORTON PRAXIS SERENO TRUCHA VACUNO APATIA CANTOR CASETA CAUSAL CHALET CHISME CUMULO DEUDOR EOLICA FIJADA FRIJOL IDONEO LACTEA NARRAR ORINAR PELUDO PRISMA TOCINO TURBIO VEJIGA VICUÑA VOTADA ATRACO FULANO GAUCHO GLUTEN PINCEL RODADO VIÑETA AHOGAR BAÑADO BROCHE CLAVAR DENGUE LATIGO LIRICO MEDIAR PALIAR ROJIZO RAFAGA TONICA VACIAR BARRER BRUSCO BUFETE CAIMAN DAÑINO DESUSO LABIAL LAPIDA MONZON PACTAR REDADA RESINA RESTAR RETINA RIENDA SENDOS TIJERA TUERTO ADORAR AVERIA BARAJA CODICE MANJAR OTRORA PATRIO SELLAR SONADO ABOLIR CARGUE CORCHO DERIVO EDICTO EXENTA FINITO FLUIDA FORJAR PINCHA SOLANA VIVERO ABORDO BEBIDO CHAMPU DOLIDO FABULA LATIDO OYENTE PREMIA SUPLIR VOMITO BILLAR BILLON BURLAR CASTOR CEREZO CHUSMA DANESA GRILLO OVARIO REGAZO VIVIDA VOLADO VIBORA AGOTAR ARENAL COTIZA IRRITA LOBULO RAYADO RODEAR TROMPA ACERVO AGITAR ELECTA FLORAL GUIADA INEPTO MESERO PONCHO PORCHE SANDIA IMPETU CUERDO DECENA EMPERO ERRADO ESTAÑO GERMEN MOLIDO SUBITA TAPADA VUELCO CAVIAR COLADO COYOTE DECESO DEHESA DEJADA FIASCO JABALI MELENA NIQUEL OSADIA QUICIO VARITA CASONA CLIMAX ENZIMA GALVAN GUAIRA KIOSCO LUJOSA OMITIR PAELLA PAGANO PELVIS PULSAR SUMISA TOCADA ASPERO'
};
const WL_MAX = 6, WL_FREE = 3, WL_MORE = 3, wlReward = n => [10, 9, 7, 6][n - 1] || 5; // win in 1 try = 10 diamonds, 2 = 9, 3 = 7, 4 = 6, 5 or more = 5
const WL_KB = { en: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], es: ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'] }, wlSets = {};
let wlFresh = -1, wlShowAt = 0, wlRevT = 0;
function wlWords(l) { if (!wlSets[l]) wlSets[l] = { a: (WL_WORDS[l] || WL_WORDS.en).split(' ').filter(Boolean) }; return wlSets[l]; }
const wlLeft = () => WL_FREE + S.daily.wextra - S.daily.wgames;
function wlEval(g, a) { // g = green (right place), y = yellow (elsewhere), x = not in the word
  const r = Array(6).fill('x'), cnt = {};
  for (let i = 0; i < 6; i++) { if (g[i] === a[i]) r[i] = 'g'; else cnt[a[i]] = (cnt[a[i]] || 0) + 1; }
  for (let i = 0; i < 6; i++) if (r[i] !== 'g' && cnt[g[i]] > 0) { r[i] = 'y'; cnt[g[i]]--; }
  return r;
}
function wlSanity() { const g = S.wg; if (g && !g.done && !wlWords(g.l).a.includes(g.w)) { S.wg = null; S.daily.wgames = Math.max(0, S.daily.wgames - 1); save(); } else if (g && !g.done && g.g.length >= WL_MAX + (g.extra || 0)) { g.done = 2; save(); } } // (una partida guardada con más intentos de los permitidos se cierra)
function renderMinigames() {
  wlSanity(); wsSanity(); const ds = $('dailySub'); if (ds) ds.textContent = t('dailyDay', { n: Math.max(1, S.streak.n) });
  const card = (icon, title, desc, id, g, left, tot) => { const btn = g && !g.done ? `<button class="buy can" id="${id}Play">${t('wlResume')}</button>` : `<button class="buy can" id="${id}Play">${t('wlPlay')}</button>`; // sin partidas también dice Jugar: al tocarlo sale el aviso con el anuncio
    return `<div class="card wlcard"><span class="ico big">${icon}</span><div class="info"><b>${title}</b><small>${desc}</small></div>${btn}</div>`; };
  $('minigames-root').innerHTML = card('🔤', 'Worldly', t('wlDesc'), 'wl', S.wg, wlLeft(), WL_FREE + S.daily.wextra) + card('⭕', t('ttTitle'), t('ttDesc'), 'tt', S.tt, ttLeft(), TT_FREE + S.daily.ttextra) + card('🔴', t('c4Title'), t('c4Desc'), 'c4', S.c4, c4Left(), C4_FREE + S.daily.c4extra) + card('🔍', t('wsTitle'), t('wsDesc'), 'ws', S.ws, wsLeft(), WS_FREE + S.daily.wsextra);
}
function renderWL() {
  const g = S.wg; if (!g) return; const wait = g.done && Date.now() < wlShowAt; if (wait) { clearTimeout(wlRevT); wlRevT = setTimeout(renderWL, wlShowAt - Date.now() + 30); } const rows = WL_MAX + (g.extra ? 1 : 0), L = WL_KB[g.l], km = {}, rank = { x: 1, y: 2, g: 3 };
  const up = (c, st) => { if (!km[c] || rank[st] > rank[km[c]]) km[c] = st; };
  g.g.forEach(w => wlEval(w, g.w).forEach((st, i) => up(w[i], st))); g.hint.forEach(i => up(g.w[i], 'g'));
  const kn = wlKnown(g); let bd = '';
  for (let r = rows - WL_MAX; r < rows; r++) { // siempre se ven 6 filas: con la oportunidad extra la primera fila se oculta y las demás suben
    const word = g.g[r], cur = r === g.g.length && !g.done, res = word ? wlEval(word, g.w) : null; let row = '';
    for (let i = 0; i < 6; i++) { const ch = word ? word[i] : cur ? (g.cur[i] || '') : '', col = res ? { g: '#2fbf71', y: '#e6b422', x: '#4a4560' }[res[i]] : '';
      const gh = cur && !g.cur[i] && kn.has(i); // letra ya descubierta (ayuda o acierto en otro intento): se ve transparente en el intento que sigue, solo en esa fila
      row += `<div class="tile ${res ? 'res ' + res[i] + (r === wlFresh ? ' flip' : '') : gh ? 'ghost' : ch ? 'cur' : 'e'}" style="${res ? `--c:${col};animation-delay:${i * 0.13}s` : gh ? 'color:#ffffff66;border:2px dashed #ffffff4d' : ''}">${gh ? g.w[i] : ch}</div>`; }
    bd += `<div class="wlrow ${cur ? 'now' : ''}">${row}</div>`;
  }
  $('wlBoard').innerHTML = bd;
  $('wlInfo').textContent = t('wlLeft', { n: Math.min(3, wlLeft()), m: 3 });
  renderHelp(); // la ayuda vive en su propia ventana (no ocupa espacio del tablero)
  const next = `<button id="wlAgain" class="go">▶ ${t('wlAgain')}</button>`, exit = `<button id="wlExit">${t('wlExit')}</button>`;
  let msg = '', act = '';
  if (!g.done) act = `<button id="wlHintBtn" class="ad">💡 ${t('wlHint')}<small id="wlHintCd"></small></button><button id="wlGive">🏳 ${t('wlGive')}</button>`;
  else if (wait) { msg = ''; act = ''; }
  else if (g.done === 1) { msg = `😸 ${t('wlWinN', { n: g.g.length })}`; act = g.reward ? `<button id="wlClaim" class="go">${t('claim')} 💎${g.reward}</button><button id="wlX2" class="ad">🎬 ${t('claimX2')} 💎${g.reward * 2}</button>` : exit + next; }
  else if (!g.extra && !g.gaveUp && !g.declined) { msg = `😿 ${t('wlLastAsk')}`; act = `<button id="wlLast" class="ad">🎬 ${t('wlLast')}</button><button id="wlDecline">${t('wlNoThanks')}</button>`; } // the word stays hidden until the player decides
  else { msg = `😿 ${t('wlLose', { w: g.w })}`; act = exit + next; }
  $('wlMsg').textContent = msg; $('wlAct').innerHTML = act;
  const key = c => `<button class="key ${km[c] || ''}" data-k="${c}">${c}</button>`;
  $('wlKb').className = 'wlkb' + (g.done ? ' off' : '');
  $('wlKb').innerHTML = L.map((r, i) => `<div class="kr">${i === 2 ? '<i class="ksp"></i>' : ''}${[...r].map(key).join('')}${i === 2 ? '<button class="key wide" data-k="BACK" aria-label="Borrar">⌫</button>' : ''}</div>`).join('') + '<div class="kr kre"><button class="key enter" data-k="ENTER">ENTER ↵</button></div>'; // teclado como el del celular: borrar a la derecha, ENTER abajo
  wlTick();
}
function wlTick() { // cuenta atrás de la ayuda: se ve en el botón Ayuda y también dentro de la ventana de ayuda
  const c = Math.ceil(helpCool('wl') / 1000), txt = c > 0 ? ` ⏳ ${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}` : '';
  [['wlHintBtn', 'wlHintCd'], ['wlHelpGo', 'wlHelpCd']].forEach(([bi, ei]) => { const b = $(bi), e = $(ei); if (b) b.classList.toggle('cool', c > 0); if (e) e.textContent = txt; });
}
function wlKnown(g) { const k = new Set(g.hint); g.g.forEach(w => { for (let i = 0; i < 6; i++) if (w[i] === g.w[i]) k.add(i); }); return k; } // letras ya descubiertas: con ayuda (anuncio) o probando palabras
function wlFree(g) { const k = wlKnown(g); return [0, 1, 2, 3, 4, 5].filter(i => !k.has(i)); } // posiciones que aún se pueden revelar
function renderHelp() { // ventana de ayuda: letras ya reveladas + botón para pedir otra (anuncio)
  const g = S.wg; if (!g) return; const box = $('wlHelp'), n = $('wlHelpN'), kn = wlKnown(g); $('wlHelpBtn').hidden = !!g.done; n.hidden = !kn.size; n.textContent = kn.size;
  if (g.done) box.hidden = true;
  $('wlHelpTxt').textContent = t(kn.size ? 'wlHelpHave' : 'wlHelpAsk');
  $('wlHelpSlots').innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<i class="${kn.has(i) ? 'on' : ''}">${kn.has(i) ? g.w[i] : '?'}</i>`).join('');
  const go = $('wlHelpGo'), free = wlFree(g); go.disabled = !free.length;
  go.innerHTML = free.length ? `🎬 ${t('wlHelpGo')}<small id="wlHelpCd"></small>` : t('wlNoHints');
}
function openHelp() { const g = S.wg; if (!g || g.done) return; renderHelp(); $('wlHelp').hidden = false; wlTick(); }
const closeHelp = () => { $('wlHelp').hidden = true; };
const openWL = () => { $('wlBg').innerHTML = $('bg').innerHTML; closeHelp(); $('wlg').hidden = false; renderWL(); };
function closeWL() { if (S.wg && S.wg.done === 1 && S.wg.reward) wlClaim(1); closeHelp(); $('wlg').hidden = true; renderMinigames(); save(); }
function wlStart() {
  wlSanity();
  if (S.wg && !S.wg.done) return openWL(); if (wlLeft() <= 0) return askNoGames({ more: wlMore, start: wlStart, exit: $('wlg').hidden ? null : closeWL });
  const l = lang === 'es' ? 'es' : 'en', A = wlWords(l).a; S.daily.wgames++; // the game counts as soon as it starts (win, lose or abandon)
  S.wg = { w: A[Math.floor(Math.random() * A.length)], l, g: [], cur: '', hint: [], extra: 0, done: 0, reward: 0 }; wlFresh = -1; save(true); Snd.init(); openWL();
}
function wlKey(k) {
  const g = S.wg; if (!g || g.done || $('wlg').hidden || !$('wlHelp').hidden) return; Snd.init();
  if (k === 'ENTER') return wlSubmit();
  if (k === 'BACK') g.cur = g.cur.slice(0, -1); else if (g.cur.length < 6 && WL_KB[g.l].join('').includes(k)) { g.cur += k; Snd.tick(); }
  renderWL();
}
function wlSubmit() {
  const g = S.wg; if (g.cur.length < 6) { toast(t('wlShort')); return wlShake(); }
  const guess = g.cur; g.g.push(guess); g.cur = ''; wlFresh = g.g.length - 1; setTimeout(() => { wlFresh = -1; }, 1500);
  if (guess === g.w) { wlShowAt = Date.now() + 1400; g.done = 1; g.reward = wlReward(g.g.length); setTimeout(() => { Snd.fanfare(); confetti(); }, 1400); }
  else if (g.g.length >= WL_MAX + g.extra) { wlShowAt = Date.now() + 1400; g.done = 2; setTimeout(() => Snd.tone('triangle', 330, 150, 0.5, 0.2), 1400); }
  save(true); renderWL();
}
function wlShake() { const r = document.querySelector('.wlrow.now'); if (r) { r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); } }
async function wlHint() {
  const g = S.wg; if (!g || g.done) return;
  if (helpCool('wl') > 0) return toast(t('adWait'));
  const free = wlFree(g); if (!free.length) return toast(t('wlNoHints'));
  if (!(await AdGate.show('help', 'wl'))) return;
  const p = free[Math.floor(Math.random() * free.length)]; g.hint.push(p); save(true); renderWL(); toast(t('wlHintOk', { p: p + 1, c: g.w[p] })); // siempre sale el aviso con la letra revelada (y suena la pista), con la ventana de ayuda abierta o cerrada
}
async function wlLast() { const g = S.wg; if (!g || g.done !== 2 || g.extra || g.gaveUp || g.declined) return; if (!(await AdGate.show('last'))) return; g.extra = 1; g.done = 0; g.cur = ''; save(true); renderWL(); }
function wlDecline() { const g = S.wg; if (!g || g.done !== 2 || g.extra || g.gaveUp || g.declined) return; g.declined = 1; save(true); renderWL(); } // no last chance: now the word is shown
function wlGiveUp() { const g = S.wg; if (!g || g.done) return; askConfirm(t('wlGiveAsk'), ok => { if (!ok) return; g.done = 2; g.gaveUp = 1; save(true); renderWL(); }); }
function wlClaim(x) {
  const g = S.wg; if (!g || !g.reward) return; const v = g.reward * x; g.reward = 0; S.diamonds += v; Snd.cash(); confetti(); save(true); toast(t(x > 1 ? 'wlDoubled' : 'wlGot', { v }));
  if (!$('wlg').hidden) renderWL();
}
async function wlMore() { if (wlLeft() > 0) return true; if (await AdGate.show('more')) { S.daily.wextra += WL_MORE; save(true); toast(t('wlMoreOk', { n: WL_MORE })); renderMinigames(); if (!$('wlg').hidden) renderWL(); return true; } return false; }
$('wlg').addEventListener('click', async e => {
  if (e.target.id === 'wlHelp') return closeHelp(); // tocar fuera de la ventana de ayuda la cierra
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) return wlKey(b.dataset.k);
  switch (b.id) {
    case 'wlClose': case 'wlExit': closeWL(); break; case 'wlHintBtn': case 'wlHelpBtn': openHelp(); break; case 'wlHelpX': closeHelp(); break; case 'wlHelpGo': wlHint(); break; case 'wlGive': wlGiveUp(); break; case 'wlLast': wlLast(); break; case 'wlDecline': wlDecline(); break;
    case 'wlClaim': wlClaim(1); break; case 'wlX2': if (await AdGate.show('wdbl')) wlClaim(2); break; case 'wlAgain': wlStart(); break; case 'wlMore': wlMore(); break;
  }
});
$('minigames-root').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'wlPlay') wlStart(); else if (b.id === 'wlMore') wlMore(); else if (b.id === 'ttPlay') ttStart(); else if (b.id === 'ttMore') ttMoreGames(); else if (b.id === 'c4Play') c4Start(); else if (b.id === 'c4More') c4MoreGames(); else if (b.id === 'wsPlay') openWS(); else if (b.id === 'wsMore') wsMore(); });
document.addEventListener('keydown', e => { // PC keyboard (phones use the on-screen keys only)
  if ($('wlg').hidden || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
  if (!$('wlHelp').hidden) { if (k === 'Escape') closeHelp(); return; }
  if (k === 'Enter') { e.preventDefault(); wlKey('ENTER'); } else if (k === 'Backspace') { e.preventDefault(); wlKey('BACK'); } else if (/^[a-zA-ZñÑ]$/.test(k)) wlKey(k.toUpperCase());
});

/* ============ MINI-GAME: TRIKI / TIC-TAC-TOE (cat vs mouse bot) ============
   3 free games/day (+3 per ad, unlimited); a game counts when it starts (win, lose or draw). Win = 3 diamonds, draw = 1 (TT_DRAW = 0 removes it),
   x2 with an ad, free rematch after a loss with an ad. The bot "thinks" ~1 s before each move and makes human-like mistakes (TT_BOT chances). */
const TT_FREE = 3, TT_WIN = 3, TT_DRAW = 1, TT_MORE = 3, TT_BOT = { win: 0.7, block: 0.5, smart: 0.4 }; // chance the bot takes a win / blocks you / prefers centre & corners
const TT_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]; let ttTimer = 0, ttShowAt = 0, ttRevT = 0;
const ttLeft = () => TT_FREE + S.daily.ttextra - S.daily.ttgames;
const ttWinner = b => { for (const l of TT_LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return l; return null; };
const ttFind = (b, p) => { for (const l of TT_LINES) { const v = l.map(i => b[i]); if (v.filter(x => x === p).length === 2 && v.includes(0)) return l[v.indexOf(0)]; } return -1; };
function ttPick(b) {
  const empty = b.map((v, i) => v ? -1 : i).filter(i => i >= 0), w = ttFind(b, 2), k = ttFind(b, 1);
  if (w >= 0 && Math.random() < TT_BOT.win) return w; if (k >= 0 && Math.random() < TT_BOT.block) return k;
  if (Math.random() < TT_BOT.smart) { if (!b[4]) return 4; const c = [0, 2, 6, 8].filter(i => !b[i]); if (c.length) return c[Math.floor(Math.random() * c.length)]; }
  return empty[Math.floor(Math.random() * empty.length)];
}
function renderTT() {
  const g = S.tt; if (!g) return; const wait = g.done && Date.now() < ttShowAt; if (wait) { clearTimeout(ttRevT); ttRevT = setTimeout(renderTT, ttShowAt - Date.now() + 30); } $('ttInfo').textContent = t('wlLeft', { n: Math.min(3, ttLeft()), m: 3 });
  $('ttBoard').innerHTML = g.b.map((v, i) => `<button class="tcell ${!wait && g.line && g.line.includes(i) ? 'win' : ''}" data-c="${i}" ${v || g.done || g.turn !== 1 ? 'disabled' : ''}>${v === 1 ? '<span class="cat">🐱</span>' : v === 2 ? `<span class="mouse">${MOUSE}</span>` : ''}</button>`).join('');
  const next = `<button id="ttAgain" class="go">▶ ${t('wlAgain')}</button>`, exit = `<button id="ttExit">${t('wlExit')}</button>`;
  let msg, act = '';
  if (!g.done) { msg = g.turn === 1 ? t('ttYour') : `🐭 ${t('ttThinking')}<i class="dots"></i>`; act = `<button id="ttGive">🏳 ${t('wlGive')}</button>`; }
  else if (wait) msg = '';
  else {
    msg = g.done === 1 ? `😸 ${t('ttWin')}` : g.done === 2 ? `😿 ${t('ttLose')}` : `😺 ${t('ttDraw')}`;
    if (g.reward) act = `<button id="ttClaim" class="go">${t('claim')} 💎${g.reward}</button><button id="ttX2" class="ad">🎬 ${t('claimX2')} 💎${g.reward * 2}</button>`;
    else act = g.done === 2 && !g.gaveUp ? exit + `<button id="ttRematch" class="ad">🎬 ${t('ttRematch')}</button>` : exit + next;   // perder: Salir | Revancha gratis (anuncio). Si no: Salir | Nueva partida (o +3 partidas con anuncio)
  }
  $('ttMsg').innerHTML = msg; $('ttAct').innerHTML = act;
}
const openTT = () => { $('ttBg').innerHTML = $('bg').innerHTML; $('ttg').hidden = false; renderTT(); };
function closeTT() { if (S.tt && S.tt.done && S.tt.reward) ttClaim(1); $('ttg').hidden = true; renderMinigames(); save(); }
function ttStart(free) { // free = rematch won with an ad (does not use one of the daily games)
  if (!free && S.tt && !S.tt.done) { openTT(); return ttBot(); }
  if (!free && ttLeft() <= 0) return askNoGames({ more: ttMoreGames, start: ttStart, exit: $('ttg').hidden ? null : closeTT });
  if (!free) S.daily.ttgames++; // counts as soon as it starts
  S.tt = { b: Array(9).fill(0), turn: 1, done: 0, reward: 0, line: null }; save(true); Snd.init(); openTT();
}
function ttCheck() {
  const g = S.tt, l = ttWinner(g.b); if (l) { g.line = l; g.done = g.b[l[0]] === 1 ? 1 : 2; } else if (!g.b.includes(0)) g.done = 3;
  if (g.done) { g.reward = g.done === 1 ? TT_WIN : g.done === 3 ? TT_DRAW : 0; setTimeout(() => { if (g.done === 1) { Snd.fanfare(); confetti(); } else if (g.done === 2) Snd.tone('triangle', 330, 150, 0.5, 0.2); else if (g.done === 3) Snd.fx('empate'); }, 500); ttShowAt = Date.now() + 500; save(true); }
}
function ttMove(i) {
  const g = S.tt; if (!g || g.done || g.turn !== 1 || g.b[i]) return; Snd.init(); g.b[i] = 1; Snd.pop(1.2); ttCheck();
  if (!g.done) { g.turn = 2; save(); renderTT(); ttBot(); } else renderTT();
}
function ttBot() { // the mouse "thinks" for a moment (also helps the ad cooldown)
  const g = S.tt; if (!g || g.done || g.turn !== 2) return; clearTimeout(ttTimer); renderTT();
  ttTimer = setTimeout(() => { if (S.tt !== g || g.done || g.turn !== 2) return; g.b[ttPick(g.b)] = 2; Snd.pop(0.7); g.turn = 1; ttCheck(); if (!g.done) save(); renderTT(); }, 800 + Math.random() * 900);
}
function ttClaim(x) {
  const g = S.tt; if (!g || !g.reward) return; const v = g.reward * x; g.reward = 0; S.diamonds += v; Snd.cash(); confetti(); save(true); toast(t(x > 1 ? 'wlDoubled' : 'wlGot', { v })); if (!$('ttg').hidden) renderTT();
}
function ttGiveUp() { // rendirse: cuenta como partida perdida (ya estaba contada al empezar)
  const g = S.tt; if (!g || g.done) return;
  askConfirm(t('wlGiveAsk'), ok => { if (!ok || S.tt !== g || g.done) return; clearTimeout(ttTimer); g.done = 2; g.gaveUp = 1; g.reward = 0; ttShowAt = 0; save(true); renderTT(); });
}
async function ttMoreGames() { if (ttLeft() > 0) return true; if (await AdGate.show('ttmore')) { S.daily.ttextra += TT_MORE; save(true); toast(t('wlMoreOk', { n: TT_MORE })); renderMinigames(); if (!$('ttg').hidden) renderTT(); return true; } return false; }
$('ttg').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.c !== undefined) return ttMove(+b.dataset.c);
  switch (b.id) {
    case 'ttClose': case 'ttExit': closeTT(); break; case 'ttClaim': ttClaim(1); break; case 'ttX2': if (await AdGate.show('ttdbl')) ttClaim(2); break;
    case 'ttGive': ttGiveUp(); break; case 'ttAgain': ttStart(); break; case 'ttMore': ttMoreGames(); break; case 'ttRematch': if (await AdGate.show('rematch')) ttStart(true); break;
  }
});

/* ============ MINI-GAME: CONNECT FOUR (cat vs mouse bot) ============
   3 free games/day (+3 per ad, unlimited); a game counts when it starts (win, lose or draw). Win = 6 diamonds, draw = 2, loss = 0; x2 with an ad; free rematch after a loss with an ad.
   The mouse "thinks" ~1.4 s before each move. Difficulty: it searches C4_BOT.depth moves ahead and blunders C4_BOT.err of the time (tuned by simulation: an average player wins ~35-40%). */
const C4_FREE = 3, C4_WINR = 6, C4_DRAWR = 2, C4_MORE = 3, C4_BOT = { depth: 4, err: 0.25 }; let c4Timer = 0, c4Fresh = -1, c4ShowAt = 0, c4RevT = 0;
const C4_W = 7, C4_H = 6, C4_ORDER = [3, 2, 4, 1, 5, 0, 6], C4_WIN = [];
for (let r = 0; r < C4_H; r++) for (let c = 0; c < C4_W; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
  const er = r + 3 * dr, ec = c + 3 * dc; if (er < 0 || er >= C4_H || ec < 0 || ec >= C4_W) continue;
  C4_WIN.push([0, 1, 2, 3].map(k => (r + k * dr) * C4_W + c + k * dc));
}
const c4Drop = (b, c) => { for (let r = C4_H - 1; r >= 0; r--) if (!b[r * C4_W + c]) return r; return -1; };
const c4Winner = b => { for (const l of C4_WIN) { const v = b[l[0]]; if (v && v === b[l[1]] && v === b[l[2]] && v === b[l[3]]) return l; } return null; };
function c4Eval(b, me) { // score from the point of view of `me`
  let s = 0; const op = 3 - me;
  for (const l of C4_WIN) { let m = 0, o = 0; for (const i of l) { if (b[i] === me) m++; else if (b[i] === op) o++; }
    if (m && o) continue; if (m === 4) return 100000; if (o === 4) return -100000; if (m === 3) s += 6; else if (m === 2) s += 2; if (o === 3) s -= 5; else if (o === 2) s -= 2; }
  for (let r = 0; r < C4_H; r++) { const v = b[r * C4_W + 3]; if (v === me) s += 3; else if (v === op) s -= 3; }
  return s;
}
function c4Mini(b, d, a, be, turn, me) {
  const sc = c4Eval(b, me); if (Math.abs(sc) >= 100000) return sc + (sc > 0 ? d : -d); if (d === 0) return sc;
  let any = false, best = turn === me ? -Infinity : Infinity;
  for (const c of C4_ORDER) { const r = c4Drop(b, c); if (r < 0) continue; any = true; b[r * C4_W + c] = turn; const v = c4Mini(b, d - 1, a, be, 3 - turn, me); b[r * C4_W + c] = 0;
    if (turn === me) { if (v > best) best = v; if (best > a) a = best; } else { if (v < best) best = v; if (best < be) be = best; } if (a >= be) break; }
  return any ? best : 0;
}
function c4Pick(b, who, depth, err) { // who = 1|2 ; picks a column
  const cols = C4_ORDER.filter(c => c4Drop(b, c) >= 0); if (Math.random() < err) return cols[Math.floor(Math.random() * cols.length)];
  let best = -Infinity, pick = cols[0], ties = [];
  for (const c of cols) { const r = c4Drop(b, c); b[r * C4_W + c] = who; const v = c4Mini(b, depth - 1, -Infinity, Infinity, 3 - who, who); b[r * C4_W + c] = 0;
    if (v > best) { best = v; ties = [c]; } else if (v === best) ties.push(c); }
  return ties[Math.floor(Math.random() * ties.length)];
}

const c4Left = () => C4_FREE + S.daily.c4extra - S.daily.c4games;
function renderC4() {
  const g = S.c4; if (!g) return; const wait = g.done && Date.now() < c4ShowAt; if (wait) { clearTimeout(c4RevT); c4RevT = setTimeout(renderC4, c4ShowAt - Date.now() + 30); } const fresh = c4Fresh; c4Fresh = -1; $('c4Info').textContent = t('wlLeft', { n: Math.min(3, c4Left()), m: 3 });
  let cells = '';
  for (let i = 0; i < 42; i++) { const v = g.b[i], col = i % C4_W, r = Math.floor(i / C4_W), on = !g.done && g.turn === 1 && c4Drop(g.b, col) >= 0;
    cells += `<button class="c4c" data-col="${col}" ${on ? '' : 'disabled'}>${v ? `<span class="disc p${v}${!wait && g.line && g.line.includes(i) ? ' win' : ''}${fresh === i ? ' drop' : ''}" style="--fall:${r + 1}">${v === 1 ? '🐱' : '🐭'}</span>` : ''}</button>`; }
  $('c4Board').innerHTML = cells;
  const next = `<button id="c4Again" class="go">▶ ${t('wlAgain')}</button>`, exit = `<button id="c4Exit">${t('wlExit')}</button>`;
  let msg, act = '';
  if (!g.done) { msg = g.turn === 1 ? t('ttYour') : `🐭 ${t('ttThinking')}<i class="dots"></i>`; act = `<button id="c4Give">🏳 ${t('wlGive')}</button>`; }
  else if (wait) msg = '';
  else {
    msg = g.done === 1 ? `😸 ${t('ttWin')}` : g.done === 2 ? `😿 ${t('ttLose')}` : `😺 ${t('ttDraw')}`;
    if (g.reward) act = `<button id="c4Claim" class="go">${t('claim')} 💎${g.reward}</button><button id="c4X2" class="ad">🎬 ${t('claimX2')} 💎${g.reward * 2}</button>`;
    else act = g.done === 2 && !g.gaveUp ? exit + `<button id="c4Rematch" class="ad">🎬 ${t('ttRematch')}</button>` : exit + next;   // perder: Salir | Revancha gratis (anuncio). Si no: Salir | Nueva partida (o +3 partidas con anuncio)
  }
  $('c4Msg').innerHTML = msg; $('c4Act').innerHTML = act;
}
const openC4 = () => { $('c4Bg').innerHTML = $('bg').innerHTML; $('c4g').hidden = false; renderC4(); };
function closeC4() { if (S.c4 && S.c4.done && S.c4.reward) c4Claim(1); $('c4g').hidden = true; renderMinigames(); save(); }
function c4Start(free) { // free = rematch won with an ad (does not use one of the daily games)
  if (!free && S.c4 && !S.c4.done) { openC4(); return c4Bot(); }
  if (!free && c4Left() <= 0) return askNoGames({ more: c4MoreGames, start: c4Start, exit: $('c4g').hidden ? null : closeC4 });
  if (!free) S.daily.c4games++; // counts as soon as it starts
  S.c4 = { b: Array(42).fill(0), turn: 1, done: 0, reward: 0, line: null }; c4Fresh = -1; save(true); Snd.init(); openC4();
}
function c4Check() {
  const g = S.c4, l = c4Winner(g.b); if (l) { g.line = l; g.done = g.b[l[0]] === 1 ? 1 : 2; } else if (!g.b.includes(0)) g.done = 3;
  if (g.done) { g.reward = g.done === 1 ? C4_WINR : g.done === 3 ? C4_DRAWR : 0; setTimeout(() => { if (g.done === 1) { Snd.fanfare(); confetti(); } else if (g.done === 2) Snd.tone('triangle', 330, 150, 0.5, 0.2); else if (g.done === 3) Snd.fx('empate'); }, 800); c4ShowAt = Date.now() + 800; save(true); }
}
function c4Move(col) {
  const g = S.c4; if (!g || g.done || g.turn !== 1) return; const r = c4Drop(g.b, col); if (r < 0) return; Snd.init();
  g.b[r * C4_W + col] = 1; c4Fresh = r * C4_W + col; Snd.pop(1.1); c4Check(); if (!g.done) { g.turn = 2; save(); c4Bot(); } else renderC4();
}
function c4Bot() { // the mouse "thinks" for a moment (also helps the ad cooldown)
  const g = S.c4; if (!g || g.done || g.turn !== 2) return; clearTimeout(c4Timer); const keep = c4Fresh; renderC4(); c4Fresh = -1; void keep;
  c4Timer = setTimeout(() => { if (S.c4 !== g || g.done || g.turn !== 2) return; const col = c4Pick(g.b, 2, C4_BOT.depth, C4_BOT.err), r = c4Drop(g.b, col); g.b[r * C4_W + col] = 2; c4Fresh = r * C4_W + col; Snd.pop(0.7); g.turn = 1; c4Check(); if (!g.done) save(); renderC4(); }, 1000 + Math.random() * 800);
}
function c4Claim(x) {
  const g = S.c4; if (!g || !g.reward) return; const v = g.reward * x; g.reward = 0; S.diamonds += v; Snd.cash(); confetti(); save(true); toast(t(x > 1 ? 'wlDoubled' : 'wlGot', { v })); if (!$('c4g').hidden) renderC4();
}
function c4GiveUp() { // rendirse: cuenta como partida perdida (ya estaba contada al empezar)
  const g = S.c4; if (!g || g.done) return;
  askConfirm(t('wlGiveAsk'), ok => { if (!ok || S.c4 !== g || g.done) return; clearTimeout(c4Timer); g.done = 2; g.gaveUp = 1; g.reward = 0; c4ShowAt = 0; c4Fresh = -1; save(true); renderC4(); });
}
async function c4MoreGames() { if (c4Left() > 0) return true; if (await AdGate.show('c4more')) { S.daily.c4extra += C4_MORE; save(true); toast(t('wlMoreOk', { n: C4_MORE })); renderMinigames(); if (!$('c4g').hidden) renderC4(); return true; } return false; }
$('c4g').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.col !== undefined) return c4Move(+b.dataset.col);
  switch (b.id) {
    case 'c4Close': case 'c4Exit': closeC4(); break; case 'c4Claim': c4Claim(1); break; case 'c4X2': if (await AdGate.show('c4dbl')) c4Claim(2); break;
    case 'c4Give': c4GiveUp(); break; case 'c4Again': c4Start(); break; case 'c4More': c4MoreGames(); break; case 'c4Rematch': if (await AdGate.show('c4re')) c4Start(true); break;
  }
});

/* ============ MINI-GAME: WORD SEARCH (single board: 7x7, 5 words) ============
   Only one level (Easy 7x7, 5 words, 8 directions (diagonals and backwards too)) = 5 diamonds. No level menu: the board starts directly.
   3 free boards/day (+3 per ad); a board counts when it starts. Hint ad (its own 1 min cooldown) makes the first letter of a word glow. x2 reward with an ad. */
const WS_FREE = 3, WS_MORE = 3, WS_PALETTE = ['#ff8fb1', '#ffd45e', '#7cf0c9', '#8cc4ff', '#d4a5ff', '#ffb067', '#b5ead7', '#ffc2d4'];
const D4 = [[0, 1], [1, 0], [1, 1], [-1, 1]], D6 = D4.concat([[0, -1], [-1, 0]]), D8 = D6.concat([[1, -1], [-1, -1]]);
const WS_LEVELS = [{ n: 7, words: 5, min: 3, max: 6, dirs: D8, reward: 5 }];
const WS_WORDS = { en: 'CAT PAW FUR NAP TOY EAR EYE BED BOX RUN SIT TUB PURR MEOW TAIL CLAW FISH YARN BELL PLAY HUNT NOSE LICK SOFT MILK LAZY JUMP KITTY MOUSE CLAWS TREAT CREAM LASER STRAY TABBY SLEEP FLUFF PLUSH SNACK KITTEN COLLAR LITTER FELINE CUDDLE POUNCE SLEEPY CATNIP BASKET WINDOW WHISKER SCRATCH PURRING PLAYFUL HUNTING STRETCH CLIMBER SIAMESE DIAMOND CUDDLES WHISKERS SLEEPING HAIRBALL GROOMING ADOPTION PLAYTIME SNUGGLES AFFECTION CURIOSITY COMPANION SCRATCHES STRETCHES SCRATCHING STRETCHING INDEPENDENT AFFECTIONATE CATERWAULING SUN MOON STAR SKY SEA TREE LEAF ROSE RAIN SNOW WIND FIRE ROCK SAND LAKE RIVER OCEAN CLOUD STORM BEACH FIELD HILL ROAD HOUSE DOOR WALL ROOF GARDEN FLOWER GRASS APPLE PEACH LEMON GRAPE BREAD CAKE PIZZA SOUP RICE CORN BEAN CANDY HONEY SUGAR SALT BOOK PEN CHAIR TABLE LAMP CLOCK PHONE MUSIC SONG DANCE GAME CARD BALL KITE DRUM GUITAR PIANO BIRD DUCK FROG BEAR LION TIGER HORSE SHEEP COW PIG DOG FOX OWL BEE ANT WOLF DEER SNAKE EAGLE WHALE SHARK HAPPY SMILE LAUGH DREAM LUCKY BRAVE KIND SWEET QUICK QUIET BRIGHT GREEN BLUE RED PINK GOLD BLACK WHITE ORANGE PURPLE FRIEND FAMILY SCHOOL PARTY GIFT TRAVEL TRAIN PLANE BOAT CAR BIKE ROBOT SPACE PLANET EARTH MAGIC WIZARD DRAGON CASTLE PIRATE TREASURE BRIDGE FOREST ISLAND JUNGLE DESERT MOUNTAIN SUMMER WINTER SPRING AUTUMN MORNING NIGHT SUNSET RAINBOW BUTTER CHEESE COOKIE BANANA CHERRY MELON TOMATO CARROT POTATO ONION SPOON PLATE FORK CUP SHOE HAT SOCK COAT SHIRT DRESS SCARF GLOVE WATCH RING CROWN', es: 'PEZ OJO COLA GATO PELO LANA CAMA CAJA MIAU GARRA PATAS JUEGO SUEÑO PECES CAZAR RATON LECHE SALTO GATITO BIGOTE PATITA RONRON JARDIN SIESTA COLLAR ROEDOR MIMOSO JUGUETE ARENERO PESCADO CARICIA PELUDOS MAULLAR CASCABEL MAULLIDO CARIÑOSO TRAVIESO JUGUETON ADOPCION PELUDITO ARAÑAZOS COMPAÑERO CURIOSIDAD MAULLANDO CAZADORES JUGUETONES DORMILONES TRAVESURAS COMPAÑEROS AFECTUOSOS ACARICIANDO ESTIRANDOSE RONRONEANDO SOL LUNA CIELO MAR ARBOL HOJA ROSA LLUVIA NIEVE VIENTO FUEGO ROCA ARENA LAGO RIO OCEANO NUBE PLAYA CAMPO MONTE CALLE CASA PUERTA PARED TECHO FLOR PASTO MANZANA PERA UVA LIMON PAN TORTA PIZZA SOPA ARROZ MAIZ FRIJOL DULCE MIEL AZUCAR SAL LIBRO LAPIZ SILLA MESA LAMPARA RELOJ MUSICA CANCION BAILE CARTA BALON COMETA TAMBOR GUITARRA PIANO AVE PATO RANA OSO LEON TIGRE CABALLO OVEJA VACA CERDO PERRO ZORRO BUHO ABEJA HORMIGA LOBO CIERVO SERPIENTE AGUILA BALLENA TIBURON FELIZ SONRISA RISA SUERTE VALIENTE AMABLE RAPIDO CALMA BRILLO VERDE AZUL ROJO ROSADO ORO NEGRO BLANCO NARANJA MORADO AMIGO FAMILIA ESCUELA FIESTA REGALO VIAJE TREN AVION BARCO BICI ROBOT ESPACIO PLANETA TIERRA MAGIA MAGO DRAGON CASTILLO PIRATA TESORO PUENTE BOSQUE ISLA SELVA DESIERTO MONTAÑA VERANO INVIERNO OTOÑO MAÑANA NOCHE ATARDECER ARCOIRIS MANTEQUILLA QUESO GALLETA BANANA CEREZA MELON TOMATE ZANAHORIA PAPA CEBOLLA CUCHARA PLATO TENEDOR TAZA ZAPATO SOMBRERO CALCETIN ABRIGO CAMISA VESTIDO BUFANDA GUANTE ANILLO CORONA' };
const wsLeft = () => WS_FREE + S.daily.wsextra - S.daily.wsgames, wsRnd = n => Math.floor(Math.random() * n), wsN = () => WS_LEVELS[S.ws.lv].n, fmtTime = x => Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0');
const wsCells = (w, n) => [...Array(w.w.length)].map((_, k) => (w.r + w.dr * k) * n + w.c + w.dc * k);
function wsShuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = wsRnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function wsGenerate(L, l) {
  const n = L.n, grid = Array(n * n).fill(''), words = [], pool = wsShuffle(WS_WORDS[l].split(' ').filter(w => w.length >= L.min && w.length <= Math.min(L.max, n)));
  for (const w of pool) {
    if (words.length >= L.words) break; if (words.some(x => x.w.includes(w) || w.includes(x.w))) continue; const dirs = wsShuffle(L.dirs.slice());
    for (let tries = 0; tries < 150; tries++) {
      const [dr, dc] = dirs[tries % dirs.length], r = wsRnd(n), c = wsRnd(n), er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1); if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
      let ok = true; for (let k = 0; k < w.length && ok; k++) { const ch = grid[(r + dr * k) * n + c + dc * k]; if (ch && ch !== w[k]) ok = false; } if (!ok) continue;
      for (let k = 0; k < w.length; k++) grid[(r + dr * k) * n + c + dc * k] = w[k]; words.push({ w, r, c, dr, dc }); break;
    }
  }
  const abc = l === 'es' ? 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for (let i = 0; i < grid.length; i++) if (!grid[i]) grid[i] = abc[wsRnd(abc.length)];
  return { grid: grid.join(''), words };
}
function wsSanity() { const g = S.ws; if (g && !WS_LEVELS[g.lv]) { if (g.done === 1 && g.reward) S.diamonds += g.reward; else if (!g.done) S.daily.wsgames = Math.max(0, S.daily.wsgames - 1); S.ws = null; save(); } } // a saved board from a removed level is closed (prize paid, game refunded)
let wsMenu = true, wsDrag = null, wsAnchor = null, wsShowAt = 0, wsRevT = 0;
function renderWS() {
  const g = S.ws, left = wsLeft(); $('wsInfo').textContent = t('wlLeft', { n: Math.min(3, left), m: 3 });
  if (wsMenu || !g) { // no active board: play button, or "no games left" + ad for more
    $('wsMsg').textContent = left > 0 ? '' : t('wlNoGames'); $('wsBody').innerHTML = '';
    $('wsAct').innerHTML = `<button id="wsExit">${t('wlExit')}</button>` + (left > 0 ? `<button id="wsAgain" class="go">▶ ${t('wlPlay')}</button>` : `<button id="wsMore" class="ad">🎬 ${t('wlMore')}</button>`); return;
  }
  const n = wsN(), wait = g.done && Date.now() < wsShowAt; if (wait) { clearTimeout(wsRevT); wsRevT = setTimeout(renderWS, wsShowAt - Date.now() + 30); }
  $('wsBody').innerHTML = `<div class="wsboard" id="wsBoard" style="--n:${n}">${[...g.grid].map((ch, i) => `<div class="wscell" data-i="${i}">${ch}</div>`).join('')}</div><div class="wswords" id="wsWords"></div>`;
  wsPaint(); let msg = '', act = '';
  if (!g.done) act = `<button id="wsHintBtn" class="ad">🎬 ${t('wlHint')}<small id="wsHintCd"></small></button><button id="wsGive">🏳 ${t('wlGive')}</button>`;
  else if (wait) { msg = ''; act = ''; }
  else if (g.done === 1) { msg = `😸 ${t('wsSolved', { s: fmtTime(g.sec) })}`; act = g.reward ? `<button id="wsClaim" class="go">${t('claim')} 💎${g.reward}</button><button id="wsX2" class="ad">🎬 ${t('claimX2')} 💎${g.reward * 2}</button>` : `<button id="wsExit">${t('wlExit')}</button><button id="wsAgain" class="go">▶ ${t('wlAgain')}</button>`; }
  else { msg = `😿 ${t('wsGaveUp')}`; act = `<button id="wsExit">${t('wlExit')}</button><button id="wsAgain" class="go">▶ ${t('wlAgain')}</button>`; }
  if (g.done) $('wsMsg').textContent = msg; $('wsAct').innerHTML = act; wsTick();
}
function wsPaint() { // recolor cells without rebuilding the board (called while dragging)
  const g = S.ws, board = $('wsBoard'); if (!g || !board) return; const n = wsN(), cells = board.children, sel = (wsDrag ? wsDrag.path : wsAnchor ? [wsAnchor] : []).map(p => p.r * n + p.c);
  for (let i = 0; i < cells.length; i++) { cells[i].className = 'wscell'; cells[i].style.removeProperty('--fc'); }
  if (g.done === 2) g.words.forEach((w, i) => { if (!g.found.includes(i)) wsCells(w, n).forEach(ci => cells[ci].classList.add('rev')); });
  g.fc.forEach((cs, k) => { const col = WS_PALETTE[g.found[k] % WS_PALETTE.length]; cs.forEach(ci => { cells[ci].classList.add('f'); cells[ci].style.setProperty('--fc', col); }); });
  g.hints.forEach(i => { if (!g.found.includes(i)) { const w = g.words[i]; cells[w.r * n + w.c].classList.add('hint'); } });
  sel.forEach(ci => { if (cells[ci]) cells[ci].classList.add('sel'); });
  $('wsWords').innerHTML = g.words.map((w, i) => `<span class="wsw ${g.found.includes(i) ? 'done' : ''} ${g.hints.includes(i) && !g.found.includes(i) ? 'hint' : ''}" style="--fc:${WS_PALETTE[i % WS_PALETTE.length]}">${w.w}</span>`).join('');
}
function wsTick(inc) { // timer + hint cooldown countdown (once per second)
  const g = S.ws; if (!g || g.done || wsMenu || $('wsg').hidden) return; if (inc) g.sec++;
  $('wsMsg').textContent = `⏱ ${fmtTime(g.sec)} · ${g.found.length}/${g.words.length}`;
  const b = $('wsHintBtn'); if (b) { const c = Math.ceil(helpCool('ws') / 1000), e = $('wsHintCd'); if (e) e.textContent = c > 0 ? ` ⏳ ${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}` : ''; b.classList.toggle('cool', c > 0); }
}
function wsSnap(r0, c0, r1, c1) { // straight line (8 directions) from the first cell towards the pointer
  const dr = r1 - r0, dc = c1 - c0; if (!dr && !dc) return [{ r: r0, c: c0 }];
  const a = (Math.round(Math.atan2(dr, dc) / (Math.PI / 4)) + 8) % 8, sr = [0, 1, 1, 1, 0, -1, -1, -1][a], sc = [1, 1, 0, -1, -1, -1, 0, 1][a], n = wsN();
  const len = Math.max(1, Math.round((dr * sr + dc * sc) / (sr * sr + sc * sc))), path = [];
  for (let k = 0; k <= len; k++) { const r = r0 + sr * k, c = c0 + sc * k; if (r < 0 || r >= n || c < 0 || c >= n) break; path.push({ r, c }); }
  return path;
}
function wsCellAt(e) {
  const b = $('wsBoard'); if (!b || !b.children.length) return null; const n = wsN(), f = b.children[0].getBoundingClientRect(), l = b.children[b.children.length - 1].getBoundingClientRect(), pw = (l.right - f.left) / n, ph = (l.bottom - f.top) / n;
  if (!pw || !ph) return null; return { r: Math.max(0, Math.min(n - 1, Math.floor((e.clientY - f.top) / ph))), c: Math.max(0, Math.min(n - 1, Math.floor((e.clientX - f.left) / pw))) };
}
function wsCheck(path) {
  const g = S.ws; if (!g || g.done || path.length < 2) return false; const n = wsN(), idx = path.map(p => p.r * n + p.c), str = idx.map(i => g.grid[i]).join(''), rev = [...str].reverse().join('');
  const k = g.words.findIndex((w, i) => !g.found.includes(i) && (w.w === str || w.w === rev)); if (k < 0) { Snd.fx('error'); return false; }
  g.found.push(k); g.fc.push(idx); g.hints = g.hints.filter(h => h !== k); Snd.coin(); haptic();
  if (g.found.length === g.words.length) { g.done = 1; g.reward = WS_LEVELS[g.lv].reward; wsShowAt = Date.now() + 700; setTimeout(() => { Snd.fanfare(); confetti(); }, 700); save(true); renderWS(); } else { save(); wsPaint(); wsTick(); }
  return true;
}
const openWS = () => { wsSanity(); if (!(S.ws && !S.ws.done) && wsLeft() <= 0) return askNoGames({ more: wsMore, start: openWS, exit: null }); $('wsBg').innerHTML = $('bg').innerHTML; $('wsg').hidden = false; if (S.ws && !S.ws.done) { wsMenu = false; renderWS(); } else wsStart(0); };
function closeWS() { if (S.ws && S.ws.done === 1 && S.ws.reward) wsClaim(1); $('wsg').hidden = true; renderMinigames(); save(); }
function wsStart(lv) {
  if (wsLeft() <= 0) return askNoGames({ more: wsMore, start: () => wsStart(0), exit: $('wsg').hidden ? null : closeWS }); const L = WS_LEVELS[lv], l = lang === 'es' ? 'es' : 'en', gen = wsGenerate(L, l); S.daily.wsgames++; // counts as soon as it starts
  S.ws = { lv, l, grid: gen.grid, words: gen.words, found: [], fc: [], hints: [], sec: 0, done: 0, reward: 0 }; wsMenu = false; wsAnchor = null; Snd.init(); save(true); renderWS();
}
async function wsHint() {
  const g = S.ws; if (!g || g.done) return; if (helpCool('ws') > 0) return toast(t('adWait'));
  const open = g.words.map((w, i) => i).filter(i => !g.found.includes(i)); if (!open.length) return; if (!(await AdGate.show('help', 'ws'))) return;
  const fresh = open.filter(i => !g.hints.includes(i)), pool = fresh.length ? fresh : open, pick = pool[wsRnd(pool.length)]; if (!g.hints.includes(pick)) g.hints.push(pick);
  save(true); wsPaint(); toast(t('wsHintOk'));
}
function wsGiveUp() { const g = S.ws; if (!g || g.done) return; askConfirm(t('wlGiveAsk'), ok => { if (!ok) return; g.done = 2; save(true); renderWS(); }); }
function wsClaim(x) { const g = S.ws; if (!g || !g.reward) return; const v = g.reward * x; g.reward = 0; S.diamonds += v; Snd.cash(); confetti(); save(true); toast(t(x > 1 ? 'wlDoubled' : 'wlGot', { v })); if (!$('wsg').hidden) renderWS(); }
async function wsMore() { if (wsLeft() > 0) return true; if (await AdGate.show('wsmore')) { S.daily.wsextra += WS_MORE; save(true); toast(t('wlMoreOk', { n: WS_MORE })); renderMinigames(); if (!$('wsg').hidden) renderWS(); return true; } return false; }
$('wsg').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.lv !== undefined) return wsStart(+b.dataset.lv);
  switch (b.id) {
    case 'wsClose': case 'wsExit': closeWS(); break; case 'wsHintBtn': wsHint(); break; case 'wsGive': wsGiveUp(); break; case 'wsClaim': wsClaim(1); break;
    case 'wsX2': if (await AdGate.show('wsdbl')) wsClaim(2); break; case 'wsAgain': wsStart(0); break; case 'wsMore': wsMore(); break;
  }
});
$('wsBody').addEventListener('pointerdown', e => { // drag from the first to the last letter (or tap first letter, then last letter)
  const b = e.target.closest('#wsBoard'), g = S.ws; if (!b || !g || g.done) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {}
  const c = wsCellAt(e); if (!c) return; wsDrag = { r0: c.r, c0: c.c, path: [c] }; wsPaint();
});
$('wsBody').addEventListener('pointermove', e => { if (!wsDrag) return; const c = wsCellAt(e); if (!c) return; wsDrag.path = wsSnap(wsDrag.r0, wsDrag.c0, c.r, c.c); wsPaint(); });
$('wsBody').addEventListener('pointerup', () => {
  if (!wsDrag) return; const path = wsDrag.path; wsDrag = null;
  if (path.length === 1) { if (wsAnchor && (wsAnchor.r !== path[0].r || wsAnchor.c !== path[0].c)) { const p = wsSnap(wsAnchor.r, wsAnchor.c, path[0].r, path[0].c); wsAnchor = null; wsCheck(p); } else wsAnchor = wsAnchor ? null : path[0]; }
  else { wsAnchor = null; wsCheck(path); }
  wsPaint();
});
$('wsBody').addEventListener('pointercancel', () => { wsDrag = null; wsPaint(); });

/* ============ DAILY REWARDS MENU (7-day calendar) ============ */
function renderStreak() {
  const sr = S.streak, cur = sr.day ? sr.n : 0;
  const tiles = SREW.map((r, i) => { const n = i + 1, st = n < cur || (n === cur && sr.claimed) ? 'done' : (n === cur + 1 || (cur === 7 && n === 1)) ? 'next' : '';
    const ic = r.k === 'coins' ? PC : r.k === 'dia' ? '💎' : '🌿', tx = r.k === 'coins' ? fmt(prizeCoins(r.m)) : r.k === 'dia' ? '+' + r.v : 'Catnip';
    return `<div class="dt ${st}${n === 7 ? ' d7' : ''}"><small>${t('dayN', { n })}</small><div class="ic">${ic}</div><b>${tx}</b>${r.k === 'coins' ? `<small>≈ ${r.m} min</small>` : ''}${st === 'done' ? '<span class="ck">✓</span>' : ''}</div>`; }).join('');
  $('mbox').innerHTML = `<h3>🎁 ${t('dailyTitle')}</h3><p>${t('dailyDesc')}</p><div class="dgrid">${tiles}</div><button class="mclose" id="stClose">✕</button>`;
}
const openStreak = () => { renderStreak(); openModal(); };
$('dailyOpen').addEventListener('click', openStreak);

/* ============ LUCKY PAW: a golden cat crosses the screen every few minutes - tap it for ~1 minute of production ============ */
const GHOST_CAT = '<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M52 52q12-6 8-20-2 8-9 12z" fill="#dbe8ff" opacity=".7"/><path d="M9 24 11 4 27 13Q32 11 37 13L53 4 55 24Q58 30 58 38V62Q53 56 48 62 43 56 38 62 33 56 28 62 23 56 18 62 13 56 9 62V38Q9 30 9 24Z" fill="#f6faff" stroke="#bcd0ff" stroke-width="2" stroke-linejoin="round"/><path d="M14 20 15 10 23 15ZM50 20 49 10 41 15Z" fill="#cfe0ff"/><ellipse cx="23" cy="34" rx="4" ry="5.5" fill="#2b2250"/><ellipse cx="41" cy="34" rx="4" ry="5.5" fill="#2b2250"/><circle cx="24.5" cy="32" r="1.5" fill="#fff"/><circle cx="42.5" cy="32" r="1.5" fill="#fff"/><path d="M28 42q2 3 4 0 2 3 4 0" fill="none" stroke="#2b2250" stroke-width="2" stroke-linecap="round"/><ellipse cx="17" cy="42" rx="4" ry="2.5" fill="#ffc4dc" opacity=".8"/><ellipse cx="47" cy="42" rx="4" ry="2.5" fill="#ffc4dc" opacity=".8"/><path d="M5 38h8M5 43l8-2M59 38h-8M59 43l-8-2" stroke="#bcd0ff" stroke-width="1.5" stroke-linecap="round"/></svg>';
const LUCKY_EVERY = [240, 420], LUCKY_SECONDS = [45, 75]; let luckyIn = LUCKY_EVERY[0] + Math.random() * (LUCKY_EVERY[1] - LUCKY_EVERY[0]);
function spawnLucky() {
  const el = document.createElement('div'); el.className = 'lucky'; el.innerHTML = GHOST_CAT; el.style.top = (24 + Math.random() * 26) + '%'; document.body.appendChild(el);
  el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const v = Math.max(base * (LUCKY_SECONDS[0] + Math.random() * (LUCKY_SECONDS[1] - LUCKY_SECONDS[0])), (clickVal() / mult()) * 30); // el x7 del Catnip no se aplica a la patita dorada
    gain(v); Snd.init(); Snd.cash(); Snd.crit(); confetti(); toast(t('luckyPaw', { v: fmt(v) })); el.remove(); save(); });
  el.addEventListener('animationend', () => el.remove());
}
function luckyTick() { if (document.hidden || !$('modal').hidden || !$('wlg').hidden || !$('ttg').hidden || !$('c4g').hidden || !$('wsg').hidden) return; if (--luckyIn <= 0) { luckyIn = LUCKY_EVERY[0] + Math.random() * (LUCKY_EVERY[1] - LUCKY_EVERY[0]); spawnLucky(); } }
const BG_ONLINE_SEC = 30 * 60; // switching tabs/apps for less than this still counts as online (no welcome gift)
const BG_EMO = ['🐾', '💗', PARROT, MOUSE, '✨', '🐟', '🧶', '🍪', '🎀', '⭐', '🌸', '💎', '🌈', '🐱', MOUSE, '🍓', '🎈']; // emojis or SVG strings // emojis or SVG strings
function syncBg() { // more floating icons as production grows (max 48); the brand parrot always flies, glowing
  const bg = $('bg'), target = Math.min(48, 5 + Math.floor(6 * Math.pow(Math.log10(base + 1), 0.75))), pool = Math.min(BG_EMO.length, 4 + Math.floor(target / 5));
  const fill = (sp, it) => { const bp = it === PARROT; sp.className = bp ? 'bp' : ''; sp.innerHTML = it;
    sp.style.cssText = `left:${Math.random() * 100}%;font-size:${bp ? 18 + Math.random() * 10 : 14 + Math.random() * 22}px;animation-duration:${(bp ? 20 : 12) + Math.random() * 16}s;animation-delay:-${Math.random() * 20}s`; };
  while (bg.children.length < target) { const sp = document.createElement('span'), np = bg.querySelectorAll('.bp').length; let it = BG_EMO[Math.floor(Math.random() * pool)];
    if (np === 0) it = PARROT; else if (it === PARROT && np >= 3) it = MOUSE; fill(sp, it); bg.appendChild(sp); }
  while (bg.children.length > target) bg.lastChild.remove();
  if (!bg.querySelector('.bp') && bg.firstChild) fill(bg.firstChild, PARROT);
}
function boot() {
  document.querySelectorAll('.pc').forEach(e => e.innerHTML = PAW);
  if (IN_TG && ADS_CONFIG.adsgramBlockId) { const sc = document.createElement('script'); sc.src = 'https://sad.adsgram.ai/js/sad.min.js'; document.head.appendChild(sc); }
  try { tg.ready(); tg.expand(); tg.setHeaderColor && tg.setHeaderColor('#fff7fb'); tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } catch (e) {}
  const saved = readSave(); S = mergeState(saved);
  lang = (S.langSet || (saved && saved.lang && saved.lang !== 'en')) && I18N[S.lang] ? S.lang : deviceLang(); S.lang = lang; $('langSel').value = lang; // si nunca eligió idioma: el del celular
  recalc(); dailyReset();
  // Offline earnings -> welcome gift (claim, or x2 with an ad). Server time is fetched first so the phone clock can't be abused.
  const timeReady = syncClock();
  Promise.race([timeReady, new Promise(r => setTimeout(r, 1500))]).then(() => { clockReady = true; awayReward(saved && saved.t ? Math.max(0, (now() - saved.t) / 1000) : 0); });
  setInterval(syncClock, 30000);
  // Compare with Telegram CloudStorage copy and keep the newest
  try { if (tg.isVersionAtLeast('6.9')) tg.CloudStorage.getItem(SAVE_KEY, (err, val) => { if (err || !val) return; try { const c = JSON.parse(val);
    if (c.t > S.t + 5000 && c.total > S.total) { S = mergeState(c); lang = S.lang; recalc(); renderAll(); toast(t('restored')); } } catch (e) {} }); } catch (e) {}
  // Background decor
  syncBg();
  renderAll();
  // Main game loop (100ms): CPS income, events, UI
  let last = Date.now();
  setInterval(() => { const n = Date.now(), dt = Math.min((n - last) / 1000, 60); last = n; gain(base * mult() * dt); checkWave(); refresh(); if (++saveN % 50 === 0) save(saveN % 300 === 0); }, 100);
  setInterval(() => { if (!document.hidden) { pileTick(); syncBg(); luckyTick(); if (!$('wlg').hidden) wlTick(); if (!$('wsg').hidden) wsTick(true); } }, 1000);
  let hiddenAt = 0, gainedAtHide = 0;
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { hiddenAt = now(); gainedAtHide = S.all; save(true); return; }
    if (!hiddenAt) { syncClock(); return; } const h0 = hiddenAt, g0 = gainedAtHide; hiddenAt = 0; last = Date.now();
    await Promise.race([syncClock(), new Promise(r => setTimeout(r, 1200))]); // al volver se confirma la hora con el servidor
    const away = Math.max(0, (now() - h0) / 1000), got = S.all - g0;
    if (away < BG_ONLINE_SEC) { const miss = base * mult() * away - got; if (miss > 0) gain(miss); } // you only switched tabs/apps: still "online", no gift, just keep producing
    else awayReward(away, got);                                                                       // long absence: real offline gift (minus what was already produced)
  });
  window.addEventListener('pagehide', () => save(true));
  try { tg.onEvent('viewportChanged', () => {}); } catch (e) {}
}
boot();
