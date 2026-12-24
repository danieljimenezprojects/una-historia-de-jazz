// LOS DIBUJOS. Cada escena es un SVG de 1200 x 700 hecho a mano con formas simples.
const farola = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <circle cy="-250" r="150" fill="url(#halo)"/><path d="M-4 0V-225H4V0ZM-12 0V-14H12V0Z" fill="#071a17"/>
  <path d="M-15-262H15L10-226H-10Z" fill="#ffb45e"/><path d="M-20-262L0-282 20-262Z" fill="#071a17"/>
  <path d="M-10 6H10L22 120H-20Z" fill="#ff9440" opacity=".22"/></g>`;

const paraguas = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0-70V130q0 14-13 14t-13-12" fill="none" stroke="#1b1b1b" stroke-width="5"/>
  <path d="M-110 0C-104-94 104-94 110 0Q91-17 73 0 55-17 37 0 18-17 0 0-18-17-37 0-55-17-73 0-91-17-110 0Z" fill="#f6f1e4"/>
  <path d="M30-68C75-60 107-40 110 0Q91-17 73 0C73-30 55-55 30-68Z" fill="#b9c4b8" opacity=".6"/>
  <g fill="#1b1b1b"><circle cx="-70" cy="-30" r="9"/><circle cx="-32" cy="-52" r="9"/><circle cx="-22" cy="-22" r="9"/><circle cx="14" cy="-44" r="9"/><circle cx="50" cy="-26" r="9"/><circle cx="84" cy="-22" r="7"/></g></g>`;

// Candela: gabardina verde oscura, sombrero de copa y una bota de cada color
const candela = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cy="4" rx="62" ry="8" fill="#000" opacity=".3"/>
  <path d="M-22-60L-26 0H-2L-4-60Z" fill="#e2503a"/><path d="M4-60L6 0H32L22-60Z" fill="#f2c230"/>
  <path d="M-20-190Q0-202 20-190L42-48Q0-34-42-48Z" fill="#2d6b52"/><path d="M4-196L20-190 42-48Q24-40 8-40Z" fill="#1d4a39"/>
  <path d="M-34-112H36" stroke="#143529" stroke-width="7"/>
  <path d="M-19-214Q-30-184-22-164L-8-186ZM19-214Q30-184 22-164L8-186Z" fill="#241512"/><circle cy="-212" r="19" fill="#e8b48e"/>
  <path d="M-30-222H30V-228H19V-268H-19V-228H-30Z" fill="#151515"/><path d="M-19-236H19V-228H-19Z" fill="#e2503a"/>
  <path d="M16-180L62-150" stroke="#2d6b52" stroke-width="13" stroke-linecap="round"/></g>`;

const jose = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cy="4" rx="40" ry="7" fill="#000" opacity=".3"/><path d="M-18-90L-30-2H-12L0-70 14-20 32-24 18-90Z" fill="#16201f"/>
  <path d="M-22-180Q0-190 22-180L24-84H-24Z" fill="#8f3b2c"/><path d="M4-184L22-180 24-84H8Z" fill="#6d2a20"/>
  <circle cy="-202" r="18" fill="#dba47d"/><path d="M-19-202Q-20-226 2-224 22-222 18-204 0-214-19-202Z" fill="#2a1a14"/></g>`;

const defs = `<defs><radialGradient id="halo"><stop stop-color="#ffb45e" stop-opacity=".6"/><stop offset="1" stop-color="#ff9440" stop-opacity="0"/></radialGradient>
  <linearGradient id="cielo" x2="0" y2="1"><stop stop-color="#0c2622"/><stop offset="1" stop-color="#2f6a5a"/></linearGradient>
  <linearGradient id="suelo" x2="0" y2="1"><stop stop-color="#1c4a40"/><stop offset="1" stop-color="#0d2925"/></linearGradient></defs>`;

const ventanas = (x, y, c, f, luz) => Array.from({ length: c * f }, (_, i) =>
  `<path d="M${x + (i % c) * 58} ${y + Math.floor(i / c) * 92}h28v50h-28Z" fill="${luz.includes(i) ? '#ffb45e' : '#0b2420'}"/>`).join('');

const lienzo = d => `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${defs}${d}</svg>`;

