// Stones found by finishing pictures, and the cuts gems are shaped into.
// `lore` is for fun. `about` and `history` should be true; anything doubtful is told as a story.
// `flash` colours play inside stones that show moving light.
export const stones = {
  moonstone: {
    name: 'Moonstone', colour: '#dbe3f4', cut: 'cabochon', flash: ['#7fb4ff', '#a9cbff'],
    lore: 'The stone of soft beginnings. Keep it close when something new is on its way and you would like it to arrive gently. Said to glow a little brighter for people who stay up too late.',
    about: 'A feldspar. Its floating blue glow is called adularescence, and comes from light scattering between very thin layers inside the stone.',
    history: 'The Romans linked it with the moon. Around 1900 it became a favourite of Art Nouveau jewellers, including René Lalique, who liked its mist more than a diamond’s glitter.',
  },
  citrine: {
    name: 'Citrine', colour: '#f3ac1f', cut: 'cushion',
    lore: 'Bottled afternoon. It is said to brighten a room and the person sulking in it. Wear it on days that need a bit of nerve.',
    about: 'Yellow quartz, coloured by traces of iron. Natural citrine is uncommon: much of what is sold began as amethyst and turned golden when heated.',
    history: 'Large yellow quartzes were popular in Victorian Scotland, set into kilt pins, brooches and dagger handles.',
  },
  roseQuartz: {
    name: 'Rose quartz', colour: '#f2a7ba', cut: 'heart',
    lore: 'The stone of being kind, starting with yourself. Leave it on a windowsill and it is supposed to take the edge off an argument by morning.',
    about: 'Quartz made pink and slightly cloudy by microscopic mineral fibres. In some stones the fibres line up and show a six-pointed star.',
    history: 'Because big pieces are usually hazy, it has long been carved as well as cut. Chinese carvers of the Qing dynasty made it into snuff bottles and small figures.',
  },
  amber: {
    name: 'Amber', colour: '#e0861c', cut: 'cabochon', flash: ['#ffd36b'],
    lore: 'A pocketful of very old sunshine. It holds on to memories, so tell it the good ones.',
    about: 'Not a mineral at all, but tree resin that hardened over millions of years, sometimes with an insect or a leaf still inside. It is light enough to float in very salty water.',
    history: 'The Greeks called it elektron. Rubbed with cloth it picks up feathers and dust, and that trick gave us the word electricity. Ancient traders carried it from the Baltic to the Mediterranean.',
  },
  aquamarine: {
    name: 'Aquamarine', colour: '#7ccbdc', cut: 'oval',
    lore: 'For clear water and clear heads. It helps you say the thing you have been rehearsing in the shower.',
    about: 'A blue beryl, which makes it a sister of emerald. The colour comes from iron.',
    history: 'The name is Latin for sea water, and sailors were said to carry it for a safe crossing. The largest cut one, the Dom Pedro, is a 35 cm obelisk in the Smithsonian.',
  },
  labradorite: {
    name: 'Labradorite', colour: '#4f6478', cut: 'cabochon', flash: ['#2fa8d8', '#3fd0a0', '#e0b040'],
    lore: 'Looks like nothing much until you turn it, then it shows off completely. A stone for people who are more interesting than they let on.',
    about: 'A feldspar full of fine layers that split light into blue, green and gold. The effect is named after it: labradorescence.',
    history: 'Missionaries recorded it on the coast of Labrador, Canada, around 1770. A story often told there says the northern lights were once trapped in the rocks, and this is what is left of them.',
  },
  opal: {
    name: 'Opal', colour: '#e6e8ea', cut: 'cabochon', flash: ['#ff7a8a', '#49d6a4', '#5a9bff', '#ffd05a', '#b06cff'],
    lore: 'Every mood at once, and pretty about it. Opal is meant to turn up feelings, so perhaps not on a Monday.',
    about: 'Tiny spheres of silica stacked in neat rows, with water in between. The rows split light into moving patches of colour. Most precious opal comes from Australia.',
    history: 'Its reputation for bad luck is often blamed on an 1829 novel by Walter Scott. Queen Victoria ignored the gossip and gave opals as wedding presents.',
  },
  carnelian: {
    name: 'Carnelian', colour: '#cc4a1f', cut: 'cabochon', flash: ['#ff9a4a'],
    lore: 'Small, warm and up to something. Good for courage, and for getting out of bed.',
    about: 'A translucent orange-red chalcedony, which is quartz with crystals too fine to see. Iron oxide gives the colour.',
    history: 'The Romans loved it for signet rings, since hot wax does not stick to it. In ancient Egypt it was carved into amulets and laid with the dead for protection.',
  },
  jade: {
    name: 'Jade', colour: '#4fa56f', cut: 'cabochon', flash: ['#a7e0b0'],
    lore: 'Calm, cool and in no hurry. It is said to grow lovelier the longer one person wears it.',
    about: 'Two different minerals share the name: nephrite and jadeite. Nobody proved they were different until 1863. Both are extremely tough because their crystals interlock.',
    history: 'It has been carved in China for thousands of years. The Maya and Aztecs prized their own jade above gold.',
  },
  amethyst: {
    name: 'Amethyst', colour: '#8a49c0', cut: 'pear',
    lore: 'The stone of clear thinking after dark. Put it under your pillow for sensible dreams, or beside the wine for sensible decisions.',
    about: 'Purple quartz. The colour comes from iron that has been exposed to natural radiation underground, and it can fade in strong sunlight.',
    history: 'The Greek name means “not drunk”, as it was believed to keep you sober. It was once ranked with ruby and emerald, until huge finds in Brazil in the 1800s made it affordable.',
  },
  diamond: {
    name: 'Diamond', colour: '#cfe4f2', cut: 'round',
    lore: 'Pressure, patience and a very good polish. It reminds you that you have already been through worse.',
    about: 'Pure carbon, formed about 150 km or more underground. Most diamonds are over a billion years old, older than most life on Earth.',
    history: 'Archduke Maximilian of Austria gave Mary of Burgundy a diamond ring in 1477, often called the first diamond engagement ring.',
  },
  emerald: {
    name: 'Emerald', colour: '#12905c', cut: 'emerald',
    lore: 'For fresh starts and green thumbs. It was once believed to reveal whether a promise was true, so hold it up during the washing-up rota.',
    about: 'A green beryl, coloured by chromium or vanadium. Nearly every one has tiny flaws inside, fondly known as the jardin, French for garden.',
    history: 'Egypt mined emeralds near the Red Sea, and Cleopatra was famously fond of them. The Inca and their neighbours treasured the finer stones of Colombia.',
  },
  garnet: {
    name: 'Garnet', colour: '#a0152f', cut: 'cushion',
    lore: 'A little ember for the pocket. Travellers were said to carry one so they would always find the way home.',
    about: 'Really a whole family of minerals. Red is best known, but garnets come in orange, green and, rarely, ones that change colour.',
    history: 'The name comes from the Latin for pomegranate, whose seeds it resembles. Thousands of thin garnets were set in the Anglo-Saxon treasures found at Sutton Hoo.',
  },
  sapphire: {
    name: 'Sapphire', colour: '#2450b8', cut: 'oval',
    lore: 'Deep water, held still. It is said to steady a restless mind and to be very good at keeping secrets. Ask it nothing you don’t want a straight answer to.',
    about: 'The mineral corundum, coloured blue by iron and titanium. Red corundum is called ruby. Every other colour is a sapphire, including pink, yellow and green.',
    history: 'In the early 1880s a landslide high in Kashmir uncovered velvety blue sapphires. The best were dug out within a few years, and they are still the ones other sapphires are measured against.',
  },
  turquoise: {
    name: 'Turquoise', colour: '#3fb8b4', cut: 'cabochon',
    lore: 'A piece of sky to carry about. Travellers and riders wore it for luck, and it is said to be happiest as a present from a friend.',
    about: 'A mineral of copper and aluminium. The copper makes it blue, and iron turns it greener. Brown or black veins are bits of the rock it grew in.',
    history: 'Ancient Egyptians mined it in Sinai and set it in the jewels of Tutankhamun. Its name comes from the French for Turkish, because it reached Europe through Turkey.',
  },
  tanzanite: {
    name: 'Tanzanite', colour: '#5a4fcf', cut: 'trillion',
    lore: 'The hour after sunset, when nobody has turned the lamps on yet. Said to be good for changing your mind gracefully.',
    about: 'A violet-blue form of the mineral zoisite. It shows different colours from different sides, and most stones are heated to bring out the blue.',
    history: 'It was only discovered in 1967, in the hills near Kilimanjaro in Tanzania. That small area is still the only place it is mined. Tiffany & Co. gave it its name.',
  },
  tigersEye: {
    name: 'Tiger’s eye', colour: '#a8661f', cut: 'cabochon', flash: ['#ffd884', '#f2b14a'],
    lore: 'It watches your back so you don’t have to. Said to lend a quiet sort of courage, the kind that sits very still and then moves all at once.',
    about: 'Quartz full of fine parallel fibres, coloured gold and brown by iron. Light gathers into one bright band that slides across the stone as it moves.',
    history: 'Much of the world’s tiger’s eye comes from South Africa. The sliding band is called chatoyancy, from the French for a cat’s eye.',
  },
  alexandrite: {
    name: 'Alexandrite', colour: '#2f8f78', cut: 'cushion', flash: ['#c2456f', '#8f3f8a', '#4fc0a0'],
    lore: 'Two stones in one, for people who are different at parties. Said to bring luck to anyone who can’t choose.',
    about: 'A rare kind of chrysoberyl, with a trace of chromium. It looks green in daylight and red by candlelight.',
    history: 'It was found in Russia’s Ural Mountains in the 1830s and named after the future Tsar Alexander II. Red and green happened to be the colours of the Russian army.',
  },
};

