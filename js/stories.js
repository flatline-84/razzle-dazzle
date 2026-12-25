// One story for each extra colour set, found by finishing it. Keys match the versions in
// variants.js. `gem` is for stories about a different stone from the picture's own.
// These should be true; anything uncertain is told as a story.
export const stories = {
  'lotus~blue': { title: 'The Moonstone', text: 'Wilkie Collins’s 1868 novel The Moonstone is often called one of the first detective novels in English. The gem at the heart of it isn’t a moonstone at all, but a yellow diamond.' },
  'lotus~sunrise': { title: 'Florida’s moon landing', text: 'Florida made moonstone its state gem in 1970, in honour of the Moon landings launched from its coast. It isn’t found naturally in Florida, and it wasn’t found on the Moon either.' },
  'lotus~lilac': { title: 'The blue moonstones', text: 'Sri Lanka is famous for moonstones with a clear blue glow. The village of Meetiyagoda is known for them, dug from narrow shafts by hand.' },

  'sunflower~ruby': { title: 'Named after wine', text: 'The deepest red-orange citrines are called Madeira citrines, after the fortified wine they look like in the glass.' },
  'sunflower~dusk': { title: 'Half citrine, half amethyst', text: 'Ametrine is gold and purple in one crystal. Nearly all of it comes from the Anahí mine in Bolivia. Legend says a conquistador was given the mine when he married a princess called Anahí.', gem: ['#a765c9', 'emerald'] },
  'sunflower~lemon': { title: 'A squeeze of lemon', text: 'Citrine gets its name from citron, the French word for lemon. For centuries people mixed it up with topaz, and many old “topaz” jewels turn out to be citrine.' },

  'blossom~plum': { title: 'La Madona Rosa', text: 'Rose quartz hardly ever grows as neat crystals. One Brazilian cluster forms a pink halo around a smoky quartz, like a figure in a shrine. It sold in 2013 for $662,500, a record for a mineral at auction at the time.' },
  'blossom~snow': { title: 'South Dakota’s pink stone', text: 'Rose quartz is the state mineral of South Dakota, where it is found in the Black Hills.' },
  'blossom~peach': { title: 'Colour of the year', text: 'Pantone chose a pink called Rose Quartz as a colour of the year for 2016. It shared the title with a soft blue called Serenity, the first time two were picked together.' },

  'oak~spring': { title: 'The amber cup', text: 'In 1856 workmen in Hove, England, opened a Bronze Age burial mound and found a cup carved from a single piece of amber. It is around 3,500 years old, and the amber probably came from the Baltic.' },
  'oak~winter': { title: 'The lost Amber Room', text: 'Prussia gave Peter the Great a room panelled in amber in 1716. Looted during the Second World War, it has never been found. A replica, which took over 20 years to make, opened near St Petersburg in 2003.' },
  'oak~jacaranda': { title: 'A dinosaur’s tail', text: 'In 2016 scientists described a piece of amber from Myanmar holding part of a small dinosaur’s tail, feathers and all. It is about 99 million years old and turned up in a market, where it was thought to be a plant.' },

  'lake~dawn': { title: 'Eleanor Roosevelt’s aquamarine', text: 'In 1936 Brazil’s president, Getúlio Vargas, gave Franklin Roosevelt a 1,298-carat aquamarine for his wife Eleanor. She gave it to his presidential library, which still has it.' },
  'lake~night': { title: 'A coronation present', text: 'Brazil gave Queen Elizabeth II an aquamarine necklace and earrings to mark her coronation in 1953. She liked them so much that she had a tiara made to match.' },
  'lake~desert': { title: 'Seeing through beryl', text: 'Aquamarine is a kind of beryl, and clear beryl was once ground into lenses. That is why the German word for spectacles is Brille.' },

  'aurora~rose': { title: 'Found by the barricades', text: 'Finland’s brightest labradorite, called spectrolite, was found at Ylämaa in 1940 by people building wartime defences. A geologist had been hunting for its source for years. It was his son who found it.' },
  'aurora~fire': { title: 'A shimmer on the high street', text: 'Larvikite, a dark Norwegian stone with silvery-blue flashes, gets its shimmer from feldspar much as labradorite does. Look for it on the fronts of old British pubs, shops and banks.' },
  'aurora~ice': { title: 'Home ground', text: 'Labradorite is the official mineral of Newfoundland and Labrador, the Canadian province that gave it its name.' },

  'butterfly~monarch': { title: 'The Burning of Troy', text: 'Napoleon is said to have given Josephine a large opal called the Burning of Troy, for the red fire inside it. Nobody seems to know where it is now.' },
  'butterfly~emerald': { title: 'Olympic Australis', text: 'One of the largest gem opals ever found came out of the ground near Coober Pedy, Australia, in 1956. It weighs about 17,000 carats and was named after that year’s Melbourne Olympics.' },
  'butterfly~rose': { title: 'Eric the opal pliosaur', text: 'An opal miner at Coober Pedy found a small sea reptile whose bones had turned to opal. It was named Eric, after a Monty Python song, and still had its last fish supper inside. A public appeal bought it for the Australian Museum.' },

  'fox~arctic': { title: 'A queen’s headdress', text: 'Queen Puabi was buried at Ur, in modern Iraq, around 4,500 years ago. Her headdress had gold leaves hanging from strings of carnelian and lapis lazuli.' },
  'fox~silver': { title: 'Down the Roman drain', text: 'In 1979 archaeologists found 88 engraved gems in a drain under the Roman baths at Caerleon, Wales. They had once been set in finger rings. Hot water may have loosened the glue.' },
  'fox~dream': { title: 'Beads that travelled', text: 'Craftspeople of the Indus Valley drew white patterns on carnelian beads and traded them far to the west. Some were found in the royal tombs of Ur, more than 2,000 km away.' },

  'koi~midnight': { title: 'The jade prince', text: 'Prince Liu Sheng of the Han dynasty was buried in a suit of 2,498 pieces of jade sewn together with gold wire. Jade was believed to protect the body for ever. His tomb was found in 1968.' },
  'koi~gold': { title: 'Olympic jade', text: 'The medals of the 2008 Beijing Olympics had rings of jade set into the back: white for gold, a paler green for silver and a darker green for bronze.' },
  'koi~sakura': { title: 'The mask of Pakal', text: 'Pakal, the great Maya king of Palenque, was buried in a mask made of jade mosaic. Thieves took it from Mexico City’s anthropology museum at Christmas 1985. It was recovered in 1989.' },

  'owl~snowy': { title: 'Above the great diamond', text: 'The Sovereign’s Sceptre, used at British coronations, holds the largest colourless cut diamond in the world. Sitting just above it is a large faceted amethyst.' },
  'owl~forest': { title: 'The cursed “sapphire”', text: 'The Delhi Purple Sapphire is really an amethyst. Its owner, Edward Heron-Allen, said it was cursed and kept it inside seven boxes. The Natural History Museum in London has it now, and suspects he made up the curse to go with a story he wrote.' },
  'owl~berry': { title: 'The Duchess’s bib', text: 'In 1947 Cartier made the Duchess of Windsor a bold necklace of amethysts and turquoises set in gold, with a heart-shaped amethyst at the centre. The pairing was thought quite daring.' },

  'ring~sapphire': { title: 'The most famous sapphire ring', text: 'Lady Diana Spencer’s 1981 engagement ring was a 12-carat oval sapphire ringed with diamonds. It came from Garrard’s ordinary range, so anyone with the money could have bought one. Catherine, Princess of Wales, wears it today.', gem: ['#2a4fc0', 'oval'] },
  'ring~ruby': { title: 'The ruby that isn’t', text: 'The Black Prince’s Ruby, the big red stone in the front of Britain’s Imperial State Crown, is a spinel. People couldn’t reliably tell the two apart until modern chemistry came along.', gem: ['#c0183c', 'cushion'] },
  'ring~rosegold': { title: 'The Pink Star', text: 'A 59.60-carat oval pink diamond called the Pink Star sold in Hong Kong in 2017 for $71.2 million, a record at the time for any gem at auction.', gem: ['#f29cb4', 'oval'] },

  'necklace~sapphire': { title: 'A sapphire like an egg', text: 'The Logan Sapphire, from Sri Lanka, weighs about 423 carats and is roughly the size of a hen’s egg. It is set in a brooch at the Smithsonian, surrounded by diamonds.', gem: ['#2346b8', 'cushion'] },
  'necklace~ruby': { title: 'The Sunrise Ruby', text: 'A 25.59-carat Burmese ruby sold in Geneva in 2015 for about $30 million, a record for a ruby then. It is named after a poem by Rumi.', gem: ['#b8152f', 'cushion'] },
  'necklace~amethyst': { title: 'The pearl and the puppy', text: 'La Peregrina, a pear-shaped pearl found off Panama in the 1500s, belonged to Spanish queens. Richard Burton bought it for Elizabeth Taylor, who once lost it in a hotel suite and found it in her puppy’s mouth.', gem: ['#efe3d8', 'pearl'] },

  'rose-window~ocean': { title: 'The first blue garnets', text: 'Garnets were said to come in every colour but blue. Then, in the late 1990s, stones from Bekily in Madagascar were found to be blue-green in daylight and purple by lamplight.', gem: ['#2b7f96', 'cushion'] },
  'rose-window~meadow': { title: 'The green one with a tail', text: 'Demantoid is a green garnet found in Russia’s Ural Mountains in the 1800s and loved by Fabergé. The best-known ones have fine golden threads inside, called horsetails. It is a rare case of a flaw adding value.', gem: ['#3f9f3f', 'round'] },
  'rose-window~twilight': { title: 'A comb full of garnets', text: 'The Smithsonian has an antique hair comb crowded with deep red pyrope garnets from Bohemia, now part of the Czech Republic. Bohemian garnets were a Victorian craze.', gem: ['#8e1626', 'round'] },
};

// About the works behind the painting mosaics, by picture id.
export const paintingNotes = {
  wave: 'Katsushika Hokusai made this woodblock print around 1831, when he was about 70. It comes from his series Thirty-Six Views of Mount Fuji: the small snowy peak in the distance is the mountain. The deep blue is Prussian blue, then a fashionable new import.',
  almond: 'Vincent van Gogh painted this in February 1890 for his newborn nephew, who was named Vincent after him. Almond trees flower very early, so the branches stood for new life. The baby grew up to found the Van Gogh Museum in Amsterdam.',
  irises: 'Vincent van Gogh painted these in May 1889, soon after arriving at the asylum in Saint-Rémy, from plants growing in its garden. It is now in the Getty Museum in Los Angeles. This mosaic shows part of it.',
  hare: 'Albrecht Dürer painted this hare in watercolour in 1502, almost hair by hair. Look closely at the original and there is a window reflected in its eye. It lives in the Albertina in Vienna, and is rarely shown because light would fade it.',
  wing: 'Albrecht Dürer painted this wing of a European roller in watercolour in the early 1500s, feather by feather, on vellum. Rollers are crow-sized birds with bright blue wings. It is in the Albertina in Vienna.',
};
