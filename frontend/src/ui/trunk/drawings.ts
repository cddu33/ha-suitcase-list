// Empty trunk, car and roof box, 1600 x 1200.
//
// Never change this size, nor what is drawn where: the numbers already placed
// would no longer be in the right place. The Android app puts the trunk, the
// seats and the box in the same areas.
import { css, svg, type SVGTemplateResult } from "lit";
import type { Place } from "../../data/types";

export const DRAWING_RATIO = 1600 / 1200;

/** Colors taken from the theme; the inside stays dark behind the numbers. */
export const drawingStyles = css`
  .drawing {
    --body: var(--primary-color, #009ac7);
    --shade: color-mix(in srgb, var(--body) 72%, #000);
    --shine: color-mix(in srgb, var(--body) 78%, #fff);
    --line: color-mix(in srgb, var(--body) 50%, #000);
    --sky: color-mix(
      in srgb,
      var(--primary-color, #009ac7) 12%,
      var(--card-background-color, #fff)
    );
    --ground: color-mix(
      in srgb,
      var(--primary-text-color, #212121) 16%,
      var(--card-background-color, #fff)
    );
    --shadow: color-mix(in srgb, #000 24%, var(--ground));
    --inside: #2a323b;
    --floor: #3b4651;
    --seat: #4c5966;
    --edge: #66757f;
    --rubber: #171b20;
    --glass: #9db6c6;
    --metal: #c9d1d7;
    display: block;
    width: 100%;
    height: 100%;
  }
  .drawing .stroke {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

const trunk = svg`
  <rect width="1600" height="1200" fill="var(--sky)" />
  <rect y="985" width="1600" height="215" fill="var(--ground)" />
  <ellipse cx="800" cy="1112" rx="700" ry="42" fill="var(--shadow)" />
  <rect x="205" y="960" width="190" height="160" rx="42" fill="var(--rubber)" />
  <rect x="1205" y="960" width="190" height="160" rx="42" fill="var(--rubber)" />
  <!-- Tailgate, open above the trunk. -->
  <path d="M330 176 L402 60 Q414 40 440 40 H1160 Q1186 40 1198 60 L1270 176 Z" fill="var(--shade)" />
  <path d="M420 150 L466 78 H1134 L1180 150 Z" fill="var(--glass)" />
  <path d="M560 150 L606 78 H690 L644 150 Z" fill="#fff" opacity=".28" />
  <!-- Body. -->
  <path d="M150 1010 V360 Q150 168 342 168 H1258 Q1450 168 1450 360 V1010 Z" fill="var(--body)" />
  <path d="M182 420 V366 Q182 200 348 200 H560" class="stroke" stroke="var(--shine)" stroke-width="10" />
  <!-- Opening. -->
  <rect x="222" y="226" width="1156" height="676" rx="96" fill="var(--rubber)" />
  <rect x="244" y="248" width="1112" height="632" rx="78" fill="var(--inside)" />
  <!-- Back seats seen from behind. -->
  <g fill="var(--seat)" stroke="var(--edge)" stroke-width="5">
    <rect x="455" y="268" width="150" height="70" rx="26" />
    <rect x="725" y="268" width="150" height="70" rx="26" />
    <rect x="995" y="268" width="150" height="70" rx="26" />
    <path d="M372 372 Q372 322 422 322 H668 V694 H352 Z" />
    <path d="M668 322 H932 V694 H668 Z" />
    <path d="M932 322 H1178 Q1228 322 1228 372 L1248 694 H932 Z" />
  </g>
  <!-- Floor, larger towards us. -->
  <path d="M352 694 H1248 L1338 850 Q1322 880 1278 880 H322 Q278 880 262 850 Z" fill="var(--floor)" />
  <path d="M352 694 H1248 M620 694 L572 880 M980 694 L1028 880" class="stroke" stroke="var(--edge)" stroke-width="5" />
  <path d="M296 806 H1304" class="stroke" stroke="var(--edge)" stroke-width="5" stroke-dasharray="26 22" />
  <!-- Lights. -->
  <g>
    <rect x="164" y="450" width="48" height="250" rx="22" fill="#c62828" />
    <rect x="164" y="632" width="48" height="68" rx="22" fill="#ffb74d" />
    <rect x="1388" y="450" width="48" height="250" rx="22" fill="#c62828" />
    <rect x="1388" y="632" width="48" height="68" rx="22" fill="#ffb74d" />
  </g>
  <!-- Bumper. -->
  <rect x="112" y="918" width="1376" height="142" rx="58" fill="var(--shade)" />
  <path d="M176 944 H1424" class="stroke" stroke="var(--body)" stroke-width="12" />
  <rect x="642" y="954" width="316" height="72" rx="14" fill="#f4f6f7" />
  <path d="M690 990 H770 M800 990 H910" class="stroke" stroke="#55616b" stroke-width="14" />