export const cutNotes = {
  round: { name: 'Round brilliant', note: 'The one you picture when you hear “diamond”. It has 57 or 58 facets, angled to throw light back at you. Marcel Tolkowsky worked out its ideal proportions in 1919.' },
  oval: { name: 'Oval', note: 'A stretched brilliant that looks larger than a round stone of the same weight. The modern version was developed by Lazare Kaplan in the 1950s.' },
  cushion: { name: 'Cushion', note: 'A soft-cornered square descended from the “old mine cut” of the 1700s and 1800s, when stones were cut by hand and admired by candlelight.' },
  radiant: { name: 'Radiant', note: 'Clipped corners like an emerald cut, but with the sparkle of a brilliant. Henry Grossbard introduced it in 1977.' },
  princess: { name: 'Princess', note: 'A sharp-cornered square with chevron facets. It sounds ancient but dates from around 1980.' },
  emerald: { name: 'Emerald cut', note: 'Long steps and clipped corners. The corners protect emeralds, which chip easily, and the steps show off colour more than sparkle.' },
  baguette: { name: 'Baguette', note: 'A slim step-cut rectangle, usually set in rows beside a larger stone. It was a favourite of Art Deco jewellers in the 1920s.' },
  asscher: { name: 'Asscher', note: 'A square step cut that looks like a hall of mirrors. Joseph Asscher designed it in 1902. In 1908 his firm split the Cullinan, the largest rough diamond ever found.' },
  hexagon: { name: 'Hexagon', note: 'Six sides, like the natural crystals of emerald and aquamarine.' },
  pear: { name: 'Pear', note: 'Round at one end and pointed at the other, also called a teardrop. It is often credited to Lodewyk van Bercken of Bruges, in the 1400s.' },
  marquise: { name: 'Marquise', note: 'A slim boat shape with two points. The story goes that Louis XV of France ordered it to match the smile of Madame de Pompadour.' },
  trillion: { name: 'Trillion', note: 'A rounded triangle with plenty of flash, often used in pairs on either side of a bigger stone.' },
  heart: { name: 'Heart', note: 'A pear with a cleft in the top, and one of the hardest shapes to cut evenly. Mary, Queen of Scots is said to have sent Elizabeth I a heart-shaped diamond in 1562.' },
  cabochon: { name: 'Cabochon', note: 'A smooth polished dome with no facets, and the oldest way to shape a gem. It suits stones that glow or shimmer inside. The name comes from an old French word for head.' },
  pearl: { name: 'Pearl', note: 'Not cut at all. A mollusc builds it from thin layers of nacre, so it comes out of the shell already finished.' },
};
