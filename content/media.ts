import type { ImageProps } from "next/image";
export type MediaAsset = {
  src: ImageProps["src"];
  alt: string;
  objectPosition?: string;
  credit?: string;
};
export const photos = {
  bedroom: { src: "/media/house/bedroom-stove.webp", alt: "A wood-beamed double room with a bukhari stove, two armchairs and sunlit mountain-facing windows", width: 2000, height: 1500 },
  bedDetail: { src: "/media/house/bed-detail.webp", alt: "A freshly made double bed with white quilts and patterned cushions against wood panelling", width: 2000, height: 1500 },
  bedLayersPhoto: { src: "/media/house/double-room.webp", alt: "A double bed made up with layered quilts in a wood-panelled room beside a mountain window", width: 2000, height: 1500 },
  exteriorSnow: { src: "/media/kibber-house-snow-aerial.webp", alt: "Aerial view of Kibber House after fresh snow, with terraced fields and snow-capped peaks behind", objectPosition: "58% 62%", width: 2400, height: 1350 },
  commonSpace: { src: "/media/house/common-room.webp", alt: "The long common room, with floor seating and carved low tables along both walls and a bukhari stove in the middle", width: 2000, height: 1500 },
  greenhouse: { src: "/media/house/sitting-room.webp", alt: "Sunlit sitting room with Tibetan floor seating, a carved table and a bukhari stove beside the windows", width: 2000, height: 1125 },
  window: { src: "/media/house/window.webp", alt: "Mountain views through a wooden window in one of the rooms", width: 2000, height: 1500 },
  waitingArea: { src: "/media/house/sitting-room-wide.webp", alt: "Floor seating, a patterned rug and a carved table in the sunny sitting room", width: 2000, height: 1500 },
  corridor: { src: "/media/house/corridor-desk.webp", alt: "A writing desk and chair beneath a window at the end of a wood-panelled corridor", width: 1500, height: 2000 },
  staircase: { src: "/media/house/staircase.webp", alt: "Light pouring through the tall window above the wooden staircase", width: 1126, height: 2000 },
  winter: { src: "/media/winter-view.webp", alt: "Kibber House surrounded by fresh snow", width: 1731, height: 909 },
  welcome: { src: "/media/welcome-table.webp", alt: "Dried fruit and a carved wooden bowl on the welcome table", width: 1238, height: 2200 },
  dryFruit: { src: "/media/dry-fruit.webp", alt: "Sunlight on almonds, cashews, pistachios and raisins", width: 1237, height: 2200 },
  mountains: { src: "/media/mountain-light.webp", alt: "Evening light on mountains above the village", width: 1238, height: 2200 },
  villageLife: { src: "/media/village-life.webp", alt: "People walking beneath golden mountain slopes", width: 1238, height: 2200 },
  fields: { src: "/media/village-fields.webp", alt: "Village houses and green fields beneath steep mountains", width: 1238, height: 2200 },
  yak: { src: "/media/yak.webp", alt: "A yak grazing beside a village path", width: 1237, height: 2200 },
  night: { src: "/media/night-view.webp", alt: "Stars above the dark mountain skyline", width: 941, height: 1672 },
  milkyWayRidge: { src: "/media/night/milky-way-ridge.webp", alt: "The Milky Way rising over the mountain ridge, with the lights of a village glowing below", width: 941, height: 1672 },
  milkyWayWindow: { src: "/media/night/milky-way-window.webp", alt: "The Milky Way seen from a Kibber House window, above dark peaks and the lit village across the valley", width: 1086, height: 1448 },
  orionWindow: { src: "/media/night/orion-window.webp", alt: "Orion over the moonlit hills, framed by a Kibber House window", width: 1086, height: 1448 },
  teaStation: { src: "/media/house/tea-station.webp", alt: "The in-room tea station: kettle, flask, cups and coffee on a pine cabinet", width: 2000, height: 1500 },
  keyMonastery: { src: "/media/key-monastery.webp", alt: "Key Monastery stacked on its hilltop beneath a deep blue Spiti sky", objectPosition: "50% 42%", width: 1440, height: 2560 },
  superDeluxe: { src: "/media/house/suite-corner-windows.webp", alt: "The Super Deluxe suite: a wood-beamed bedroom with corner windows onto the mountains and a patterned rug", width: 2000, height: 1500 },
  route: { src: "/media/route-to-kibber.webp", alt: "Illustrated routes from Delhi to Kibber via Manali and Shimla", width: 941, height: 1672 },
  // More real photographs from around the house.
  bedroomSun: { src: "/media/house/bedroom-sun.webp", alt: "Morning sun across a double room with a stove and two windows", width: 2000, height: 1500 },
  bedroomMorning: { src: "/media/house/bedroom-morning.webp", alt: "A wood-beamed double room with armchairs by the window", width: 2000, height: 1500 },
  doubleRoomWindow: { src: "/media/house/double-room-window.webp", alt: "A double room with a wide window onto the valley", width: 2000, height: 1500 },
  twinRoom: { src: "/media/house/twin-room.webp", alt: "A twin room with two single beds beneath a mountain-facing window", width: 2000, height: 1500 },
  roomSeating: { src: "/media/house/room-seating.webp", alt: "Two chairs by the window in a room with a tea station and stove", width: 2000, height: 1500 },
  bigWindow: { src: "/media/house/big-window.webp", alt: "Sun streaming through a large window over the slopes around Kibber", width: 2000, height: 1500 },
  windowChair: { src: "/media/house/window-chair.webp", alt: "A wooden armchair beside a window looking across the valley", width: 2000, height: 1500 },
  windowSeat: { src: "/media/house/window-seat.webp", alt: "A deep window seat looking out on the hillside", width: 2000, height: 1500 },
  commonRoomLibrary: { src: "/media/house/common-room-library.webp", alt: "The common room looking towards the shelves of books and games", width: 2000, height: 1500 },
  boardGames: { src: "/media/house/board-games.webp", alt: "Board games stacked on a shelf for long evenings", width: 1500, height: 2000 },
  bookshelf: { src: "/media/house/bookshelf.webp", alt: "A shelf of books on Spiti, travel and snow leopards", width: 1500, height: 2000 },
  hallway: { src: "/media/house/corridor.webp", alt: "A long wood-panelled corridor beneath a timber ceiling", width: 1500, height: 2000 },
  landing: { src: "/media/house/landing.webp", alt: "Chairs on the landing beneath a string of prayer flags", width: 1500, height: 2000 },
  stairsUp: { src: "/media/house/stairs-up.webp", alt: "Tiled stairs with a wooden rail climbing to the upper floor", width: 1500, height: 2000 },
  kitchen: { src: "/media/house/kitchen.webp", alt: "The house kitchen, where the meals are cooked", width: 2000, height: 1500 },
  bathroom: { src: "/media/house/bathroom.webp", alt: "An attached bathroom with a geyser and window", width: 2000, height: 1500 },
  bathroomTiled: { src: "/media/house/bathroom-tiled.webp", alt: "A tiled attached bathroom with a geyser, washbasin and mirror", width: 2000, height: 1500 },
} satisfies Record<string, MediaAsset & { width: number; height: number }>;

