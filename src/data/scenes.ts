export const SCENE_ASSETS = {
  deepSpace: '/src/assets/images/scene_deep_space_1798115566865.jpg',
  planetEarth: '/src/assets/images/scene_planet_earth_1798115566144.jpg',
  atmosphereClouds: '/src/assets/images/scene_atmosphere_clouds_1798115568361.jpg',
  christmasVillage: '/src/assets/images/scene_christmas_village_1798115568703.jpg',
  cottageExterior: '/src/assets/images/scene_cottage_exterior_1798115571027.jpg',
  cottageInterior: '/src/assets/images/scene_cottage_interior_1798115569563.jpg',
  christmasTree: '/src/assets/images/photoreal_christmas_tree_1798120546291.jpg',
  giftCrimson: '/src/assets/images/gift_box_crimson_1798120548992.jpg',
  giftCream: '/src/assets/images/gift_box_cream_1798120549776.jpg',
  giftGold: '/src/assets/images/gift_box_gold_1798120548653.jpg',
  giftEmerald: '/src/assets/images/gift_box_emerald_1798120549029.jpg',
  giftIvory: '/src/assets/images/gift_box_ivory_1798120550682.jpg',
  planetEarthExo: '/src/assets/images/planet_earth_exo_1798120735429.jpg',
  planetAmberWorld: '/src/assets/images/planet_amber_world_1798120735042.jpg',
  planetRingedGiant: '/src/assets/images/planet_ringed_giant_1798120738535.jpg',
  planetCollisionBurst: '/src/assets/images/planet_collision_burst_1798120740689.jpg',
  festiveGarlandSwag: '/src/assets/images/festive_garland_swag_1798120738915.jpg',
  villageLiving: '/src/assets/images/christmas_village_living_1798121377901.jpg',
  cozyCoffeeTea: '/src/assets/images/cozy_coffee_tea_1798121375165.jpg',
  outdoorVillageHero: '/src/assets/images/outdoor_village_hero_1798121855881.jpg',
  outdoorVillageGarden: '/src/assets/images/outdoor_village_garden_1798121855804.jpg',
} as const;

export const TIMELINE_MARKERS = {
  // --- Preserved Opening Intro ---
  spaceEnd: 0.125,
  earthEnd: 0.255,
  cloudsEnd: 0.345,
  villageEnd: 0.44,
  exteriorEnd: 0.51,

  // --- Spectacular Planetary Collision (with galaxies & ringed giant background) ---
  collisionStart: 0.495,
  collisionImpact: 0.635,

  // --- Massive Fiery Impact & Cosmic Explosion ---
  bigBangPeak: 0.642,
  bigBangEnd: 0.74,

  // --- Flight Into Newly Born Universe ---
  flightStart: 0.70,
  flightEnd: 0.84,

  // --- Christmas Sanctuary, Photorealistic Growing Tree & Title Reveal ---
  interiorFadeStart: 0.815,
  interiorFadeEnd: 0.87,
  treeGrowStart: 0.835,
  treeGrowEnd: 0.935,
  treeLightStart: 0.905,
  treeLightEnd: 0.965,
  titleRevealStart: 0.895,
  titleRevealEnd: 0.965,
} as const;

/** Total duration of the opening-to-tree cinematic film in seconds */
export const AUTO_PLAY_DURATION_SEC = 41;
