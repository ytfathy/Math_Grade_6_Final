/* "Teach me" explanations for Module 5 Ratios & Rates (lessons M5.1–M5.21 = IXL Grade 6 S.1–S.21),
   from "Grade 6 Ratios and Rates — Complete IXL-Style Study Guide". Each lesson also shows the
   unit-rate comic, the section video(s) and the Ratios & Rates infographic. Loaded after teach.js; adds to window.TEACH. */
(function () {
const step = (n, t) => `<li><span class="tw-n">${n}</span><div>${t}</div></li>`;
const ex = (title, body) => `<section class="tw-card"><h3>${title}</h3>${body}</section>`;
const steps = (...a) => `<ol class="tw-steps">${a.map((t, i) => step(i + 1, t)).join('')}</ol>`;
const ans = t => `<p class="tw-ans">${t}</p>`;
const table = (h, rows) => `<table class="rtab"><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const tape = (rows) => `<div class="tapes" role="img" aria-label="Tape diagram">${rows.map(([nm, n, c, v]) => `<div class="tape"><span class="tl">${nm}</span>${`<i style="background:${c}">${v || ''}</i>`.repeat(n)}</div>`).join('')}</div>`;
const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;

const VIDEO_INTRO = 'assets/ratios-part-to-part.mp4';      // 20 s: part-to-part ratio with a colon
const VIDEO_ALL = 'assets/ratios-and-rates.mp4';           // 6 min: the whole Ratios & Rates section
const INFOGRAPHIC = 'assets/ratios-and-rates-infographic.jpg';
const video = (src, title) => ex('🎬 ' + title, `<video src="${src}" controls playsinline preload="metadata" class="tw-video"></video>`);
// 5-page comic "Shrink Any Rate Down to One"; alt text carries the story for screen readers
const COMIC = [
  'Maya’s red car goes 600 meters in 3 minutes and Leo’s blue car goes 720 meters in 4 minutes. They ask how to compare two rates fairly when the times are different.',
  'Maya writes the rates as 600:3 and 720:4, but 3 minutes and 4 minutes do not line up. Leo asks what single number every bottom time can shrink down to. Maya says: down to 1?',
  'Divide each rate by its own bottom number: 600 ÷ 3 = 200 meters per 1 minute and 720 ÷ 4 = 180 meters per 1 minute. 200 beats 180.',
  'With unit rates the red car is faster. Multiply the unit rate by any time to find the distance: 200 × 5 = 1,000 meters in 5 minutes, and the blue car goes 900 meters.',
  'Deal A is $12 for 3 drinks, which is $4 per drink. Deal B is $15 for 5 drinks, which is $3 per drink, so Deal B is cheaper. Reduce to 1 unit, then compare.',
];
const comic = ex('📚 Comic: Shrink Any Rate Down to One', COMIC.map((alt, i) => `<a class="tw-page" href="assets/unit-rate-comic-${i + 1}.jpg" target="_blank" rel="noopener"><img src="assets/unit-rate-comic-${i + 1}.jpg" width="1400" height="788" alt="Comic page ${i + 1} of ${COMIC.length}: ${alt}" class="tw-img" loading="lazy"></a>`).join('') + '<p><small>Tap a page to open it full size.</small></p>');
const media = intro => comic + (intro ? video(VIDEO_INTRO, 'Video: part-to-part ratio') : '') + video(VIDEO_ALL, 'Video: Ratios &amp; Rates') +
  ex('🎨 Infographic: Ratios &amp; Rates', `<a href="${INFOGRAPHIC}" target="_blank" rel="noopener"><img src="${INFOGRAPHIC}" alt="Infographic: Grade 6 Ratios and Rates — writing ratios, equivalent ratio tables, tape diagrams, unit rates, speed = distance ÷ time, and graphing ratio relationships" class="tw-img" loading="lazy"></a><p><small>Tap the picture to open it full size.</small></p>`);

const orderTip = `<p>⚠️ <b>Order matters:</b> the first thing named in the question comes first in the ratio. 4 red to 7 blue is <b>4:7</b>, but blue to red is <b>7:4</b>.</p>`;
const simplify = `<p>To write a ratio in <b>simplest form</b>, divide both numbers by their greatest common factor (GCF), just like simplifying a fraction.</p>`;

const L = {
  'M5.1': ['Write a part-to-part ratio', true,
    ex('What is a part-to-part ratio?', `<p>A <b>ratio</b> compares two quantities. A <b>part-to-part</b> ratio compares one group to another group of the same set — for example apples to oranges.</p>
      <p>You can write a ratio three ways: <b>3 to 5</b>, <b>3:5</b> or ${frac(3, 5)}.</p>${orderTip}`) +
    ex('Example: 6 pens and 9 pencils', steps('Read the order: <b>pens</b> first, then <b>pencils</b>.', 'Write the counts in that order: <b>6:9</b>.', 'If the question says <b>simplest form</b>, divide both by the GCF 3: 6 ÷ 3 = 2 and 9 ÷ 3 = 3.') +
      ans('Pens to pencils = <b>6:9</b>, in simplest form <b>2:3</b>.') +
      `<p>💡 If you know the <b>total</b> and one part, subtract to find the other part first: 35 items with 22 stars → 35 − 22 = 13 moons → <b>22:13</b>.</p>`)],
  'M5.2': ['Write a ratio using a colon', true,
    ex('Writing a ratio with a colon', `<p>A colon <b>:</b> sits between the two numbers of a ratio. “27 cats to 12 dogs” is written <b>27:12</b>.</p>${orderTip}
      <p>A <b>part-to-whole</b> ratio compares one part to the <b>total</b>. Add the parts to get the second number.</p>`) +
    ex('Example: 22 hats and 7 scarves — hats to all items', steps('Find the total: 22 + 7 = <b>29</b> items.', 'Hats come first, the total second: <b>22:29</b>.') +
      ans('Hats to all items = <b>22:29</b>.') + simplify + `<p>Example: 14 muffins to 32 cookies → GCF 2 → <b>7:16</b>.</p>`)],
  'M5.3': ['Write a ratio using a fraction', false,
    ex('A ratio as a fraction', `<p>The ratio <b>a to b</b> can be written as the fraction ${frac('a', 'b')}. The <b>first</b> quantity goes on top (numerator) and the <b>second</b> on the bottom (denominator).</p>${orderTip}`) +
    ex('Example: 6 pens to all 15 writing tools', steps('Add the parts for the whole: 6 pens + 9 pencils = <b>15</b> tools.', `Write pens over the total: ${frac(6, 15)}.`, `Simplify by the GCF 3: ${frac(6, 15)} = ${frac(2, 5)}.`) +
      ans(`Pens to all tools = ${frac(2, 5)}.`) + `<p>💡 A ratio fraction can be “top-heavy”: 12 pears to 4 bananas = ${frac(12, 4)} = ${frac(3, 1)}. Keep the 1 — it shows the ratio 3:1.</p>`)],
  'M5.4': ['Write a ratio', false,
    ex('Three ways to write a ratio', `<p>The same ratio can be written as <b>9 to 30</b>, <b>9:30</b> or ${frac(9, 30)}.</p>
      <p>Decide what the question compares:</p><ul class="tw-list"><li><b>Part to part</b> — one group to another group.</li><li><b>Part to whole</b> — one group to the <b>total</b> (“all items”, “total items”). Add <b>all</b> the parts.</li></ul>${orderTip}`) +
    ex('Example: 17 notebooks, 13 folders, 10 stickers — notebooks to all items', steps('Total: 17 + 13 + 10 = <b>40</b>.', 'Notebooks first, total second: <b>17:40</b>.') + ans('Notebooks to all items = <b>17:40</b>.') + simplify)],
  'M5.5': ['Write a ratio: word problems', false,
    ex('Ratios in word problems', `<p>Find the two quantities in the story, then write them in the order the question asks.</p>
      ${steps('Underline what is being compared (for example <b>stars</b> to <b>moons</b>).', 'Find each number in the story. If a total is given, subtract to find the missing part (“the rest”).', 'Write the ratio in order and simplify if asked.')}`) +
    ex('Example: A club has 52 members. 28 brought green beads and the rest brought yellow beads.', steps('The rest: 52 − 28 = <b>24</b> brought yellow beads.', 'Green to yellow: <b>28:24</b>.', 'Simplify by the GCF 4: <b>7:6</b>.') + ans('Green to yellow = <b>7:6</b>.'))],
  'M5.6': ['Which model represents the ratio?', false,
    ex('Matching a model to a ratio', `<p>A model (picture) shows a ratio when the two counts are the <b>same multiple</b> of the ratio numbers — and in the <b>same order</b>.</p>
      ${steps('Write the ratio, e.g. <b>2 tulips : 9 roses</b>.', 'For each model, divide each count by its ratio number.', 'The correct model gives the <b>same</b> answer both times.')}`) +
    ex('Example: a ratio of 2 tulips to 9 roses', `<p>Model: <b>4 tulips and 18 roses</b> → 4 ÷ 2 = 2 and 18 ÷ 9 = 2. Same multiplier ✔</p><p>Model: 18 tulips and 4 roses ✘ — the order is reversed.</p>` + ans('4 tulips and 18 roses shows <b>2:9</b>.'))],
  'M5.7': ['Identify equivalent ratios', false,
    ex('What are equivalent ratios?', `<p><b>Equivalent ratios</b> show the same relationship, like equivalent fractions. You get them by <b>multiplying or dividing both terms by the same number</b>.</p>
      <p>⚠️ Never add the same number to both terms: 1:2 → 3:4 is <b>not</b> equivalent!</p>`) +
    ex('Two quick tests', steps('<b>Find the multiplier:</b> 2:3 → 6:9 — both are × 3, so they are equivalent.', `<b>Cross-multiply:</b> for 2:3 and 15:21, 2 × 21 = 42 and 3 × 15 = 45. 42 ≠ 45, so they are <b>not</b> equivalent.`) +
      ans('Equal cross-products → equivalent ratios.'))],
  'M5.8': ['Write an equivalent ratio', false,
    ex('Finding a missing term', steps('Compare the two terms you know to find the multiplier (or divisor).', 'Do the <b>same</b> to the other term.')) +
    ex('Example: 2:3 = 4:?', `<p>2 → 4 means × 2. So 3 × 2 = <b>6</b>.</p>` + ans('2:3 = <b>4:6</b>.') +
      `<p>Example: 35:50 with a first term of 7 → 35 ÷ 5 = 7, so 50 ÷ 5 = 10 → <b>7:10</b>.</p>`)],
  'M5.9': ['Ratio tables', false,
    ex('What is a ratio table?', `<p>A <b>ratio table</b> lists equivalent ratios. Every row is the first row multiplied by the same number.</p>
      ${table(['Apples', 'Oranges'], [[2, 3], [4, 6], [6, 9], [8, 12]])}<p>Each row adds another 2 apples and 3 oranges — the ratio stays 2:3.</p>`) +
    ex('Example: (4, 10), (6, ?), (10, 25)', steps('Find the unit rate: 10 ÷ 4 = <b>2.5</b> oranges for each apple.', 'Multiply the missing row: 6 × 2.5 = <b>15</b>.', 'Check another row: 10 × 2.5 = 25 ✔') + ans('The missing value is <b>15</b>.'))],
  'M5.10': ['Equivalent ratios: word problems', false,
    ex('Scaling a ratio in a story', steps('Write the ratio from the story in order.', 'Find the multiplier from the number you know.', 'Multiply the other term by the same number.')) +
    ex('Example: 3 stars for every 5 moons. Liam uses 15 stars. How many moons?', `<p>Stars 3 → 15 is × 5, so moons 5 × 5 = <b>25</b>.</p>` + ans('<b>25 moons</b>.') +
      `<p>Example: books to magazines is 2:9 and there are 72 magazines → 72 ÷ 9 = 8 → 2 × 8 = <b>16 books</b>.</p>`)],
  'M5.11': ['Unit rates', false,
    ex('Rates and unit rates', `<p>A <b>rate</b> compares two quantities with <b>different units</b> (miles and hours, dollars and books).</p>
      <p>A <b>unit rate</b> tells how much for <b>1</b> unit: miles <b>per 1</b> hour. Find it by <b>dividing</b> the first amount by the second.</p>`) +
    ex('Example: 72 miles in 4 hours', `<p>72 ÷ 4 = <b>18</b>.</p>` + ans('<b>18 miles per hour</b>.') + `<p>Unit rates can be decimals: 36 points in 8 games → 36 ÷ 8 = <b>4.5 points per game</b>.</p>`)],
  'M5.12': ['Rates: word problems', false,
    ex('Solving rate problems', steps('Find the unit rate (the amount for 1).', 'To find a bigger amount, <b>multiply</b> the unit rate.', 'To find how long / how many, <b>divide</b> by the unit rate.')) +
    ex('Examples', `<p>Maya reads 36 pages in 6 hours → 36 ÷ 6 = 6 pages per hour → in 7 hours: 6 × 7 = <b>42 pages</b>.</p>
      <p>A machine packs 24 boxes in 3 minutes → 8 boxes per minute → 88 boxes take 88 ÷ 8 = <b>11 minutes</b>.</p>` + ans('Always find the amount for 1 first.'))],
  'M5.13': ['Calculate speed, distance, or time: word problems', false,
    ex('The distance formula', `<p>Three forms of the same rule:</p><ul class="tw-list"><li><b>Distance = Speed × Time</b></li><li><b>Speed = Distance ÷ Time</b></li><li><b>Time = Distance ÷ Speed</b></li></ul><p>Pick the form that gives the thing you are looking for.</p>`) +
    ex('Examples', `<p>A train travels 125 miles in 5 hours → speed = 125 ÷ 5 = <b>25 mph</b>.</p>
      <p>Liam cycles at 73 km/h for 3 hours → distance = 73 × 3 = <b>219 km</b>.</p><p>A bus at 55 mph travels 440 miles → time = 440 ÷ 55 = <b>8 hours</b>.</p>` + ans('Speed is a unit rate: distance per 1 hour.'))],
  'M5.14': ['Ratios and rates: complete a table and make a graph', false,
    ex('From table to graph', `<p>Each row of a ratio table is an ordered pair <b>(x, y)</b>. Because the ratios are equivalent, the points always lie on a <b>straight line through (0, 0)</b>.</p>
      ${steps('Find the rule (y for x = 1), e.g. y = 9x.', 'Multiply each x by that number to fill the table.', 'Plot each pair (x, y).')}`) +
    ex('Example: y = 9x', table(['x', 'y'], [[1, 9], [2, 18], [3, 27]]) + ans('Points to graph: <b>(1, 9), (2, 18), (3, 27)</b>.') +
      `<p>A graph through (1, 12) and (2, 24) has y = 12x, so at x = 5, y = 12 × 5 = <b>60</b>.</p>`)],
  'M5.15': ['Use tape diagrams to solve ratio word problems', false,
    ex('What is a tape diagram?', `<p>A <b>tape diagram</b> shows each quantity as equal-sized boxes. Find the value of <b>one box</b>, and you can find everything.</p>`) +
    ex('Example: boys to girls is 3:5 and there are 32 students', tape([['Boys', 3, '#ff8a65', 4], ['Girls', 5, '#4db6ac', 4]]) +
      steps('Count the boxes: 3 + 5 = <b>8</b> boxes.', 'One box: 32 ÷ 8 = <b>4</b> students.', 'Boys: 3 × 4 = <b>12</b>. Girls: 5 × 4 = <b>20</b>.') + ans('<b>12 boys and 20 girls</b>.') +
      `<p>💡 If you know the <b>difference</b>, divide it by the difference in boxes: ratio 6:7 with 12 more turtles → 1 box = 12 → total 13 × 12 = <b>156</b>.</p>`)],
  'M5.16': ['Compare ratios: word problems', false,
    ex('Comparing two ratios', `<p>Write each ratio as a fraction, then compare them — with a common denominator or by <b>cross-multiplying</b>.</p>`) +
    ex('Example: compare 3:4 and 5:7', `<p>As fractions: ${frac(3, 4)} and ${frac(5, 7)}.</p>` + steps('Common denominator 28: 21/28 vs 20/28.', 'Or cross-multiply: 3 × 7 = 21 and 5 × 4 = 20.') + ans('21 &gt; 20, so <b>3:4 is greater</b>.'))],
  'M5.17': ['Compare rates: word problems', false,
    ex('Comparing two rates', steps('Change both rates to <b>unit rates</b> with the same units.', 'Shopping (“better buy”): the <b>lower</b> price per item wins.', 'Speed or work (“faster”, “more”): the <b>higher</b> unit rate wins.')) +
    ex('Example: Store A sells 4 notebooks for $10, Store B sells 6 for $12', `<p>Store A: $10 ÷ 4 = <b>$2.50</b> each. Store B: $12 ÷ 6 = <b>$2.00</b> each.</p>` + ans('$2.00 &lt; $2.50, so <b>Store B</b> is the better deal.'))],
  'M5.18': ['Ratios and rates: word problems', false,
    ex('Choosing a strategy', `<ul class="tw-list"><li><b>Rate problems:</b> find the amount for 1, then multiply.</li><li><b>Part of a total with a ratio:</b> add the ratio parts, find one part, then multiply.</li><li><b>Two-step trips:</b> distance = speed × time, then add any extra distance.</li></ul>`) +
    ex('Examples', `<p>5 pens cost $20 → $4 each → 8 pens cost <b>$32</b>.</p><p>48 students, walk : bus = 3:5 → 8 parts → 1 part = 6 → walkers 3 × 6 = <b>18</b>.</p>` + ans('Find the value of 1 first.'))],
  'M5.19': ['Do the ratios form a proportion?', false,
    ex('What is a proportion?', `<p>A <b>proportion</b> is an equation that says two ratios are equal, like ${frac(2, 5)} = ${frac(6, 15)}.</p>
      ${steps('Cross-multiply the two ratios.', 'If the products are <b>equal</b>, the ratios form a proportion.')}`) +
    ex('Example: 2:3 and 13:18', `<p>2 × 18 = 36 and 3 × 13 = 39.</p>` + ans('36 ≠ 39, so they do <b>not</b> form a proportion.') + `<p>1:2 and 2:4 → 1 × 4 = 4 and 2 × 2 = 4 → <b>Yes</b>.</p>`)],
  'M5.20': ['Solve the proportion', false,
    ex('Solving for the unknown', steps('Look for a scale factor between the numerators or the denominators, <b>or</b> cross-multiply.', 'Divide to get the unknown by itself.')) +
    ex(`Example: ${frac(2, 3)} = ${frac('x', 12)}`, `<p><b>Scale factor:</b> 3 × 4 = 12, so x = 2 × 4 = <b>8</b>.</p><p><b>Cross-multiply:</b> 3 × x = 2 × 12 = 24 → x = 24 ÷ 3 = <b>8</b>.</p>` + ans('<b>x = 8</b>.'))],
  'M5.21': ['Scale drawings: word problems', false,
    ex('Using a scale', `<p>A <b>scale</b> (like 1 inch = 8 feet) is a ratio between the drawing and the real object. Set up</p><p style="text-align:center">${frac('drawing', 'actual')} = ${frac('drawing', 'actual')}</p><p>and solve for the missing measurement.</p>`) +
    ex('Example: on a map 2 cm = 15 km. Two cities are 6 cm apart.', `<p>${frac(2, 15)} = ${frac(6, 'x')}. Because 2 × 3 = 6, multiply 15 × 3 = 45.</p>` + ans('The cities are <b>45 km</b> apart.') +
      `<p>💡 For a perimeter, change each side to its real length first, then add.</p>`)],
};

window.TEACH = window.TEACH || {};
Object.entries(L).forEach(([code, [title, intro, html]]) => { window.TEACH[code] = { title, html: html + media(intro) }; });
})();
