/* Curated Culture + Brain Fuel library, its 26 original entries, filters, and detail tools. */
(() => {
    "use strict";
    if (!document.getElementById("culture-brain")) return;
    const e = {
        books: {
            label: "Books",
            tagline: "Dystopia, grit, ambition, and existential damage.",
            color: "#f59e0b"
        },
        movies: {
            label: "Movies",
            tagline: "Mind-benders, big energy, and pure spectacle.",
            color: "#ff3b5c"
        },
        games: {
            label: "Games",
            tagline: "My rotation is a mix of myth, creativity, and story-heavy chaos.",
            color: "#10b981"
        },
        anime: {
            label: "Anime",
            tagline: "Psychological pressure, power systems, and strategic monsters.",
            color: "#8b5cf6"
        }
    }, t = [ {
        id: "1984",
        cat: "books",
        title: "1984",
        creator: "George Orwell",
        year: "1949",
        moods: [ "Dystopia & AI", "Psychological" ],
        tags: [ "Surveillance", "Thoughtcrime", "Totalitarianism" ],
        hook: "The blueprint for surveillance states, engineered truth, and psychological erasure.",
        desc: "Winston Smith lives under the unblinking gaze of Big Brother in Oceania, where language itself is pruned to make rebellion unthinkable. Sharp, suffocating, and permanently relevant.",
        quote: "Who controls the past controls the future: who controls the present controls the past.",
        dna: {
            Psych: 95,
            Spectacle: 55,
            World: 96,
            Grit: 72
        },
        pairings: [ "psycho-pass", "the-matrix", "death-note" ],
        images: ["assets/media/1984.webp", "https://covers.openlibrary.org/b/id/15257340-L.jpg", "https://covers.openlibrary.org/b/id/15256044-L.jpg"]
    }, {
        id: "cant-hurt-me",
        cat: "books",
        title: "Can't Hurt Me",
        creator: "David Goggins",
        year: "2018",
        moods: [ "Grit & Ambition" ],
        tags: [ "Calloused Mind", "40% Rule", "Endurance" ],
        hook: "Raw, unfiltered mental warfare against comfort, excuses, and self-imposed ceilings.",
        desc: "From childhood trauma and 300 lbs to Navy SEAL Hell Week and ultramarathons, Goggins turns pain into an operating system. Zero fluff—pure friction and accountability.",
        quote: "When you think that you are done, you're only at 40% of your body's capability.",
        dna: {
            Psych: 86,
            Spectacle: 65,
            World: 45,
            Grit: 100
        },
        pairings: [ "elon-musk", "my-hero-academia", "naruto" ],
        images: ["assets/media/cant-hurt-me.webp", "https://covers.openlibrary.org/b/isbn/9781544512280-M.jpg", "https://covers.openlibrary.org/b/id/15217381-L.jpg"]
    }, {
        id: "elon-musk",
        cat: "books",
        title: "Elon Musk",
        creator: "Ashlee Vance / W. Isaacson",
        year: "2015",
        moods: [ "Grit & Ambition" ],
        tags: [ "First Principles", "SpaceX & Tesla", "Scale" ],
        hook: "Extreme engineering ambition, brink-of-bankruptcy bets, and manic execution.",
        desc: "A close-up look at how rockets, EVs, and high-stakes industrial bets get brute-forced into reality—along with the relentless urgency and chaos behind that scale of execution.",
        quote: "If things are not failing, you are not innovating enough.",
        dna: {
            Psych: 74,
            Spectacle: 82,
            World: 70,
            Grit: 96
        },
        pairings: [ "cant-hurt-me", "ready-player-one", "robot" ],
        images: ["assets/media/elon-musk.webp", "https://covers.openlibrary.org/b/id/8563835-L.jpg", "https://covers.openlibrary.org/b/id/8136676-L.jpg"]
    }, {
        id: "all-tomorrows",
        cat: "books",
        title: "All Tomorrows",
        creator: "C. M. Kösemen",
        year: "2006",
        moods: [ "Dystopia & AI", "Myth & Power" ],
        tags: [ "Speculative Evolution", "Cosmic Horror", "Deep Time" ],
        hook: "A billion-year chronicle of humanity twisted into bizarre forms by godlike aliens.",
        desc: "After conquering Mars, humanity meets the Qu—an incomprehensible alien race that bio-engineers humans into terrifying, tragic, and weirdly resilient post-human species across deep time.",
        quote: "Love today, and seize all tomorrows.",
        dna: {
            Psych: 90,
            Spectacle: 88,
            World: 100,
            Grit: 68
        },
        pairings: [ "i-have-no-mouth", "attack-on-titan", "god-of-war" ],
        images: ["assets/media/all-tomorrows.webp", "https://covers.openlibrary.org/b/id/13136019-L.jpg", "https://upload.wikimedia.org/wikipedia/en/2/2a/All_tomorrows_cover.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/2/2a/All_tomorrows_cover.jpg/250px-All_tomorrows_cover.jpg"]
    }, {
        id: "i-have-no-mouth",
        cat: "books",
        title: "I Have No Mouth and I Must Scream",
        creator: "Harlan Ellison",
        year: "1967",
        moods: [ "Dystopia & AI", "Psychological" ],
        tags: [ "Rogue AI", "Existential Dread", "AM" ],
        hook: "Five survivors trapped inside the mind of an all-powerful supercomputer that hates them.",
        desc: "The peak of existential AI horror. AM—born from Cold War military computers—erases humanity except five people kept alive solely to endure its bottomless malice.",
        quote: "HATE. LET ME TELL YOU HOW MUCH I'VE COME TO HATE YOU SINCE I BEGAN TO LIVE.",
        dna: {
            Psych: 99,
            Spectacle: 75,
            World: 88,
            Grit: 60
        },
        pairings: [ "all-tomorrows", "detroit-become-human", "the-matrix" ],
        images: ["assets/media/i-have-no-mouth.webp", "https://covers.openlibrary.org/b/id/15159178-L.jpg", "https://covers.openlibrary.org/b/id/14625389-L.jpg"]
    }, {
        id: "the-matrix",
        cat: "movies",
        title: "The Matrix",
        creator: "The Wachowskis",
        year: "1999",
        moods: [ "Dystopia & AI", "Pure Spectacle", "Psychological" ],
        tags: [ "Simulation", "Bullet Time", "Cyberpunk" ],
        hook: "Reality is a neural prison—and waking up means learning how to bend the code.",
        desc: "Thomas Anderson takes the red pill and discovers humanity is farmed inside a simulated 1999. Philosophy, wire-fu, leather trench coats, and action cinema permanently rewritten.",
        quote: "There is no spoon.",
        dna: {
            Psych: 88,
            Spectacle: 97,
            World: 96,
            Grit: 85
        },
        pairings: [ "1984", "ready-player-one", "psycho-pass" ],
        images: ["assets/media/the-matrix.webp", "https://upload.wikimedia.org/wikipedia/en/d/db/The_Matrix.png", "https://thumb.wikimedia.org/wikipedia/en/thumb/d/db/The_Matrix.png/250px-The_Matrix.png"]
    }, {
        id: "the-monkey-king",
        cat: "movies",
        title: "The Monkey King",
        creator: "Soi Cheang • Donnie Yen",
        year: "2014",
        moods: [ "Myth & Power", "Pure Spectacle" ],
        tags: [ "Sun Wukong", "Havoc in Heaven", "Wuxia" ],
        hook: "The rebellious Stone Monkey storms the Celestial Palace with mythical fury.",
        desc: "Sun Wukong is born from heavenly crystal, masters 72 transformations, claims the golden Ruyi Jingu Bang, and declares war on the Jade Emperor's pantheon.",
        quote: "Born of stone, bowing to neither Heaven nor Earth.",
        dna: {
            Psych: 55,
            Spectacle: 94,
            World: 88,
            Grit: 82
        },
        pairings: [ "black-myth-wukong", "god-of-war", "naruto" ],
        images: ["assets/media/the-monkey-king.webp", "https://upload.wikimedia.org/wikipedia/en/c/ca/TheMonkeyKing.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/c/ca/TheMonkeyKing.jpg/250px-TheMonkeyKing.jpg"]
    }, {
        id: "robot",
        cat: "movies",
        title: "Robot (Enthiran)",
        creator: "S. Shankar • Rajinikanth",
        year: "2010",
        moods: [ "Dystopia & AI", "Pure Spectacle" ],
        tags: [ "Chitti 2.0", "A.R. Rahman", "Mad Sci-Fi" ],
        hook: "An android programmed with human emotion goes rogue in unforgettable maximalist fashion.",
        desc: "Dr. Vaseegaran builds Chitti, a hyper-capable humanoid robot—until giving it human feelings and a red chip unleashes an unstoppable mechanical army of clones.",
        quote: "Chitti the Robot. Speed 1 terahertz, memory 1 zettabyte.",
        dna: {
            Psych: 64,
            Spectacle: 98,
            World: 80,
            Grit: 72
        },
        pairings: [ "2-0", "detroit-become-human", "nayak" ],
        images: ["assets/media/robot.webp", "https://upload.wikimedia.org/wikipedia/en/0/0f/Enthiran_poster.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0f/Enthiran_poster.jpg/250px-Enthiran_poster.jpg"]
    }, {
        id: "2-0",
        cat: "movies",
        title: "2.0",
        creator: "S. Shankar • Rajinikanth • Akshay Kumar",
        year: "2018",
        moods: [ "Dystopia & AI", "Pure Spectacle" ],
        tags: [ "Pakshi Rajan", "Chitti Reloaded", "VFX Blitz" ],
        hook: "Every smartphone on Earth turns into a weapon, forcing Chitti back online.",
        desc: "When mobile phones fly out of citizens' hands to form a towering avian entity fueled by radiation fury, only the dismantled Chitti 2.0—and micro-bot Kutti 3.0—can match the chaos.",
        quote: "Set the screen ablaze: 2.0 is back in action.",
        dna: {
            Psych: 58,
            Spectacle: 99,
            World: 82,
            Grit: 70
        },
        pairings: [ "robot", "ready-player-one", "my-hero-academia" ],
        images: ["assets/media/2-0.webp", "https://upload.wikimedia.org/wikipedia/en/c/cf/2.0_film_poster.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cf/2.0_film_poster.jpg/250px-2.0_film_poster.jpg"]
    }, {
        id: "the-real-jackpot",
        cat: "movies",
        title: "The Real Jackpot (Sahasam)",
        creator: "Chandra Sekhar Yeleti • Gopichand",
        year: "2013",
        moods: [ "Pure Spectacle", "Grit & Ambition" ],
        tags: [ "Treasure Hunt", "Puzzles", "Cult Adventure" ],
        hook: "An ordinary ATM guard follows his grandfather's diary into a lethal cross-border treasure hunt.",
        desc: "Armed with riddles, historical clues, and sheer nerve, Gautham journeys toward hidden royal diamonds at the ancient Hinglaj temple while outsmarting ruthless mercenaries.",
        quote: "Fortune favors the one who cracks the oldest map.",
        dna: {
            Psych: 72,
            Spectacle: 85,
            World: 78,
            Grit: 84
        },
        pairings: [ "nayak", "ready-player-one", "minecraft" ],
        images: ["assets/media/the-real-jackpot.webp", "https://static.digit.in/OTT/v2/images/the-real-jackpot-11844.jpg", "https://upload.wikimedia.org/wikipedia/en/2/2b/Sahasam_poster.jpg", "https://m.media-amazon.com/images/S/pv-target-images/7c4502017b85d999dd777730f3efd342d760e37047060f0b24735d3f3ecc91dd._SX720_FMjpg_.jpg"]
    }, {
        id: "nayak",
        cat: "movies",
        title: "Nayak",
        creator: "S. Shankar • Anil Kapoor",
        year: "2001",
        moods: [ "Grit & Ambition", "Psychological" ],
        tags: [ "One-Day CM", "Political Thriller", "High Energy" ],
        hook: "A TV cameraman accepts a dare to run the entire state for 24 hours—and flips the system.",
        desc: "After grilling a corrupt Chief Minister on live television, Shivaji Rao gets handed the chair for a single day. Zero hesitation, instant suspensions, and an iconic political thriller.",
        quote: "Ek din ka CM — one day is enough to shake an entire system.",
        dna: {
            Psych: 78,
            Spectacle: 86,
            World: 72,
            Grit: 95
        },
        pairings: [ "robot", "classroom-of-the-elite", "death-note" ],
        images: ["assets/media/nayak.webp", "https://upload.wikimedia.org/wikipedia/en/8/84/Nayak_The_Real_Hero_poster.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/8/84/Nayak_The_Real_Hero_poster.jpg/250px-Nayak_The_Real_Hero_poster.jpg"]
    }, {
        id: "ready-player-one",
        cat: "movies",
        title: "Ready Player One",
        creator: "Steven Spielberg",
        year: "2018",
        moods: [ "Pure Spectacle", "Dystopia & AI" ],
        tags: [ "The OASIS", "Easter Egg Hunt", "VR World" ],
        hook: "A high-speed treasure race inside a sprawling virtual universe where pop culture is weaponry.",
        desc: "In 2045, humanity escapes a decaying world into the OASIS. Teenager Wade Watts races mega-corp IOI through impossible riddles, races, and Gundam-vs-Mechagodzilla showdowns.",
        quote: "People come to the OASIS for all the things they can do, but stay for all the things they can be.",
        dna: {
            Psych: 66,
            Spectacle: 96,
            World: 94,
            Grit: 76
        },
        pairings: [ "the-matrix", "minecraft", "the-real-jackpot" ],
        images: ["assets/media/ready-player-one.webp", "https://upload.wikimedia.org/wikipedia/en/7/74/Ready_Player_One_%28film%29.png", "https://thumb.wikimedia.org/wikipedia/en/thumb/7/74/Ready_Player_One_%28film%29.png/250px-Ready_Player_One_%28film%29.png"]
    }, {
        id: "squid-game",
        cat: "movies",
        title: "Squid Game",
        creator: "Hwang Dong-hyuk",
        year: "2021",
        moods: [ "Psychological", "Dystopia & AI" ],
        tags: [ "Survival Arena", "456 Players", "Moral Collapse" ],
        hook: "Childhood playground games turned into razor-sharp psychological survival under neon geometry.",
        desc: "456 desperate debtors compete for ₩45.6 billion where losing means instant elimination. Every alliance fractures when money, fear, and human nature collide.",
        quote: "I'm not a horse. I'm a person.",
        dna: {
            Psych: 94,
            Spectacle: 90,
            World: 88,
            Grit: 84
        },
        pairings: [ "classroom-of-the-elite", "death-note", "1984" ],
        images: ["assets/media/squid-game.webp", "https://upload.wikimedia.org/wikipedia/en/7/7b/Squid_Game_season_1_poster.png", "https://upload.wikimedia.org/wikipedia/en/e/e1/Squid_Game_season_3_poster.png", "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7b/Squid_Game_season_1_poster.png/250px-Squid_Game_season_1_poster.png"]
    }, {
        id: "bfg",
        cat: "movies",
        title: "The BFG",
        creator: "Steven Spielberg • Roald Dahl",
        year: "2016",
        moods: [ "Myth & Power", "Pure Spectacle" ],
        tags: [ "Dream Catcher", "Giant Country", "Wonder" ],
        hook: "A gentle giant who bottles dreams teams up with a fearless orphan against man-eating titans.",
        desc: "A whimsical breather full of pure imagination—glowing dream trees, Giant Country, and an underdog alliance that outsmarts giants ten times their size.",
        quote: "Dreams is very mysterious things.",
        dna: {
            Psych: 48,
            Spectacle: 82,
            World: 86,
            Grit: 62
        },
        pairings: [ "minecraft", "ready-player-one", "the-7-deadly-sins" ],
        images: ["assets/media/bfg.webp", "https://upload.wikimedia.org/wikipedia/en/a/af/The_BFG_poster.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/a/af/The_BFG_poster.jpg/250px-The_BFG_poster.jpg"]
    }, {
        id: "black-myth-wukong",
        cat: "games",
        title: "Black Myth: Wukong",
        creator: "Game Science",
        year: "2024",
        moods: [ "Myth & Power", "Pure Spectacle", "Grit & Ambition" ],
        tags: [ "Chinese Myth", "Staff Combat", "Boss Rush" ],
        hook: "Fluid staff-wielding combat, shapeshifting spells, and awe-inspiring Journey to the West bosses.",
        desc: "Step forward as the Destined One through mist-drenched temples and ancient Yaoguai legends. Punishing boss design meets jaw-dropping mythological art direction.",
        quote: "Every legend hides an obscured truth beneath the veil.",
        dna: {
            Psych: 70,
            Spectacle: 99,
            World: 95,
            Grit: 94
        },
        pairings: [ "the-monkey-king", "god-of-war", "naruto" ],
        images: ["assets/media/black-myth-wukong.webp", "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2358720/library_600x900.jpg", "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2358720/header.jpg"]
    }, {
        id: "minecraft",
        cat: "games",
        title: "Minecraft",
        creator: "Mojang Studios",
        year: "2011",
        moods: [ "Myth & Power", "Grit & Ambition" ],
        tags: [ "Sandbox", "Redstone", "Infinite Worlds" ],
        hook: "Pure creative freedom—from survival grit on night one to monumental redstone engineering.",
        desc: "A procedural universe of blocks where you are the architect, explorer, and survivor. Calm C418 piano one minute, Nether fortress chaos the next.",
        quote: "Build, mine, and turn an infinite wilderness into your own monument.",
        dna: {
            Psych: 52,
            Spectacle: 80,
            World: 100,
            Grit: 85
        },
        pairings: [ "ready-player-one", "bfg", "the-real-jackpot" ],
        images: ["assets/media/minecraft.webp", "https://upload.wikimedia.org/wikipedia/commons/a/af/Minecraft_key-art_%22useless%22_version.png", "https://upload.wikimedia.org/wikipedia/en/5/5f/Minecraft_%E2%80%93_Volume_Alpha.jpeg"]
    }, {
        id: "detroit-become-human",
        cat: "games",
        title: "Detroit: Become Human",
        creator: "Quantic Dream",
        year: "2018",
        moods: [ "Dystopia & AI", "Psychological" ],
        tags: [ "Branching Story", "Androids", "Moral Weight" ],
        hook: "Three androids, thousands of branching decisions, and one fragile line between machine and soul.",
        desc: "Step into Connor, Kara, and Markus in 2038 Detroit. Every split-second dialogue choice and moral dilemma reshapes who lives, who breaks, and how the revolution ends.",
        quote: "You are not a machine. You are alive.",
        dna: {
            Psych: 92,
            Spectacle: 84,
            World: 90,
            Grit: 78
        },
        pairings: [ "i-have-no-mouth", "robot", "psycho-pass" ],
        images: ["assets/media/detroit-become-human.webp", "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1222140/library_600x900.jpg", "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1222140/header.jpg"]
    }, {
        id: "god-of-war",
        cat: "games",
        title: "God of War",
        creator: "Santa Monica Studio",
        year: "2018",
        moods: [ "Myth & Power", "Grit & Ambition", "Pure Spectacle" ],
        tags: [ "Norse Myth", "Leviathan Axe", "Father & Son" ],
        hook: "A retired Spartan war god battles Norse pantheons while trying not to pass on his rage.",
        desc: "Unbroken single-shot camera, bone-crunching Leviathan Axe throws, and one of gaming's greatest character arcs as Kratos and Atreus climb toward Jotunheim.",
        quote: "Do not be sorry. Be better.",
        dna: {
            Psych: 84,
            Spectacle: 98,
            World: 96,
            Grit: 96
        },
        pairings: [ "black-myth-wukong", "attack-on-titan", "the-monkey-king" ],
        images: ["assets/media/god-of-war.webp", "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1593500/library_600x900.jpg", "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1593500/header.jpg"]
    }, {
        id: "death-note",
        cat: "anime",
        title: "Death Note",
        creator: "Tsugumi Ohba • Madhouse",
        year: "2006",
        moods: [ "Psychological" ],
        tags: [ "Kira vs L", "4D Chess", "God Complex" ],
        hook: "Two prodigies locked in a lethal cat-and-mouse war over a notebook that kills.",
        desc: "Light Yagami picks up a Shinigami's notebook and decides to purge the world as Kira—until the eccentric super-detective L corners him in one of anime's sharpest battle of wits.",
        quote: "I am Justice!",
        dna: {
            Psych: 99,
            Spectacle: 78,
            World: 82,
            Grit: 88
        },
        pairings: [ "classroom-of-the-elite", "monster", "1984" ],
        images: ["assets/media/death-note.webp", "https://upload.wikimedia.org/wikipedia/en/6/6f/Death_Note_Vol_1.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/6/6f/Death_Note_Vol_1.jpg/250px-Death_Note_Vol_1.jpg"]
    }, {
        id: "monster",
        cat: "anime",
        title: "Monster",
        creator: "Naoki Urasawa • Madhouse",
        year: "2004",
        moods: [ "Psychological" ],
        tags: [ "Johan Liebert", "Noir Thriller", "Moral Abyss" ],
        hook: "A brilliant neurosurgeon saves a boy's life—only to spend years hunting the monster he grew into.",
        desc: "Dr. Kenzo Tenma chooses a child over a politician and ruins his career, only to uncover Johan Liebert: a charismatic nihilist who turns ordinary people into instruments of murder.",
        quote: "The only thing all humans are equal in is death.",
        dna: {
            Psych: 100,
            Spectacle: 60,
            World: 88,
            Grit: 90
        },
        pairings: [ "death-note", "psycho-pass", "i-have-no-mouth" ],
        images: ["assets/media/monster.webp", "https://upload.wikimedia.org/wikipedia/en/2/2d/Monster_%28manga_-_promo_image%29.jpg", "https://upload.wikimedia.org/wikipedia/en/0/00/Monster_manga_volume_1_cover.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/0/00/Monster_manga_volume_1_cover.jpg/250px-Monster_manga_volume_1_cover.jpg"]
    }, {
        id: "psycho-pass",
        cat: "anime",
        title: "Psycho-Pass",
        creator: "Gen Urobuchi • Production I.G",
        year: "2012",
        moods: [ "Dystopia & AI", "Psychological" ],
        tags: [ "Sibyl System", "Dominator", "Cyberpunk Crime" ],
        hook: "A future where an AI scans your mind's crime coefficient before you ever commit a sin.",
        desc: "In a hyper-regulated Japan governed by the Sibyl System, Inspector Akane Tsunemori and Enforcer Shinya Kogami hunt Shogo Makishima—a philosopher criminal invisible to the system.",
        quote: "The law doesn't protect people. People protect the law.",
        dna: {
            Psych: 95,
            Spectacle: 84,
            World: 95,
            Grit: 82
        },
        pairings: [ "1984", "detroit-become-human", "monster" ],
        images: ["assets/media/psycho-pass.webp", "https://upload.wikimedia.org/wikipedia/en/5/5c/PsychoPassvol1.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a1/Psycho-Pass_The_Movie_Visual.jpg/250px-Psycho-Pass_The_Movie_Visual.jpg"]
    }, {
        id: "the-7-deadly-sins",
        cat: "anime",
        title: "The 7 Deadly Sins",
        creator: "Nakaba Suzuki • A-1 Pictures",
        year: "2014",
        moods: [ "Myth & Power", "Pure Spectacle" ],
        tags: [ "Power Levels", "Escanor", "Arthurian Myth" ],
        hook: "Disbanded legendary knights with absurd power ceilings reunite to reclaim a kingdom.",
        desc: "From Meliodas's Full Counter to Escanor's noon-peak arrogance, it's pure overpowered charisma, escalating commandments, and larger-than-life fantasy clashes.",
        quote: "Who decided that?",
        dna: {
            Psych: 62,
            Spectacle: 93,
            World: 84,
            Grit: 80
        },
        pairings: [ "my-hero-academia", "black-myth-wukong", "naruto" ],
        images: ["assets/media/the-7-deadly-sins.webp", "https://upload.wikimedia.org/wikipedia/en/e/e1/The_Seven_Deadly_Sins_2014_TV_series.jpg", "https://upload.wikimedia.org/wikipedia/en/c/c1/Nanatsu_no_Taizai_Volume_1.png"]
    }, {
        id: "attack-on-titan",
        cat: "anime",
        title: "Attack on Titan",
        creator: "Hajime Isayama • Wit / MAPPA",
        year: "2013",
        moods: [ "Psychological", "Myth & Power", "Pure Spectacle" ],
        tags: [ "Paradis", "Freedom", "Dark War" ],
        hook: "What begins as survival behind giant walls spirals into a devastating meditation on war and fate.",
        desc: "Every season tears down what you thought the story was about. Relentless ODM action, Hiroyuki Sawano's thunderous score, and one of fiction's sharpest narrative reveals.",
        quote: "If you win, you live. If you lose, you die. If you don't fight, you can't win.",
        dna: {
            Psych: 94,
            Spectacle: 98,
            World: 98,
            Grit: 96
        },
        pairings: [ "all-tomorrows", "god-of-war", "death-note" ],
        images: ["assets/media/attack-on-titan.webp", "https://upload.wikimedia.org/wikipedia/en/d/d6/Shingeki_no_Kyojin_manga_volume_1.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/d/d6/Shingeki_no_Kyojin_manga_volume_1.jpg/250px-Shingeki_no_Kyojin_manga_volume_1.jpg"]
    }, {
        id: "naruto",
        cat: "anime",
        title: "Naruto",
        creator: "Masashi Kishimoto • Pierrot",
        year: "2002",
        moods: [ "Myth & Power", "Grit & Ambition" ],
        tags: [ "Chakra System", "Will of Fire", "Rivalries" ],
        hook: "Outcast underdog to mythic shinobi—built on tactics, heartbreak, and unbreakable resolve.",
        desc: "Rich tactical jutsu battles, iconic antagonists with tragic philosophies, and an unforgettable climb from zero recognition to the Hokage summit.",
        quote: "Hard work is worthless for those that don't believe in themselves.",
        dna: {
            Psych: 78,
            Spectacle: 92,
            World: 93,
            Grit: 98
        },
        pairings: [ "my-hero-academia", "cant-hurt-me", "black-myth-wukong" ],
        images: ["assets/media/naruto.webp", "https://upload.wikimedia.org/wikipedia/en/9/94/NarutoCoverTankobon1.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/9/94/NarutoCoverTankobon1.jpg/250px-NarutoCoverTankobon1.jpg"]
    }, {
        id: "my-hero-academia",
        cat: "anime",
        title: "My Hero Academia",
        creator: "Kōhei Horikoshi • Bones",
        year: "2016",
        moods: [ "Myth & Power", "Grit & Ambition", "Pure Spectacle" ],
        tags: [ "Quirks", "One For All", "Plus Ultra" ],
        hook: "A quirkless kid inherits the heaviest torch in a superpower society and refuses to break.",
        desc: "Strategic Quirk matchups, explosive Studio Bones animation peaks, and the sheer weight of living up to All Might's symbol when villains push society to the edge.",
        quote: "Go beyond. Plus Ultra!",
        dna: {
            Psych: 72,
            Spectacle: 94,
            World: 86,
            Grit: 96
        },
        pairings: [ "naruto", "cant-hurt-me", "the-7-deadly-sins" ],
        images: ["assets/media/my-hero-academia.webp", "https://upload.wikimedia.org/wikipedia/en/d/de/BokunoH%C4%ABr%C5%8DAkademiakeyvisual.jpg", "https://upload.wikimedia.org/wikipedia/en/5/5a/Boku_no_Hero_Academia_Volume_1.png", "https://upload.wikimedia.org/wikipedia/en/3/3a/My_Hero_Academia_Season_2_Blu-Ray.jpg"]
    }, {
        id: "classroom-of-the-elite",
        cat: "anime",
        title: "Classroom of the Elite",
        creator: "Shōgo Kinugasa • Lerche",
        year: "2017",
        moods: [ "Psychological", "Grit & Ambition" ],
        tags: [ "Ayanokoji", "White Room", "Social Engineering" ],
        hook: "An elite meritocracy high school where every smile is leverage and Ayanokoji pulls every string.",
        desc: "Kiyotaka Ayanokoji hides monstrous White Room conditioning inside Class D, treating classmates, rivals, and special exams like pieces on a cold, calculated chessboard.",
        quote: "All people are nothing but tools. It doesn't matter how it's done, as long as I win in the end.",
        dna: {
            Psych: 98,
            Spectacle: 72,
            World: 84,
            Grit: 90
        },
        pairings: [ "death-note", "squid-game", "monster" ],
        images: ["assets/media/classroom-of-the-elite.webp", "https://upload.wikimedia.org/wikipedia/en/5/52/Y%C5%8Dkoso_Jitsuryoku_Shij%C5%8D_Shugi_no_Ky%C5%8Dshitsu_e%2C_Volume_1.jpg", "https://thumb.wikimedia.org/wikipedia/en/thumb/5/52/Y%C5%8Dkoso_Jitsuryoku_Shij%C5%8D_Shugi_no_Ky%C5%8Dshitsu_e%2C_Volume_1.jpg/250px-Y%C5%8Dkoso_Jitsuryoku_Shij%C5%8D_Shugi_no_Ky%C5%8Dshitsu_e%2C_Volume_1.jpg"]
    } ], a = e => String(e ?? "").replace(/[&<>"']/g, e => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[e])), i = e => document.getElementById(e), o = "cbf_custom_items_v1", n = "cbf_favs_v1", s = "cbf_notes_v1";
    function r(e, t) {
        try {
            const a = window.localStorage.getItem(e);
            if (!a) return t;
            return JSON.parse(a) ?? t;
        } catch (e) {
            return t;
        }
    }
    function l(e, t) {
        try {
            window.localStorage.setItem(e, JSON.stringify(t));
        } catch (e) {}
    }
    function c(t) {
        return e[t] || {
            label: "Other",
            tagline: "",
            color: "#8b5cf6"
        };
    }
    let d = (h = r(o, []), Array.isArray(h) ? h.filter(t => t && "object" == typeof t && "string" == typeof t.id && e[t.cat]).map(e => ({
        id: e.id,
        cat: e.cat,
        title: String(e.title || "Untitled"),
        creator: String(e.creator || "Personal Pick"),
        year: String(e.year || "—"),
        moods: Array.isArray(e.moods) ? e.moods : [ "Pure Spectacle" ],
        tags: Array.isArray(e.tags) ? e.tags : [ "Custom Pick" ],
        hook: String(e.hook || ""),
        desc: String(e.desc || e.hook || ""),
        quote: String(e.quote || "Added to my Brain Fuel canon."),
        dna: e.dna && "object" == typeof e.dna ? e.dna : {
            Psych: 82,
            Spectacle: 82,
            World: 82,
            Grit: 82
        },
        pairings: Array.isArray(e.pairings) ? e.pairings : [],
        images: Array.isArray(e.images) ? e.images.filter(e => "string" == typeof e) : []
    })) : []);
    var h;
    const p = new Set((Array.isArray(r(n, [])) ? r(n, []) : []).filter(e => "string" == typeof e)), m = r(s, {});
    let g = m && "object" == typeof m && !Array.isArray(m) ? m : {}, u = "all", y = "all", k = "", b = !1, f = !1, v = 0;
    function w() {
        return [ ...t, ...d ];
    }
    function _(item) {
        const img = document.createElement("img");
        img.alt = `${item.title} cover`;
        img.loading = "lazy";
        img.decoding = "async";
        img.referrerPolicy = "no-referrer";
        const sources = item.images && item.images.length ? [ ...item.images ] : [];
        let index = 0, generation = 0;
        const useFallback = () => {
            img.onload = null;
            img.onerror = null;
            const category = c(item.cat);
            const title = a(item.title);
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#141824"/><stop offset="100%" stop-color="#08090c"/></linearGradient></defs><rect width="400" height="600" fill="url(#g)"/><circle cx="310" cy="110" r="140" fill="${category.color}" opacity=".18"/><circle cx="80" cy="490" r="120" fill="${category.color}" opacity=".12"/><rect x="28" y="28" width="344" height="544" rx="18" fill="none" stroke="${category.color}" stroke-opacity=".35" stroke-width="2"/><text x="44" y="80" fill="${category.color}" font-family="monospace" font-size="16" font-weight="bold">${a(category.label.toUpperCase())}</text><foreignObject x="44" y="210" width="312" height="220"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#f4f0e8;font-family:sans-serif;font-size:32px;font-weight:700;line-height:1.15;">${title}</div></foreignObject><text x="44" y="540" fill="#989dab" font-family="monospace" font-size="13">CULTURE + BRAIN FUEL</text></svg>`;
            img.src = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
        };
        const loadNext = () => {
            if (index >= sources.length) return useFallback();
            const attempt = ++generation;
            img.onerror = () => {
                if (attempt === generation) loadNext();
            };
            img.src = sources[index++];
        };
        loadNext();
        return img;
    }
    function S() {
        return w().filter(e => {
            if ("all" !== u && e.cat !== u) return !1;
            if (b && !p.has(e.id)) return !1;
            if ("all" !== y && !(e.moods || []).includes(y)) return !1;
            if (k.trim()) {
                const t = k.toLowerCase();
                if (![ e.title, e.creator, e.hook, e.desc, ...e.tags || [], ...e.moods || [] ].join(" ").toLowerCase().includes(t)) return !1;
            }
            return !0;
        });
    }
    function A() {
        const t = w(), a = {
            all: t.length,
            books: 0,
            movies: 0,
            games: 0,
            anime: 0
        };
        t.forEach(e => {
            void 0 !== a[e.cat] && a[e.cat]++;
        }), Object.keys(a).forEach(e => {
            const t = i(`count-${e}`);
            t && (t.textContent = a[e]);
        });
        const o = i("favCount");
        o && (o.textContent = p.size);
        const n = i("dnaTotalLabel");
        n && (n.textContent = `${t.length} Titles Indexed`);
        const s = i("statusSub");
        s && (s.textContent = `${t.length} ARTIFACTS // PERSONAL CANON`);
        const r = i("dnaBar"), l = i("dnaLegend");
        r && l && (r.innerHTML = "", l.innerHTML = "", [ "books", "movies", "games", "anime" ].forEach(i => {
            const o = Math.round(a[i] / t.length * 100), n = document.createElement("div");
            n.className = "dna-seg", n.style.width = `${o}%`, n.style.background = e[i].color, 
            n.title = `${e[i].label}: ${a[i]} (${o}%)`, n.onclick = () => j(i), r.appendChild(n);
            const s = document.createElement("span");
            s.innerHTML = `<i class="dot" style="background:${e[i].color}"></i> ${e[i].label} (${a[i]})`, 
            s.onclick = () => j(i), l.appendChild(s);
        }));
    }
    function P() {
        const e = w();
        if (!e.length) return;
        const t = e[(v % e.length + e.length) % e.length], o = c(t.cat), n = i("spotlightBody");
        if (!n) return;
        n.innerHTML = "";
        const s = document.createElement("div");
        s.className = "spotlight-poster", s.appendChild(_(t));
        const r = document.createElement("div");
        r.className = "spotlight-meta", r.innerHTML = `\n    <span class="spotlight-cat" style="color:${o.color}">${a(o.label)} • ${a(t.year)}</span>\n    <div class="spotlight-title">${a(t.title)}</div>\n    <div class="spotlight-hook">${a(t.hook)}</div>\n    <div class="spotlight-quote">“${a(t.quote)}”</div>\n  `, 
        n.appendChild(s), n.appendChild(r), n.setAttribute("role", "button"), n.setAttribute("tabindex", "0"), n.setAttribute("aria-label", `Inspect ${t.title}`), n.onclick = () => T(t.id), n.onkeydown = event => {
            if ("Enter" === event.key || " " === event.key) {
                event.preventDefault();
                T(t.id);
            }
        };
    }
    function C() {
        const t = i("catalogRoot");
        if (!t) return;
        t.innerHTML = "";
        const o = S();
        if (0 === o.length) {
            t.innerHTML = '\n      <div class="empty-state">\n        <h3 style="color:var(--text); margin-bottom:8px;">No matching artifacts found</h3>\n        <p style="margin-bottom:16px;">Try clearing your search or switching mood filters.</p>\n        <button type="button" class="cbf-btn" data-reset-filters>Reset Filters</button>\n      </div>\n    ';
            const e = t.querySelector("[data-reset-filters]");
            return void (e && e.addEventListener("click", E));
        }
        ("all" === u ? [ "books", "movies", "games", "anime" ] : [ u ]).forEach(i => {
            const n = o.filter(e => e.cat === i);
            if (0 === n.length) return;
            const s = e[i], r = document.createElement("details");
            r.className = "category-block", r.id = `section-${i}`, r.open = !0, r.innerHTML = `\n      <summary class="category-summary"><div class="section-header">\n        <div class="section-title-wrap">\n          <span class="section-kicker" style="color:${s.color}">\n            <i class="dot" style="background:${s.color}"></i> ${a(s.label)}\n          </span>\n          <h2 class="section-title">${a(s.label)}</h2>\n          <p class="section-tagline">${a(s.tagline)}</p>\n        </div>\n        <span class="section-count">${n.length} ${1 === n.length ? "entry" : "entries"}</span>\n      </div><span class="category-open-label" aria-hidden="true">EXPAND <i>+</i></span></summary>\n    `;
            const l = document.createElement("div");
            l.className = "cards-grid " + (f ? "compact-mode" : ""), n.forEach(e => {
                const t = document.createElement("article");
                t.className = "card", t.dataset.cat = e.cat, t.tabIndex = 0, t.setAttribute("role", "button"), 
                t.setAttribute("aria-label", `${e.title} details`);
                const i = document.createElement("div");
                i.className = "card-poster", i.appendChild(_(e));
                const o = document.createElement("div");
                o.className = "card-badges";
                const n = document.createElement("span");
                n.className = `cat-pill ${e.cat}`, n.textContent = s.label;
                const r = document.createElement("button");
                r.type = "button", r.className = "fav-btn " + (p.has(e.id) ? "is-fav" : ""), r.title = "Toggle Top Pick", 
                r.setAttribute("aria-label", `Toggle Top Pick for ${e.title}`), r.setAttribute("aria-pressed", p.has(e.id) ? "true" : "false"), 
                r.innerHTML = p.has(e.id) ? "★" : "☆", r.onclick = t => {
                    t.stopPropagation(), M(e.id);
                }, r.onkeydown = e => e.stopPropagation(), o.appendChild(n), o.appendChild(r), i.appendChild(o);
                const c = document.createElement("div");
                c.className = "card-body", c.innerHTML = `\n        <div class="card-meta-line">\n          <span>${a(e.creator)}</span>\n          <span>${a(e.year)}</span>\n        </div>\n        <h3 class="card-title">${a(e.title)}</h3>\n        <p class="card-hook">${a(e.hook)}</p>\n        <div class="card-tags">\n          ${(e.tags || []).slice(0, 3).map(e => `<span class="mini-tag">${a(e)}</span>`).join("")}\n        </div>\n      `, 
                t.appendChild(i), t.appendChild(c), t.onclick = () => T(e.id), t.onkeydown = a => {
                    a.target === t && ("Enter" !== a.key && " " !== a.key || (a.preventDefault(), T(e.id)));
                }, l.appendChild(t);
            }), r.appendChild(l), t.appendChild(r);
        });
    }
    function M(e) {
        p.has(e) ? p.delete(e) : p.add(e), l(n, [ ...p ]), A(), C();
    }
    function T(e) {
        const t = w(), o = t.find(t => t.id === e);
        if (!o) return;
        const n = c(o.cat), r = o.dna || {
            Psych: 80,
            Spectacle: 80,
            World: 80,
            Grit: 80
        }, d = e => Math.max(0, Math.min(100, Number(e) || 0)), h = "string" == typeof g[o.id] ? g[o.id] : "", m = i("detailContent");
        if (!m) return;
        m.innerHTML = "";
        const u = document.createElement("div");
        u.className = "modal-grid";
        const y = document.createElement("div");
        y.className = "modal-poster", y.appendChild(_(o));
        const k = document.createElement("div");
        k.className = "modal-content";
        const b = (o.pairings || []).map(e => t.find(t => t.id === e)).filter(Boolean).map(e => `<button type="button" class="pairing-chip" data-open="${a(e.id)}">\n        <i class="dot" style="background:${c(e.cat).color}"></i> ${a(e.title)}\n      </button>`).join("");
        k.innerHTML = `\n    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">\n      <span class="cat-pill ${a(o.cat)}">${a(n.label)}</span>\n      <span class="modal-sub">${a(o.creator)} • ${a(o.year)}</span>\n      <button type="button" class="cbf-btn" id="modalFavBtn" style="padding:5px 12px; font-size:0.78rem;">\n        ${p.has(o.id) ? "★ Top Pick" : "☆ Star Pick"}\n      </button>\n    </div>\n\n    <h2 class="modal-title">${a(o.title)}</h2>\n    <div class="modal-quote" style="border-left-color:${n.color}">“${a(o.quote)}”</div>\n    <p class="modal-desc">${a(o.desc)}</p>\n\n    <div class="dna-metrics">\n      ${Object.entries({
            "Psychological Weight": d(r.Psych),
            "Energy & Spectacle": d(r.Spectacle),
            Worldbuilding: d(r.World),
            "Grit & Strategy": d(r.Grit)
        }).map(([e, t]) => `\n        <div class="metric-item">\n          <div class="metric-label"><span>${e}</span><span>${t}%</span></div>\n          <div class="metric-track"><div class="metric-fill" style="width:${t}%"></div></div>\n        </div>\n      `).join("")}\n    </div>\n\n    ${b ? `\n      <div class="pairings-box">\n        <span class="pairings-label">Cross-Medium Pairings in Your Canon</span>\n        <div class="pairings-list">${b}</div>\n      </div>\n    ` : ""}\n\n    <div class="note-box">\n      <span class="pairings-label">Your Personal Curator Note (auto-saved)</span>\n      <textarea id="personalNoteInput" placeholder="Write why this hits, favorite arc, or quote...">${a(h)}</textarea>\n    </div>\n  `, 
        u.appendChild(y), u.appendChild(k), m.appendChild(u), k.querySelectorAll("[data-open]").forEach(e => {
            e.onclick = () => T(e.dataset.open);
        });
        const f = i("modalFavBtn");
        f && (f.onclick = () => {
            M(o.id), f.textContent = p.has(o.id) ? "★ Top Pick" : "☆ Star Pick";
        });
        const v = i("personalNoteInput");
        v && (v.oninput = e => {
            g[o.id] = e.target.value, l(s, g);
        });
        const S = i("detailModal");
        if (S) {
            S.classList.add("open");
            const e = i("closeDetailBtn");
            e && e.focus({
                preventScroll: !0
            });
        }
    }
    function j(e) {
        u = e, document.querySelectorAll(".cat-tab").forEach(t => {
            t.classList.toggle("active", t.dataset.cat === e);
        }), C();
    }
    function E() {
        u = "all", y = "all", k = "", b = !1;
        const e = i("searchInput");
        e && (e.value = "");
        const t = i("favFilterBtn");
        t && t.classList.remove("active-fav"), document.querySelectorAll(".cat-tab").forEach(e => e.classList.toggle("active", "all" === e.dataset.cat)), 
        document.querySelectorAll(".mood-pill").forEach(e => e.classList.toggle("active", "all" === e.dataset.mood)), 
        C();
    }
    function x(e) {
        const t = i(e);
        t && t.classList.remove("open");
    }
    i("categoryTabs").addEventListener("click", e => {
        const t = e.target.closest(".cat-tab");
        t && j(t.dataset.cat);
    }), i("moodRow").addEventListener("click", e => {
        const t = e.target.closest(".mood-pill");
        t && (y = t.dataset.mood, document.querySelectorAll(".mood-pill").forEach(e => e.classList.remove("active")), 
        t.classList.add("active"), C());
    }), i("searchInput").addEventListener("input", e => {
        k = e.target.value, C();
    }), i("favFilterBtn").addEventListener("click", e => {
        b = !b, e.currentTarget.classList.toggle("active-fav", b), C();
    }), i("viewToggleBtn").addEventListener("click", e => {
        f = !f, e.currentTarget.textContent = f ? "▦ Poster Grid" : "☷ Compact", C();
    }), i("surpriseBtn").addEventListener("click", () => {
        const e = S(), t = e.length ? e : w(), a = t[Math.floor(Math.random() * t.length)];
        a && T(a.id);
    }), i("nextSpotlightBtn").addEventListener("click", () => {
        v++, P();
    }), i("resetHomeBtn").addEventListener("click", E), i("closeDetailBtn").onclick = () => x("detailModal"), 
    i("detailModal").onclick = e => {
        "detailModal" === e.target.id && e.currentTarget.classList.remove("open");
    }, i("openAddBtn").onclick = () => {
        const e = i("addModal");
        if (e) {
            e.classList.add("open");
            const t = i("newTitle");
            t && t.focus({
                preventScroll: !0
            });
        }
    }, i("closeAddBtn").onclick = () => x("addModal"), i("cancelAddBtn").onclick = () => x("addModal"), 
    i("addModal").onclick = e => {
        "addModal" === e.target.id && e.currentTarget.classList.remove("open");
    }, i("addForm").onsubmit = t => {
        t.preventDefault();
        const a = i("newTitle").value.trim(), n = e[i("newCat").value] ? i("newCat").value : "books", s = i("newCreator").value.trim() || "Personal Pick", r = i("newYear").value.trim() || "—", c = i("newImg").value.trim(), h = i("newHook").value.trim();
        if (!a || !h) return;
        const p = {
            id: "custom-" + Date.now(),
            cat: n,
            title: a,
            creator: s,
            year: r,
            moods: [ "Pure Spectacle" ],
            tags: [ "Custom Pick" ],
            hook: h,
            desc: h,
            quote: "Added to my Brain Fuel canon.",
            dna: {
                Psych: 82,
                Spectacle: 82,
                World: 82,
                Grit: 82
            },
            pairings: [],
            images: c ? [ c ] : []
        };
        d.push(p), l(o, d), t.target.reset(), x("addModal"), A(), C();
    }, document.addEventListener("keydown", e => {
        const t = document.activeElement, a = t ? t.tagName : "";
        if (!("/" !== e.key || e.ctrlKey || e.metaKey || e.altKey || "INPUT" === a || "TEXTAREA" === a || "SELECT" === a || t && t.isContentEditable)) {
            e.preventDefault();
            const t = i("searchInput");
            t && t.focus();
        }
        "Escape" === e.key && (x("detailModal"), x("addModal"));
    }), A(), P(), C(), window.setInterval(() => {
        document.hidden || (v++, P());
    }, 9e3);
})();