export const media = {
  home: {
    landscape: { ...photos.mountains, objectPosition: "center 65%" },
    exterior: photos.exteriorSnow,
    window: photos.window,
    bedLayers: null,
    roomWide: photos.bedroom,
    mountainView: photos.fields,
  },
};
// Only the opening image is eligible for preload; all later images remain lazy.
export const mediaLoading = {
  opening: { priority: true, sizes: "100vw" },
  subsequent: { priority: false, sizes: "100vw" },
} as const;


// Our own wildlife photographs from the high slopes of Spiti, resized to WebP.
const w = (name: string, alt: string, height = 1350) => ({ src: `/media/wildlife/${name}.webp`, alt, width: 1800, height, credit: "Tanzin Tsewang" });
export const wildlife = {
  leopardCub: w("leopard-cub", "A snow leopard cub watches from a snowy ridge while its mother rests in the foreground"),
  leopardRockWall: w("leopard-rock-wall", "A snow leopard picking its way down a sandstone rock face", 1200),
  leopardSnowDescent: w("leopard-snow-descent", "A snow leopard walking down a fresh snow slope between rocky outcrops", 1200),
  leopardSnowClose: w("leopard-snow-close", "A snow leopard crouched in the snow, its thick tail curled behind it"),
  leopardFamilyCliff: w("leopard-family-cliff", "Three snow leopards together on a narrow cliff ledge"),
  leopardYawnCub: w("leopard-yawn-cub", "A snow leopard yawning on a rock ledge as its cub clambers over it", 1200),
  leopardScree: w("leopard-scree", "A snow leopard lying on a bare patch of scree between snowfields"),
  leopardsLedge: w("leopards-ledge", "Two snow leopards on a sunlit ledge beneath layered cliffs"),
  leopardsCave: w("leopards-cave", "Two snow leopards resting in the shade of a long rock overhang"),
  leopardCliffCurled: w("leopard-cliff-curled", "A snow leopard curled against a cliff, almost invisible against the rock"),
  leopardLedgeWalk: w("leopard-ledge-walk", "A snow leopard walking along a rocky ledge below a snowfield"),
  leopardSnowShadow: w("leopard-snow-shadow", "A snow leopard crossing a snowy slope, its long shadow stretched beside it"),
  leopardSlope: w("leopard-slope", "A snow leopard pausing on a gravel slope to look up"),
  ibexSnowfall: w("ibex-snowfall", "A Himalayan ibex facing the camera in falling snow"),
  ibexMist: w("ibex-mist", "A Himalayan ibex with sweeping horns on a misty mountainside"),
  ibexHerd: w("ibex-herd", "A herd of Himalayan ibex resting on a scree slope"),
  ibexGrazingSnow: w("ibex-grazing-snow", "Three ibex browsing shrubs on a snowy slope"),
  ibexRestingSnow: w("ibex-resting-snow", "A male ibex with heavy ridged horns resting on snow and scree"),
  ibexPortrait: w("ibex-portrait", "Close portrait of a dark-coated ibex with a long beard"),
  bharalRidge: w("bharal-ridge", "A bharal, or blue sheep, standing on a rocky ridge against a deep blue sky"),
  bharalPair: w("bharal-pair", "Two young bharal looking down from a hillside", 1200),
  bharalBacklit: w("bharal-backlit", "A bharal with curved horns peering over a rock, backlit by the sky"),
  foxDen: w("fox-den", "A red fox peering out of a snow-covered rock den"),
  foxSnowSitting: w("fox-snow-sitting", "A red fox sitting in deep snow, looking straight at the camera"),
  foxSnowStanding: w("fox-snow-standing", "A red fox standing on a snowdrift between boulders"),
  foxByRock: w("fox-by-rock", "A red fox sitting in the snow beside a large boulder"),
  lammergeierGrass: w("lammergeier-grass", "A lammergeier, or bearded vulture, standing on a grassy rocky slope"),
  lammergeierScree: w("lammergeier-scree", "A lammergeier gliding low over a pale scree slope"),
  lammergeierSnowRocks: w("lammergeier-snow-rocks", "A lammergeier flying over snow and dark rocks"),
  lammergeierOverSnow: w("lammergeier-over-snow", "A lammergeier banking over a snowfield, seen from above"),
  lammergeierPerched: w("lammergeier-perched", "A lammergeier perched on a steep rock slab"),
  lammergeierBlueSky: w("lammergeier-blue-sky", "A lammergeier soaring overhead in a clear blue sky"),
  lammergeierJuvenile: w("lammergeier-juvenile", "A young lammergeier soaring beneath white clouds"),
  goldenEagleNest: w("golden-eagle-nest", "A golden eagle on its large stick nest on a cliff ledge"),
} satisfies Record<string, MediaAsset & { width: number; height: number }>;
