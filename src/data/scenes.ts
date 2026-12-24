export const SCENE_ASSETS = {
  deepSpace: '/src/assets/images/scene_deep_space_1798115566865.jpg',
  planetEarth: '/src/assets/images/scene_planet_earth_1798115566144.jpg',
  atmosphereClouds: '/src/assets/images/scene_atmosphere_clouds_1798115568361.jpg',
  christmasVillage: '/src/assets/images/scene_christmas_village_1798115568703.jpg',
  cottageExterior: '/src/assets/images/scene_cottage_exterior_1798115571027.jpg',
  cottageInterior: '/src/assets/images/scene_cottage_interior_1798115569563.jpg',
} as const;

export const TIMELINE_MARKERS = {
  spaceEnd: 0.16,
  earthEnd: 0.34,
  cloudsEnd: 0.48,
  villageEnd: 0.64,
  exteriorEnd: 0.725,
  // Big Bang cosmic creation burst bridging the preserved intro into the inner cottage experience
  bigBangConvergeStart: 0.695,
  bigBangBurstPeak: 0.745,
  bigBangEnd: 0.805,
  // Inner sanctuary reveals
  treeGrowStart: 0.775,
  treeGrowEnd: 0.87,
  treeLightStart: 0.85,
  treeLightEnd: 0.90,
  titleRevealStart: 0.80,
  titleRevealEnd: 0.875,
  // Reveal stationary gifts already in place beneath the peak Big Bang flash so they never pop in or bounce
  giftsRevealStart: 0.742,
  giftsRevealEnd: 0.748,
} as const;

/** Total duration of the opening auto-play movie in seconds */
export const AUTO_PLAY_DURATION_SEC = 33;