const ESCENAS = {
  noche: () => lienzo(`<path d="M0 0H1200V560H0Z" fill="url(#cielo)"/>
    <path d="M0 430Q200 330 420 400T820 370 1200 400V570H0Z" fill="#28594c"/>
    <path d="M700 560V300H712V250L742 96 772 250V300H784V400H890V560Z" fill="#183f36"/>
    <path d="M742 96L772 250V300H784V400H890V560H750Z" fill="#12332c"/><path d="M742 70V100M734 80H750" stroke="#183f36" stroke-width="4"/>
    <circle cx="742" cy="278" r="12" fill="#ffb45e"/><path d="M732 330h20v44h-20Z" fill="#0b2420"/>
    <path d="M0 300L150 262 300 300V570H0Z" fill="#123830"/><path d="M300 350H440V570H300Z" fill="#17443a"/>${ventanas(40, 330, 4, 2, [6])}${ventanas(330, 390, 2, 2, [2])}
    <path d="M930 250H1200V570H930Z" fill="#123830"/><path d="M915 240H1200V262H915Z" fill="#0b2420"/>${ventanas(965, 300, 4, 3, [0, 5, 7])}
    <path d="M0 560H1200V700H0Z" fill="url(#suelo)"/>
    ${farola(520, 566, .62)}${farola(880, 572, 1.1)}${farola(255, 566, .45)}
    <g fill="#ff9440" opacity=".3"><ellipse cx="600" cy="655" rx="120" ry="11"/><ellipse cx="330" cy="625" rx="70" ry="7"/><ellipse cx="960" cy="640" rx="100" ry="9"/></g>
    ${candela(650, 640, 1.05)}${paraguas(715, 362, 1.05)}`),

  paraguas: () => lienzo(`<path d="M0 0H1200V700H0Z" fill="#3f8fa6"/><circle cx="800" cy="210" r="92" fill="#ffd35c"/>
    <g fill="#8cc4cc"><path d="M120 190q20-50 80-34 40-50 100 4 60 0 60 30Z"/><path d="M850 130q20-40 70-26 40-36 90 6 50 0 50 20Z"/></g>
    <path d="M0 430Q300 260 640 400T1200 330V700H0Z" fill="#2f7480"/><path d="M0 540Q260 380 560 500T1200 440V700H0Z" fill="#2f7a55"/>
    <path d="M0 640Q420 470 760 580T1200 570V700H0Z" fill="#1f5c40"/>
    <g transform="translate(770 60)"><path d="M250 480V390" stroke="#143f36" stroke-width="14"/><circle cx="250" cy="340" r="72" fill="#1f5c40"/><path d="M250 268a72 72 0 0 1 0 144q40-70 0-144Z" fill="#17452f"/></g>
    <g fill="#f6f1e4"><circle cx="440" cy="590" r="6"/><circle cx="480" cy="612" r="6"/><circle cx="820" cy="622" r="6"/><circle cx="900" cy="610" r="6"/><circle cx="340" cy="625" r="6"/></g>
    ${candela(610, 590, .9)}${paraguas(666, 352, .9)}`),

  cafe: () => lienzo(`<path d="M0 0H1200V700H0Z" fill="#6b2a24"/><path d="M0 0H1200V90H0Z" fill="#4a1a17"/>
    <path d="M0 700V210H90V290H180V370H270V450H360V700Z" fill="#4a1a17"/><path d="M0 210H90V222H0ZM90 290H180V302H90ZM180 370H270V382H180ZM270 450H360V462H270Z" fill="#a4493a"/>
    <path d="M600 0V190" stroke="#2c0f0d" stroke-width="5"/><path d="M330 620L545 232H655L870 620Z" fill="#ffcf8f" opacity=".16"/><path d="M530 240Q540 180 600 178T670 240Z" fill="#f0a35e"/>
    <path d="M850 160H1150V180H850ZM850 300H1150V320H850Z" fill="#3a1412"/>
    <g fill="#e9c9a6"><path d="M880 110h38v50h-38ZM940 124h30v36h-30ZM1080 100h40v60h-40ZM900 254h44v46h-44Z"/></g><g fill="#c46a4e"><path d="M990 104h30v56h-30ZM970 262h32v38h-32ZM1040 240h40v60h-40Z"/></g>
    <path d="M590 500H610V660H590ZM530 660H670V674H530Z" fill="#2c0f0d"/><ellipse cx="600" cy="500" rx="190" ry="34" fill="#c98a5a"/><path d="M410 500a190 34 0 0 0 380 0v14a190 34 0 0 1-380 0Z" fill="#7d4a2c"/>
    <g><ellipse cx="530" cy="496" rx="44" ry="9" fill="#f6ead8"/><path d="M502 450H558Q556 492 530 492T502 450Z" fill="#f6ead8"/><ellipse cx="530" cy="450" rx="28" ry="7" fill="#26120c"/></g>
    <g><ellipse cx="672" cy="500" rx="44" ry="9" fill="#dfe6d6"/><path d="M644 454H700Q698 496 672 496T644 454Z" fill="#dfe6d6"/><ellipse cx="672" cy="454" rx="28" ry="7" fill="#d9c77a"/></g>
    <g fill="none" stroke="#f6ead8" stroke-width="5" stroke-linecap="round" opacity=".45"><path d="M522 432q-16-24 0-46t0-46"/><path d="M542 430q16-22 0-42"/><path d="M672 436q-16-24 0-46t0-40"/></g>`),

  // La calle del principio, ya vacía y del color de la ceniza
  final: () => lienzo(`<path d="M0 0H1200V700H0Z" fill="#cfcac0"/><path d="M0 430Q200 330 420 400T820 370 1200 400V570H0Z" fill="#c0bab0"/>
    <path d="M700 560V300H712V250L742 96 772 250V300H784V400H890V560Z" fill="#aca69c"/>
    <path d="M0 300L150 262 300 300V570H0Z" fill="#9d978d"/><path d="M300 350H440V570H300ZM930 250H1200V570H930Z" fill="#a8a298"/>
    <path d="M0 560H1200V700H0Z" fill="#8d877e"/><path d="M501 572V320H509V572ZM488 320L492 280H518L522 320ZM876 572V320H884V572ZM863 320L867 280H893L897 320Z" fill="#5d5851"/>
    <ellipse cx="640" cy="640" rx="120" ry="12" fill="#c3beb4"/><g transform="rotate(158 660 610)">${paraguas(660, 610, .9)}</g>`),
};
