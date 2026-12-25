// Other colours for each picture, unlocked by finishing the original.
// Colours follow the order of the picture's gem types in tools/pictures.mjs. Ids are part of
// saved progress, so don't rename them.
const set = (id, name, colours) => ({ id, name, colours: colours.split(' ').map(c => `#${c}`) });

export const variants = {
  // blush, pink, wine, moon, night, water, leaf
  lotus: [
    set('blue', 'Blue lotus', '9cc4f2 3f74d6 23357f f0c763 6a5cc0 2aa39a 4a9a6a'),
    set('sunrise', 'Sunrise', 'fbc48a ee7a3c a8321f f5b52e d9587a d98a5a 7f9f45'),
    set('lilac', 'Lilac lotus', 'eee3e6 c9b3dc 7a5f9e c5d3ea 56699c 5f93b5 5d9478'),
  ],
  // petal, back, seed, honey, stem, leaf, bee, wing
  sunflower: [
    set('ruby', 'Red sunflower', 'c9302c 84202f 3a1e20 d98f2e 4b7a3a 86b84a 2f2430 cfe6f2'),
    set('dusk', 'Violet dusk', '9a63d4 4e3aa0 2e2348 e2a83a 2f7a70 57b894 3a2a52 f3cddd'),
    set('lemon', 'Lemon ice', 'f3e08a b9cf5a 6b5a34 dba93c 3f9a80 8fd0a8 3d4a5c d5e3f3'),
  ],
  // petal, bud, stamen, bark, twig, leaf, centre
  blossom: [
    set('plum', 'Plum blossom', 'd05a9c 86256e f4cf6a 43324a 7c6288 6aa88a 561a4e'),
    set('snow', 'Snow blossom', 'dfe7f3 8fb1dc e8bf5a 57616f 8d99a8 6fa7a0 3f6296'),
    set('peach', 'Peach orchard', 'fbbf9b ec7043 f0d060 7a4c30 ad7a4e 94b84c c23c2c'),
  ],
  // gold, orange, red, wine, bark, twig, grass
  oak: [
    set('spring', 'First of spring', 'cfe07a 8cc152 4d9a4a 2b6a45 5c4334 967650 5fae6a'),
    set('winter', 'Winter frost', 'd3e4f1 9cc0e0 6a8fc7 45588f 4d4a5a 8a8798 a7c4c9'),
    set('jacaranda', 'Jacaranda', 'cdb2ee a27ade 7a4cc0 4b2b83 59443f 93766a 86a957'),
  ],
  // sun, ray, snow, rock, ridge, pine, trunk, water, foam
  lake: [
    set('dawn', 'Pink dawn', 'f58fa0 f7b46a f7dbe0 a878b0 5c3d78 3f7a74 7a4f48 d9789f f6c3b0'),
    set('night', 'Under the moon', 'd8dcf0 8f9fe0 bccdf0 4a5596 262c5c 23596a 54465c 3550a8 8fb0ea'),
    set('desert', 'Desert lake', 'f8c43a e05a2c f0d3a4 c8683c 7f3424 7f9a48 6a4630 1fa39c 92dcc8'),
  ],
  // green, teal, violet, star, pine, snow, wood, window
  aurora: [
    set('rose', 'Rose lights', 'f07aa8 c04a9c 6a3fae f0c95c 2b4f6e e6dcee 7a4a50 ffc04a'),
    set('fire', 'Fire sky', 'f7b733 ee6a2c b0263c f3dc8a 3a4a52 e3dfe6 6a3c2c ffd34e'),
    set('ice', 'Deep blue', '7fd8ea 3b8fe0 3446b0 e4ebf7 1f4470 cfe0f0 5b5a72 f7c65a'),
  ],
  // sky, blue, violet, ink, gold, body, pearl
  butterfly: [
    set('monarch', 'Monarch', 'f9bf4a ee7a22 c23c1c 2c1c20 f6e2a8 3d2826 f7f1e8'),
    set('emerald', 'Emerald wing', '8fe0a8 23a56a 146a70 183438 e8c04a 23504a f2efe4'),
    set('rose', 'Rose wing', 'f9b6c9 e2508a 8e3a9c 44193f f3b65a 6a2857 f8ece8'),
  ],
  // orange, rust, cream, ink, eye, leaf, berry
  fox: [
    set('arctic', 'Arctic fox', 'c9d9e8 7f9dbd eef0f2 2c3447 4aa3dc 5f9f9a 8a5ac0'),
    set('silver', 'Silver fox', '737a90 3d4256 d9dbe2 1f1e2a f2b83a 7a9a5a c8374a'),
    set('dream', 'Dream fox', 'c07ae0 6f3fae f7cfe0 33204a 3fc4b4 4f8fd0 f0a03a'),
  ],
  // white, red, orange, fin, ink, ripple, pad, bloom
  koi: [
    set('midnight', 'Midnight koi', '9fb4e4 2f3f8f 5a7ae0 d7dff2 1c1a30 8a7fd0 2f7f86 c9a2f0'),
    set('gold', 'Golden koi', 'f7e2a2 d98a1c f2bd33 fbd98a 4a2c1c 5fb0a0 6f9a3f f0785a'),
    set('sakura', 'Blossom koi', 'fbe4ea e0588a f3a0b8 d9b0e4 3a2038 7ab8d8 5aa88a f5c255'),
  ],
  // eye, ink, brown, tan, cream, beak, moon, branch, leaf
  owl: [
    set('snowy', 'Snowy owl', 'f2b92c 2a2e3f 8fa3bd c5d2e0 eceff3 5a6274 7fb2e0 6a625f 6aa39a'),
    set('forest', 'Forest owl', 'f4d03c 1f2c28 2f6a50 86b45c e4e8c0 d98a2c d0b35a 5a4030 a8582c'),
    set('berry', 'Berry owl', 'f7a83a 2c1a34 7a2c6e c86aa4 f7d6e2 f07a3a f0b0a0 4c3a4e 4f9aa8'),
  ],
  // diamond, side, pave, gold, band, rose, leaf
  ring: [
    set('sapphire', 'Sapphire', '2a4fc0 6f9be8 dbe4f0 b4bccb 8a94a8 5a7ae0 6fa8b8'),
    set('ruby', 'Ruby', 'c0183c ee6a84 f5dde0 e3a42e c07a22 a01848 8aa858'),
    set('rosegold', 'Rose gold', 'f3bcae e88f8f f7e6de d98a72 b5624e c84a78 a8a878'),
  ],
  // emerald, pearl, gold, diamond, drop, small
  necklace: [
    set('sapphire', 'Sapphire', '2346b8 e4e6ee b3bccc c5dcf4 5a86e4 182f86'),
    set('ruby', 'Ruby', 'b8152f f3e4d6 e0a030 f7cfd2 e8506a 7c1026'),
    set('amethyst', 'Black pearl', '7c3cba 4b4858 cda04a dccbf0 a874dc 4e2480'),
  ],
  // garnet, pyrope, dark, blush, gold, plum, bar
  'rose-window': [
    set('ocean', 'Ocean star', '1c5cae 2fa6c8 173868 8fd8dc e4c468 3f7fe0 1f4a80'),
    set('meadow', 'Meadow star', '1f8a55 8cc63e 1d5140 cfe48a f0b93c 2fa89a 2a6b46'),
    set('twilight', 'Twilight star', '5b36a8 b05ad0 2f2060 e4b0e8 f0a65a 3f6ad0 43307c'),
  ],
};