`;

/** Its back is on the left. */
const seat = (x: number, y: number, height: number) => svg`
  <g fill="var(--seat)" stroke="var(--edge)" stroke-width="5">
    <rect x=${x + 26} y=${y} width="184" height=${height} rx="38" />
    <rect x=${x} y=${y - 4} width="66" height=${height + 8} rx="30" />
    <rect x=${x - 12} y=${y + height * 0.24} width="38" height=${height * 0.52} rx="17" />
  </g>
`;

const wheel = (x: number, y: number) =>
  svg`<rect x=${x} y=${y} width="214" height="92" rx="34" fill="var(--rubber)" />`;

const car = svg`
  <rect width="1600" height="1200" fill="var(--ground)" />
  <path d="M0 74 H1600 M0 1126 H1600" class="stroke" stroke="var(--sky)" stroke-width="16" stroke-dasharray="120 90" />
  <rect x="60" y="214" width="1500" height="838" rx="220" fill="var(--shadow)" />
  ${wheel(208, 158)}${wheel(1136, 158)}${wheel(208, 950)}${wheel(1136, 950)}
  <path d="M1030 200 L1012 128 Q1010 112 1028 112 H1058 Q1078 112 1080 134 L1086 200 Z" fill="var(--shade)" />
  <path d="M1030 1000 L1012 1072 Q1010 1088 1028 1088 H1058 Q1078 1088 1080 1066 L1086 1000 Z" fill="var(--shade)" />
  <!-- Body: the front, on the right, is rounder. -->
  <path
    d="M158 188 H1236 C1452 188 1548 330 1548 600 S1452 1012 1236 1012 H158 Q52 1012 52 890 V310 Q52 188 158 188 Z"
    fill="var(--body)"
  />
  <path d="M1218 316 Q1386 336 1452 404 M1218 884 Q1386 864 1452 796" class="stroke" stroke="var(--shade)" stroke-width="9" />
  <path d="M1262 226 Q1400 236 1466 348" class="stroke" stroke="var(--shine)" stroke-width="10" />
  <path d="M1452 268 Q1508 318 1524 402 L1484 380 Q1470 322 1428 288 Z" fill="#ffe9ae" />
  <path d="M1452 932 Q1508 882 1524 798 L1484 820 Q1470 878 1428 912 Z" fill="#ffe9ae" />
  <rect x="60" y="256" width="26" height="150" rx="13" fill="#c62828" />
  <rect x="60" y="794" width="26" height="150" rx="13" fill="#c62828" />
  <!-- Windshield. -->
  <path d="M1086 258 L1168 288 Q1236 600 1168 912 L1086 942 Z" fill="var(--glass)" />
  <path d="M1112 330 L1168 350 Q1184 420 1190 500 L1112 470 Z" fill="#fff" opacity=".28" />
  <!-- Inside, without the roof. -->
  <rect x="98" y="236" width="1024" height="728" rx="66" fill="var(--rubber)" />
  <rect x="116" y="254" width="988" height="692" rx="50" fill="var(--inside)" />
  <rect x="138" y="288" width="266" height="624" rx="30" fill="var(--floor)" stroke="var(--edge)" stroke-width="5" />
  <path d="M204 332 V868 M271 332 V868 M338 332 V868" class="stroke" stroke="var(--edge)" stroke-width="5" />
  ${seat(450, 284, 198)}${seat(450, 501, 198)}${seat(450, 718, 198)}
  ${seat(762, 292, 246)}${seat(762, 662, 246)}
  <!-- Between the front seats, then the dashboard and the wheel. -->
  <rect x="794" y="568" width="258" height="64" rx="24" fill="var(--floor)" />
  <circle cx="852" cy="600" r="19" fill="var(--rubber)" />
  <circle cx="906" cy="600" r="19" fill="var(--rubber)" />
  <path d="M978 600 H1010" class="stroke" stroke="var(--metal)" stroke-width="16" />
  <path d="M1104 304 V896 Q1104 928 1080 928 Q1048 928 1048 880 V320 Q1048 272 1080 272 Q1104 272 1104 304 Z" fill="var(--floor)" />
  <ellipse cx="1024" cy="415" rx="22" ry="72" class="stroke" stroke="var(--metal)" stroke-width="13" />
  <path d="M1026 415 H1062" class="stroke" stroke="var(--metal)" stroke-width="13" />
`;

const roofBox = svg`
  <rect width="1600" height="1200" fill="var(--ground)" />
  <!-- Roof of the car, its windows and the two bars. -->
  <path d="M0 118 H1236 Q1428 118 1428 330 V870 Q1428 1082 1236 1082 H0 Z" fill="var(--shadow)" />
  <path d="M0 132 H1226 Q1410 132 1410 336 V864 Q1410 1068 1226 1068 H0 Z" fill="var(--metal)" />
  <path d="M0 166 H1232 Q1290 166 1318 212 H0 Z M0 1034 H1232 Q1290 1034 1318 988 H0 Z" fill="var(--glass)" />
  <path d="M430 166 h24 v46 h-24 Z M870 166 h24 v46 h-24 Z M430 988 h24 v46 h-24 Z M870 988 h24 v46 h-24 Z" fill="var(--metal)" />
  <rect x="398" y="236" width="62" height="728" rx="28" fill="var(--rubber)" />
  <rect x="998" y="236" width="62" height="728" rx="28" fill="var(--rubber)" />
  <!-- Box, pointed at the front. -->
  <path
    d="M222 326 H1084 C1340 326 1512 440 1512 600 S1340 874 1084 874 H222 Q88 874 88 740 V460 Q88 326 222 326 Z"
    fill="var(--body)"
  />
  <path d="M112 470 Q112 350 232 350 H1080 C1240 350 1380 402 1446 480" class="stroke" stroke="var(--shine)" stroke-width="10" />
  <path
    d="M230 372 H1080 C1312 372 1466 470 1466 600 S1312 828 1080 828 H230 Q134 828 134 732 V468 Q134 372 230 372 Z"
    fill="var(--rubber)"
  />
  <path
    d="M236 388 H1078 C1300 388 1448 480 1448 600 S1300 812 1078 812 H236 Q150 812 150 726 V474 Q150 388 236 388 Z"
    fill="var(--inside)"
  />
  <path
    d="M256 432 H1066 C1250 432 1386 510 1386 600 S1250 768 1066 768 H256 Q198 768 198 710 V490 Q198 432 256 432 Z"
    fill="var(--floor)"
  />
  <path d="M264 516 H1200 M264 600 H1300 M264 684 H1200" class="stroke" stroke="var(--edge)" stroke-width="6" />
  <!-- Straps and lock. -->
  <path d="M520 432 V768 M940 432 V768" class="stroke" stroke="var(--seat)" stroke-width="26" />
  <rect x="502" y="580" width="36" height="42" rx="8" fill="var(--metal)" />
  <rect x="922" y="580" width="36" height="42" rx="8" fill="var(--metal)" />
  <rect x="690" y="840" width="110" height="20" rx="10" fill="var(--shade)" />
`;

export const drawings: Record<Place, SVGTemplateResult> = {
  trunk,
  car,
  roofBox,
};
