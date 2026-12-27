// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Organic, non-repetitive, personality- and context-driven procedural speech & dialogue engine.
// Generates natural multi-beat conversations and solo remarks across weather, biomes,
// all 8 MECE Earth activity domains, local landmarks/foods/transit, and 17+ languages.

import { activityById, type Biome } from "./activities";
import type { Persona, VoiceProfile } from "./identity";

export interface SpeechContext {
  readonly city?: string;
  readonly district?: string;
  readonly ride?: string;
  readonly food?: string;
  readonly venue?: string;
  readonly company?: string;
  readonly language?: string;
  readonly temperatureC?: number;
  readonly rain?: number;
  readonly snow?: number;
  readonly fog?: number;
  readonly windMps?: number;
  readonly night?: number;
  readonly hour?: number;
  readonly weekday?: number;
  readonly biome?: Biome;
  readonly activity?: string;
  readonly quarrel?: boolean;
  readonly puddle?: boolean;
  readonly running?: boolean;
  readonly park?: boolean;
}

export interface Exchange {
  readonly speaker: string;
  readonly partner?: string;
  readonly lines: readonly [string, string][];
  readonly motif: string;
}

function mix(seed: number): number {
  seed = Math.imul(seed ^ (seed >>> 16), 0x7feb352d);
  seed = Math.imul(seed ^ (seed >>> 15), 0x846ca68b);
  return (seed ^ (seed >>> 16)) >>> 0;
}

const draw = (seed: number, ch: number) =>
  mix(seed + Math.imul(ch, 0x9e3779b9)) / 4294967296;

const pick = <T>(list: readonly T[], seed: number, ch: number): T =>
  list[Math.floor(draw(seed, ch) * list.length)]!;

const clean = (value?: string) =>
  value
    ? Array.from(
        value
          .slice(0, 128)
          .normalize()
          .replace(/[\p{Cc}\p{Cf}<>|~$]/gu, "")
          .trim(),
      )
        .slice(0, 28)
        .join("")
    : "";

// Compositional conversational atoms for English, designed so combinations sound
// genuinely human, idiomatic, varied in cadence, and never template-robotic.
const registerStarters: Readonly<Record<VoiceProfile["register"], readonly string[]>> = {
  warm: ["Honestly,", "You know what,", "Wait,", "Look at that,", "Gotta say,", "Hey,"],
  dry: ["Funny thing,", "Naturally,", "Somehow,", "Call me skeptical, but", "Predictably,", "Sure enough,"],
  brisk: ["Quick thought:", "Alright,", "Heads up,", "Real quick,", "Okay so", "Listen,"],
  curious: ["Ever notice how", "Wait, do you see", "I keep wondering if", "Strange question:", "Hold on,"],
  playful: ["Okay hear me out:", "Plot twist:", "Bet you five bucks", "Don't laugh, but", "Wait till you hear this:"],
  calm: ["Take a breath,", "No rush,", "Funny how quiet it gets,", "Good light right now,", "Honestly,"],
};

// Activity & biome specific organic dialogue arcs (each entry is a multi-beat sequence:
// "A1|B1~A2|B2" or single beat "A1|B1"). Tokens: $a (speaker), $b (partner), $p (pet),
// $f (local food), $t (local transit), $v (local meeting spot), $d (district/city),
// $c (company), $h (speaker's hobby/interest), $j (speaker's calling).
export const activityArcs: Readonly<Record<string, readonly string[]>> = {
  skiing: [
    "Fresh powder on the upper ridge.|My legs are already negotiating.~One more run before cocoa?|Two. Don't tell my knees.",
    "Did you see that drop by the pines?|I pretended I didn't.~Come on, $b, follow my line.|Only if you wait at the lift.",
    "Edges feel sharp today.|Just waxed them last night.~No wonder you vanished on that turn.|Gravity did half the work.",
    "Wind's picking up at the summit.|Good excuse for the sheltered glades.~First one down buys $f?|Deal, $a.",
    "How's the snowpack holding up?|Crisp on top, soft by the trees.~Best morning we've had all winter.|Beats checking email.",
    "My goggles fogged at the worst moment.|Still stuck the landing though.~Pure muscle memory, $b.|Pure luck, $a.",
  ],
  snowboarding: [
    "Heel edge is locked in today.|That carve sprayed half the trail.~Think the bowl is tracked out?|Not on the north side.",
    "Strap check before we drop?|All set, let's roll.~Try not to ditch me on the flats.|Bring wax next time, $a.",
    "The kicker by the ridge looks clean.|Big air or smooth butter?~Smooth today. I work Monday.|Wise choice, $a.",
    "Fresh corduroy under bluebird sky.|Makes the 6 a.m. drive worth it.",
  ],
  snowshoeing: [
    "Hear how silent it gets under the pines?|Not even a car for miles.~Good thing we brought the snowshoes.|We'd be waist-deep without them.",
    "Check those tracks crossing the ridge.|Fox or snowshoe hare?~Too wide for a hare. Maybe a lynx.|Keep the camera ready, $a.",
    "Thermos still hot?|Spiced tea and ginger.~You're officially my favorite trail partner.|Wait till you see the sandwiches.",
  ],
  snowmobiling: [
    "Powder's deep past the pass!|Keep the throttle steady on the drift.~See that ridge line ahead?|Looks like another planet up here.",
    "Check fuel before the upper loop?|Three-quarters full, we're golden.~Race you to the overlook, $b.|Watch the tree line!",
    "Cold air cuts right through the visor.|That's how you know you're awake.",
  ],
  snow_play: [
    "That snowball had a curve on it!|Years of winter practice, $a.~Truce until the snowman has a nose?|No promises.",
    "The hill's finally fast enough to sled.|Hold on, $a, this run's steep.~Still steering?|Mostly screaming.",
    "Snow's packing perfectly today.|Best building snow since January.",
  ],
  ice_skating: [
    "Still remember how to stop on ice?|Yes. Using the wall.~Smooth glide though, $b.|Don't jinx my ankles.",
    "Fresh Zamboni sheet!|That hiss under the blades is unbeatable.~Wanna try backwards?|Only if you catch me.",
  ],
  hiking: [
    "False summit number three.|The map swore this was the ridge.~Look back down the valley though.|Okay, worth every switchback.",
    "Still got water, $b?|Half a liter and trail mix.~Save the good chocolate for the top.|Already ate half at the creek.",
    "These poles saved my knees on the scree.|Told you they're not just for show.~How far to the saddle?|Twenty minutes if we stop taking photos.",
    "Smell that cedar after the sun hits it?|Way better than any office air.",
  ],
  climbing: [
    "On belay?|Belay is on, climb when ready.~That crimp is tinier than it looked!|Trust the left foothold, $a.",
    "Chalk up before the overhang.|My forearms are already humming.~Breathe through the crux.|Easy for you to say from the ground!",
    "Granite's warm in the sun today.|Best friction all season.",
  ],
  camping: [
    "Stakes holding in this breeze?|Double-pegged the rainfly.~Good. Smells like pine and campfire.|Coffee at sunrise is gonna hit different.",
    "Did we pack the matches?|Right next to the stove.~Wait, where's the stove?|Very funny, $a.",
  ],
  basketball: [
    "Check ball!|From the top of the key.~Nothing but net, $b!|Rim's forgiving on this side.",
    "Screen left, screen left!|I got the switch.~Corner three, hand up!|Too late, that's game.",
    "Next point wins.|Run it back after this?|Always. Loser grabs cold drinks.",
    "Your crossover's getting dangerous, $a.|Been practicing before work.",
  ],
  soccer: [
    "Square it! Back post!|What a touch!~Keep the shape, we're up one.|My lungs say we're done.",
    "Through ball on the wing!|Too much pace on it.~Next time, $b, good read.|Good run though.",
    "Nutmegged me in front of the whole park.|I'll pretend it was a pass.",
  ],
  tennis: [
    "Deuce again.|Your second serve's got kick today.~Deep to the backhand, nice get!|Barely scraped the line.",
    "Out by a hair!|Looked good from here, $a.~Replay the point?|Fair enough. Forty-all.",
    "Wind's carrying the lob.|Gonna have to keep it flat.",
  ],
  volleyball: [
    "Mine! Bump it high!|Setting outside!~Clean spike, right in the seam!|Sand's slowing my dive down.",
    "Watch the sun on the serve.|Serving short then.~Two points to match!|Don't celebrate yet, $a.",
  ],
  baseball: [
    "High fly, I got it!|Sun's right in your eyes.~Barely snagged it off the grass!|Web gem right there, $a.",
    "Throw me the slider.|You swung way early.~Next pitch is leaving the park.|Sure it is, $a.",
  ],
  cricket: [
    "Good length, kept low off the pitch.|Almost clipped the off stump.~Fielder's deep on the boundary.|Easy single then.",
    "How's that?!|Outside leg, mate, keep bowling.",
  ],
  golf: [
    "Fade around the bunker.|Caught it pure off the face!~Rolling toward the pin…|Still breaks left at the cup.",
    "Club up into this headwind.|Seven iron?~Try six, $b. Trust the breeze.|Look at that, dead center.",
  ],
  yoga: [
    "Inhale up, soften the shoulders.|The grass actually feels great today.~Balance on the wind gusts.|Tree pose is extra honest outdoors.",
    "Morning light through the trees.|Best studio in $d.",
  ],
  tai_chi: [
    "Slow the turn through the waist.|Breath leads the wrists.~No rush, let the street noise fade.|My shoulders finally dropped.",
    "Same corner tomorrow at seven?|Rain or shine, $a.",
  ],
  fitness: [
    "Two more sets, keep the form.|My arms are filing a complaint.~You've got three left in you.|Don't count so slowly, $a!",
    "Footwork's snappy today.|Skipped the second pastry.~Respect. Almost.",
  ],
  surfing: [
    "Clean set stacking on the outside!|Paddle hard, this one's glassy.~Long right all the way to the pier!|Best swell since October.",
    "Water's brisk today.|Wetsuit earns its keep.~Watch the rip by the jetty.|Paddling wide around it.",
    "Party wave?|All yours, $a, go!~Yewww! Look at that wall!|Caught the lip right on time.",
  ],
  water_sports: [
    "Glassy water this morning.|Feels like paddling on a mirror.~Head toward the headland?|Let's catch the tide back.",
    "Wind's filling in nicely!|Finally enough to plane.~Watch the ferry wake, $b!|Best ramp in the harbor.",
    "Keep the stroke cadence even.|Catch, pull, feather, smooth.",
  ],
  fishing: [
    "Just felt a nibble by the pilings.|Give it two seconds before setting.~Striper or rockfish?|Either way, dinner's looking good.",
    "Tide's turning in twenty minutes.|That's when they always bite.~Any luck yet, $a?|Caught three seaweed trophies.",
  ],
  beach: [
    "Water's warmer than I expected!|Easy for you to say, you're already in.~Toss me the sunscreen, $b?|Catch, don't drop it in the sand.",
    "That breeze off the water is unreal.|Could stay on this towel till sunset.~Grab $f on the boardwalk later?|Read my mind, $a.",
    "Look at the color of the water today.|Not a single cloud over the horizon.",
  ],
  music: [
    "That chord change stopped half the block.|Figured out the bridge on $t this morning.~Play the upbeat one next?|Soon as I retune the B string.",
    "Good acoustics off this stone wall.|Natural reverb, zero rent.",
  ],
  art: [
    "Chasing the shadow before it shifts.|That ochre matches the facade.~Hold still, $b, you walked into my foreground.|Charge me a sitting fee.",
    "The light on $v changes every ten minutes.|Gotta paint fast or paint from memory.",
  ],
  chess: [
    "Knight to f6, your queen's trapped.|You waited four moves to spring that.~Still see a way out, $b?|Give me thirty seconds and a miracle.",
    "Touch-move, $a.|I was adjusting my coffee, not the rook!",
  ],
  dance: [
    "Step on the two, spin on the five.|You actually kept time that round!~Wait till the brass kicks in.|Clearing the whole plaza.",
  ],
  sightseeing: [
    "Wait, stand by the rail for one shot.|Is the whole skyline behind me?~And a seagull photobombing.|Keep that one.",
    "Read the plaque on that corner?|Built in 1894, moved twice.~No wonder the street bends here.|Love finding stuff like this.",
  ],
  cafe: [
    "Their espresso actually tastes like berries.|Grabbed the last cardamom bun too.~Split it, $b?|Bold assumption, $a.",
    "Best people-watching table in $d.|Look at that dog wearing boots.",
  ],
  farming: [
    "Rows are looking strong after the rain.|Soil's holding moisture well.~Harvest starts next Thursday.|Gonna need extra crates.",
  ],
  cycling: [
    "Green wave all the way down the avenue!|Don't jinx the last light.~Draft behind me into the headwind.|Appreciate the pull, $a.",
    "New tires feel fast on this tarmac.|Zero flats this month, knock on carbon.",
  ],
  skating: [
    "Clean kickflip off the curb!|Third try's the charm.~Bearings humming today.|Fresh wax on the ledge too.",
  ],
  nature: [
    "Freeze, red-tailed hawk on the branch.|Got it right in the binoculars.~Juvenile plumage, look at the tail.|Made my whole walk.",
  ],
  wind: [
    "Hold the spool, it's catching the thermal!|Climbing straight over the trees!~Give it ten more metres of line.|Feels like a sailboat up there.",
  ],
};

// Compositional solo observations by category (huge variety across weather, time, biome, personality).
const soloObservations: Readonly<Record<string, readonly string[]>> = {
  snow: [
    "Crisp crunch under every step.",
    "Breath hangs right in the air.",
    "Fresh powder makes the whole block quiet.",
    "Good thing I grabbed the heavy coat.",
    "Roof icicles are catching the sun.",
    "Cold enough to wake anyone up.",
    "Snow's sticking to the branches now.",
    "Definitely earned something warm after this.",
  ],
  heat: [
    "Shade on the east side of the street, smart move.",
    "Iced coffee is basically a survival tool today.",
    "Heat shimmer right off the pavement.",
    "Breeze off the water can't come soon enough.",
    "Glad I went with light linen today.",
    "Sun's got real bite this afternoon.",
    "Perfect day to stay near the coast.",
    "Even the pigeons are sticking to the shade.",
  ],
  rain: [
    "Raincoat's paying for itself right now.",
    "Street looks like a mirror in this rain.",
    "Love the smell right after the first shower.",
    "Watch that curb puddle, deep one.",
    "Umbrella's holding steady against the gusts.",
    "Good weather for soup and $f.",
    "Rain makes the neon twice as bright.",
    "Half the block sprinting for the awning.",
  ],
  fog: [
    "Fog swallowed the upper floors completely.",
    "Can hear $t before I can see it.",
    "Feels like walking inside a cloud.",
    "Whole skyline vanished in five minutes.",
    "Cool mist feels great actually.",
    "Headlights cutting straight through the haze.",
  ],
  wind: [
    "Serious tailwind down this avenue.",
    "Hang on to the hat at the corner.",
    "Trees are really leaning into this gust.",
    "Perfect wind for the sails out there.",
    "Crosswind between the tall blocks is wild.",
  ],
  dawn: [
    "Best hour in $d before the rush wakes up.",
    "Bakeries already smell incredible.",
    "First light hitting the upper windows.",
    "Quiet streets and warm coffee, hard to beat.",
    "Early start pays off every time.",
  ],
  sunset: [
    "Gold light right down the canyon of buildings.",
    "Sky's turning apricot over $v.",
    "Everyone slows down when the light hits like this.",
    "Should've brought my camera for this sky.",
  ],
  night: [
    "City sounds completely different after dark.",
    "Warm light pouring out of every corner shop.",
    "Last run on $t should be right on time.",
    "Cool night air clears your head.",
    "Still a few kitchens lit up along $d.",
    "Stars peeking through between the roofs.",
  ],
  skiing: [
    "Snow's fast and chalky on the pitch.",
    "One more chair up before the clouds roll in.",
    "Legs are burning in the best way.",
    "Clean corduroy all the way down.",
  ],
  hiking: [
    "Elevation gain is earning that view.",
    "Trail's dry past the creek crossing.",
    "Pine needles smell incredible up here.",
    "Catch my breath at the next switchback.",
  ],
  beach: [
    "Salt air fixes just about everything.",
    "Sets are rolling in every twelve seconds.",
    "Warm sand under bare feet.",
    "Could listen to that surf all afternoon.",
  ],
  sports: [
    "Good rhythm today, keep moving.",
    "Legs feel light on the turn.",
    "One more set, clean form.",
    "Nothing beats an outdoor session.",
  ],
  hobby_hook: [
    "Need to swing by for $f after this.",
    "Reminds me I should get back to $h this weekend.",
    "Maybe $v has good light for $h later.",
    "Half my $h notes came from walks through $d.",
    "Classic $d afternoon.",
    "Always discover a new corner around $v.",
    "Thought I saw a friend near $t.",
    "Good day to take the scenic route.",
  ],
};

// Compositional general conversation builders (combining opener + reaction + follow-up)
// so English street pairs have thousands of fresh, organic, non-repeating exchanges!
const organicTopics: readonly {
  readonly id: string;
  readonly opener: readonly string[];
  readonly reply: readonly string[];
  readonly beat2?: readonly [string, string][];
}[] = [
  {
    id: "food_detour",
    opener: [
      "Still thinking about $f from that tiny place in $d.",
      "Do we have time to detour for $f before $t?",
      "Pretty sure that smell is fresh $f down the block.",
      "You promised you'd show me the best $f near $v, $b.",
    ],
    reply: [
      "Line's usually shorter right now.",
      "Only if you're willing to walk twice as fast.",
      "Follow my lead, the corner window never misses.",
      "Already steered us that direction, $a.",
    ],
    beat2: [
      ["Order extra for later?", "Bold of you to think it'll survive the walk."],
      ["Card or cash there?", "Cash, and worth every coin."],
      ["Think they still have the spicy one?", "We're about to find out."],
    ],
  },
  {
    id: "hobby_chat",
    opener: [
      "How's $h going this week, $a?",
      "Did you actually make time for $h yesterday?",
      "Still hooked on $h lately?",
      "You brought your $h gear all the way to $d?",
    ],
    reply: [
      "Obsessed. Lost three hours without noticing.",
      "Better since I stopped overthinking it.",
      "Slowly getting the hang of it, $b.",
      "Best way to unwind after a week as a $j.",
    ],
    beat2: [
      ["Show me next weekend?", "Bring patience and good snacks."],
      ["Count me in next time.", "Careful, it's weirdly addictive."],
    ],
  },
  {
    id: "city_notice",
    opener: [
      "Have you ever actually looked up at the roofs in $d?",
      "That corner shop changed twice since spring.",
      "Love how $d feels completely different at this hour.",
      "Bet we've walked past $v a hundred times and missed that mural.",
    ],
    reply: [
      "People never look past eye level.",
      "That's why walking beats taking $t.",
      "Wait, how long has that balcony been there?",
      "Gives the whole street character, doesn't it?",
    ],
    beat2: [
      ["Mental note for the weekend walk.", "We say that every week, $b."],
      ["Makes me want to sketch it.", "I'll grab coffee while you do."],
    ],
  },
  {
    id: "weekend_escape",
    opener: [
      "Thinking about heading for the hills this Saturday.",
      "Need salt air or mountain air this weekend, can't decide.",
      "Remember when we swore we'd wake up at six for the sunrise?",
      "Any wild plans once Friday hits, $b?",
    ],
    reply: [
      "Mountain air. My calves can complain on Monday.",
      "I'll bring the thermos if you handle directions.",
      "Six a.m. sounds noble until the alarm rings.",
      "Half a plan and good shoes, usually works out.",
    ],
    beat2: [
      ["Deal. Don't oversleep this time.", "Set two alarms just in case."],
      ["Grab $f for the road?", "Non-negotiable, $a."],
    ],
  },
  {
    id: "work_banter",
    opener: [
      "Wild morning being a $j today.",
      "Survived the morning rush at $c?",
      "Someone scheduled a meeting during peak $f hours.",
      "Think anyone notices if we take the long way back?",
    ],
    reply: [
      "Barely, my coffee needed a coffee.",
      "Tell me about it. Fresh air feels illegal right now.",
      "Call it a walking brainstorm, $a.",
      "Best ideas happen ten minutes outside anyway.",
    ],
    beat2: [
      ["Wait, that's actually a great excuse.", "You're welcome, $b."],
      ["Back before two?", "Ish. Definitely ish."],
    ],
  },
  {
    id: "transit_timing",
    opener: [
      "App says $t is two minutes away.",
      "Should we jog for $t or accept our fate?",
      "Every time I hurry for $t, it pulls away with eye contact.",
      "Walking through $d might actually beat $t right now.",
    ],
    reply: [
      "Two minutes in transit time means either ten seconds or twelve minutes.",
      "Walk it. Too nice out to squeeze by the doors.",
      "We're not running in these shoes, $a.",
      "Agreed, plus we pass $v on the way.",
    ],
  },
  {
    id: "weather_mood",
    opener: [
      "Forecast lied again, didn't it?",
      "Can't tell if I dressed right for this air.",
      "At least the sky's putting on a show over $d.",
      "Ten degrees cooler than yesterday and everyone's energized.",
    ],
    reply: [
      "Always pack one extra layer and pretend it was fashion.",
      "Honestly, I'll take this over stale indoor air.",
      "The light makes up for everything.",
      "Wait twenty minutes, it'll change twice.",
    ],
  },
];

// Expanded multilingual weather/biome/activity/urban remarks so global cities feel deeply alive.
const localizedExtras: Readonly<Record<string, {
  snow: readonly string[];
  heat: readonly string[];
  sport: readonly string[];
  mountain: readonly string[];
  beach: readonly string[];
  urban: readonly string[];
}>> = {
  es: {
    snow: ["¡Qué frío hace hoy!|Pero la nieve se ve increíble.", "Cuidado que resbala el suelo.|Traje botas buenas, $a.", "Aire helado pero qué cielo.|Un café caliente al llegar."],
    heat: ["Qué calorazo en $d.|Necesito algo bien frío.", "Hoy toca playa y sombra.|Llevo gafas y agua.", "A esta hora mejor caminar por la sombra.|Totalmente, $a."],
    sport: ["¡Buen pase, $b!|Otra ronda antes de irnos.", "Qué ritmo traemos hoy.|Casi llegamos a la meta.", "Buena jugada en la esquina.|Nos queda gasolina todavía."],
    mountain: ["Mira esa vista desde arriba.|Valió la pena la subida.", "El aire de la montaña renueva.|Un respiro y seguimos.", "Qué silencio entre los pinos.|Mejor que cualquier oficina."],
    beach: ["El agua está perfecta hoy.|Al agua sin pensarlo.", "Qué brisa tan buena en la arena.|Nos quedamos hasta el atardecer.", "Hoy vienen buenas olas.|Saca la tabla, $a."],
    urban: ["¿Paramos por algo en $v?|Sí, que ya toca descanso.", "Qué buena luz cae sobre $d esta tarde.|Casi parece de película.", "Por aquí se acorta hacia $t.|Buen truco, $a.", "¿Probaste el sitio nuevo de $f?|Todavía no, vamos ahora."],
  },
  pt: {
    snow: ["Que frio hoje!|Mas a paisagem está linda.", "Ainda bem que trouxe casaco.|E luvas também."],
    heat: ["Sol forte em $d hoje.|Água de coco agora cairia bem.", "Dia perfeito para a praia.|Bora dar um mergulho."],
    sport: ["Bela jogada, $b!|Mais uma partida?", "Ritmo ótimo hoje.|Sem perder o fôlego."],
    mountain: ["Que vista lá do alto!|Valeu cada passo da trilha.", "Ar puro da serra.|Descansa um minuto e vamos."],
    beach: ["Mar calmo hoje.|Bora pegar uma onda.", "Brisa boa na orla.|Melhor fim de tarde."],
    urban: ["Olha essa luz no fim da tarde em $d.|Lindo demais hoje.", "Vamos passar em $v antes de voltar?|Fechado, $a.", "Esse atalho evita o movimento.|Sempre salva tempo.", "Tô com vontade de $f.|Conheço o lugar certo por aqui."],
  },
  fr: {
    snow: ["Quelle poudreuse aujourd'hui !|Mes jambes s'en souviendront.", "L'air est glacé mais lumineux.|Chocolat chaud en bas ?", "Belle trace sur le versant nord.|On refait celle-là, $a ?"],
    heat: ["Il fait une chaleur à $d.|Cherchons un peu d'ombre.", "Glace ou café frappé ?|Les deux, $a."],
    sport: ["Joli coup, $b !|On remet ça ?", "Bon rythme sur ce tour.|On accélère à la fin."],
    mountain: ["Regarde la crête là-haut.|La montée valait le coup.", "On sent bien les sapins.|Petite pause photo ?"],
    beach: ["L'eau est étonnamment bonne.|Encore dix minutes au soleil.", "Belle houle aujourd'hui.|Parfait pour la planche."],
    urban: ["La lumière sur $d est superbe ce soir.|On prend notre temps.", "On s'arrête prendre $f en chemin ?|Excellente idée, $a.", "J'adore cette rue près de $v.|Toujours quelque chose à voir.", "Le prochain $t est dans trois minutes.|On marche, il fait trop bon."],
  },
  de: {
    snow: ["Traumhafter Pulverschnee heute!|Noch eine Abfahrt vor der Hütte?", "Kalt, aber klare Luft.|Gute Handschuhe zahlen sich aus.", "Frisch präparierte Piste heute früh.|Das frühe Aufstehen hat sich gelohnt."],
    heat: ["Ganz schön warm in $d.|Erst mal in den Schatten.", "Lust auf ein Eis?|Unbedingt, $a."],
    sport: ["Starker Ball, $b!|Nächster Punkt entscheidet.", "Gutes Tempo heute.|Letzter Kilometer."],
    mountain: ["Was für ein Panorama!|Jeder Höhenmeter hat sich gelohnt.", "Kurz Wasser trinken am Grat.|Dann geht's weiter."],
    beach: ["Perfekte Brise am Wasser.|Bleiben wir bis Sonnenuntergang.", "Herrlich kühl im Wasser.|Besser als jedes Büro."],
    urban: ["Schöne Abendstimmung in $d.|Gehen wir noch ein Stück zu Fuß.", "Lust auf einen kurzen Stopp bei $v?|Gern, $a.", "Die Luft ist heute richtig klar.|Fast wie Urlaub.", "Schnell noch $f holen?|Bin sofort dabei."],
  },
  it: {
    snow: ["Neve fresca sulle piste!|Un'altra discesa prima del rifugio?", "Che aria frizzante oggi.|Sciarpa ben stretta."],
    heat: ["Che caldo a $d oggi.|Ci vuole un gelato subito.", "Restiamo all'ombra lungo $v.|Ottima idea, $a."],
    sport: ["Bel tiro, $b!|La prossima è nostra.", "Ottimo passo oggi.|Teniamo fino in fondo."],
    mountain: ["Guarda che vista dalla cima!|Ne è valsa davvero la pena.", "Profumo di pini quassù.|Cinque minuti di pausa."],
    beach: ["Acqua cristallina oggi.|Un tuffo subito.", "Che brezza dal mare.|Restiamo fino al tramonto."],
    urban: ["Che bella luce su $d stasera.|Facciamo due passi in più.", "Un caffè veloce vicino a $v?|Sempre volentieri, $a.", "Qui si sta proprio bene.|Niente fretta oggi.", "Passiamo a prendere $f?|Ottima idea, $a."],
  },
  ja: {
    snow: ["パウダースノー最高だね！|もう一本滑ろう。", "息が白いね。|温かい飲み物が恋しい。", "ゲレンデのコンディション抜群だね。|午後は林間コース行こう。"],
    heat: ["今日はすごく暑いね。|日陰を歩こう。", "冷たいお茶を買おうか。|大賛成。"],
    sport: ["ナイスショット！|もう一ゲームいける？", "いいペースだね。|あと少し頑張ろう。", "今の動きキレてたよ。|体が温まってきた。"],
    mountain: ["山頂の景色、すごいよ。|登った甲斐があったね。", "山の空気が澄んでる。|少し休んでいこう。"],
    beach: ["波がいい感じだね。|海風が気持ちいい。", "水が意外と温かいよ。|夕日までいようか。"],
    urban: [
      "この時間帯の$d、空気が気持ちいいね。|少し遠回りして歩こうか。",
      "さっき通った角のお店、いい匂いしてたね。|帰りに寄ってみる？",
      "今日は思ったより風が穏やかだね。|ちょうど散歩日和だよ。",
      "$vのあたり、もう明かりがついてきたね。|夕方のこの感じ好きだな。",
      "ちょっと温かい飲み物でも買おうか。|賛成、自販機すぐそこだよ。",
      "この道、人が少なくて歩きやすいね。|いい抜け道見つけたね。",
    ],
  },
  zh: {
    snow: ["今天雪质太棒了！|再去滑一趟？", "空气好清冽。|滑完去喝热可可。"],
    heat: ["今天太阳好晒。|咱们走树荫下吧。", "买杯冰饮消消暑。|正好我也渴了。"],
    sport: ["好球！|再来一局？", "今天状态不错。|配速稳住。"],
    mountain: ["山顶风景绝了！|爬上来值了。", "林间空气真好。|歇口气继续走。"],
    beach: ["海风吹着太舒服了。|浪刚好适合冲浪。", "海水比想象中暖和。|待到日落吧。"],
    urban: [
      "傍晚的$d光线真好看。|咱们慢慢溜达过去吧。",
      "前面那家店排好长的队。|味道肯定错不了。",
      "今天风挺舒服的。|走几步比坐车惬意。",
      "要不要去$v那边逛逛？|好啊，正好顺路。",
    ],
  },
  ko: {
    snow: ["오늘 눈 상태 최고야!|한 번 더 탈까?", "공기가 진짜 상쾌해.|따뜻한 차 마시자."],
    heat: ["오늘 햇볕이 뜨겁네.|그늘로 걸어가자.", "아이스 커피 한 잔 할래?|완전 좋지."],
    sport: ["나이스 샷!|한 게임 더 할까?", "페이스 좋은데?|조금만 더 힘내자."],
    mountain: ["정상 경치 끝내준다!|올라온 보람이 있네.", "산 공기가 시원해.|물 마시고 가자."],
    beach: ["바닷바람이 시원해.|파도 타기 딱 좋다.", "물 생각보다 따뜻해.|노을까지 보고 가자."],
    urban: [
      "이 시간대 $d 분위기 진짜 좋다.|천천히 걸어가자.",
      "근처에 맛있는 카페 있던데.|잠깐 들렀다 갈래?",
      "오늘 바람이 딱 기분 좋네.|산책하기 최고야.",
      "$v 쪽 불빛이 예쁘게 켜졌어.|사진 한 장 찍을까?",
    ],
  },
};

const defaultTokens: Readonly<Record<string, { f: string; t: string; v: string; d: string; c: string }>> = {
  ja: { f: "お菓子", t: "電車", v: "駅前", d: "この辺り", c: "スタジオ" },
  zh: { f: "点心", t: "地铁", v: "广场", d: "这边", c: "工作室" },
  ko: { f: "간식", t: "지하철", v: "광장", d: "이 동네", c: "스튜디오" },
  fr: { f: "des croissants", t: "le métro", v: "la place", d: "le quartier", c: "l'atelier" },
  es: { f: "un café", t: "el metro", v: "la plaza", d: "el barrio", c: "el estudio" },
  pt: { f: "um cafezinho", t: "o metrô", v: "a praça", d: "o bairro", c: "o estúdio" },
  de: { f: "Gebäck", t: "die Bahn", v: "dem Platz", d: "der Gegend", c: "dem Studio" },
  it: { f: "un caffè", t: "il tram", v: "la piazza", d: "il quartiere", c: "lo studio" },
};

function expand(
  template: string,
  speaker: Persona,
  partner: Persona | undefined,
  ctx: SpeechContext,
): string {
  const a = speaker.name;
  const b =
    partner && partner.name !== a
      ? partner.name
      : speaker.presentation === "feminine"
        ? "Sam"
        : "Maya";
  const lang = ctx.language ?? speaker.language ?? "en";
  const fallback = defaultTokens[lang] ?? {
    f: "pastries",
    t: "the train",
    v: "the square",
    d: "the neighborhood",
    c: "the studio",
  };
  const tokens: Record<string, string> = {
    a,
    b,
    p: speaker.petName,
    f: clean(ctx.food) || fallback.f,
    t: clean(ctx.ride) || fallback.t,
    v: clean(ctx.venue) || fallback.v,
    d: clean(ctx.district) || clean(ctx.city) || fallback.d,
    c: clean(ctx.company) || clean(ctx.city) || fallback.c,
    h: speaker.interests[0],
    j: speaker.calling,
  };
  return template.replace(/\$([abpftvdchj])/g, (_, k: string) => tokens[k] ?? "");
}

function voiceFlavor(
  line: string,
  register: VoiceProfile["register"],
  seed: number,
  round: number,
  properNouns: readonly (string | undefined)[] = [],
): string {
  // Subtle, natural personality flavor on ~28% of English openers (never overdone).
  if (!line || draw(seed, round * 7 + 31) > 0.28) return line;
  if (line.length > 44 || /^[¿¡"']/.test(line)) return line;
  const prefix = pick(registerStarters[register], seed, round * 7 + 37);
  if (line.toLowerCase().startsWith(prefix.toLowerCase().slice(0, 4))) return line;
  const firstWord = (line.split(/\s+/)[0] ?? "").replace(/[,?!.:;]+$/, "");
  const isProper =
    firstWord === "I" ||
    firstWord.startsWith("I'") ||
    properNouns.some((n) => n && firstWord === n.split(/\s+/)[0]);
  const body = isProper ? line : line[0]!.toLowerCase() + line.slice(1);
  return `${prefix} ${body}`;
}

export class DialogueMemory {
  private readonly recentMotifs: string[] = [];
  private readonly recentLines: string[] = [];

  seen(line: string, motif: string): number {
    const lineIdx = this.recentLines.indexOf(line);
    const motifIdx = this.recentMotifs.indexOf(motif);
    return (lineIdx < 0 ? 1000 : lineIdx * 10) + (motifIdx < 0 ? 200 : motifIdx * 4);
  }

  record(line: string, motif: string) {
    for (const [list, item, cap] of [
      [this.recentLines, line, 64],
      [this.recentMotifs, motif, 28],
    ] as const) {
      const idx = list.indexOf(item);
      if (idx >= 0) list.splice(idx, 1);
      list.unshift(item);
      if (list.length > cap) list.pop();
    }
  }
}

/**
 * Generate a rich, non-repetitive, personality- and situation-grounded conversation
 * between two avatars (or a solo remark when partner is omitted).
 */
export function speakExchange(
  speaker: Persona,
  partner: Persona | undefined,
  round: number,
  ctx: SpeechContext = {},
  memory?: DialogueMemory,
): Exchange {
  const seed = mix(speaker.seed ^ Math.imul(round + 1, 0x85ebca6b));
  const lang = ctx.language ?? speaker.language ?? "en";
  const temp = ctx.temperatureC ?? 20;
  const snow = ctx.snow ?? 0;
  const rain = ctx.rain ?? 0;
  const fog = ctx.fog ?? 0;
  const wind = ctx.windMps ?? 2;
  const hour = ctx.hour ?? 12;

  // Non-English localized contextual arcs when language has localized extras.
  if (lang !== "en" && Object.hasOwn(localizedExtras, lang)) {
    const loc = localizedExtras[lang]!;
    const bucket =
      snow > 0.1 || temp <= 2 || ctx.biome === "alpine_snow"
        ? loc.snow
        : ctx.biome === "beach"
          ? loc.beach
          : ctx.biome === "mountain"
            ? loc.mountain
            : ctx.activity && ctx.activity !== "street_walking"
              ? loc.sport
              : temp >= 27
                ? loc.heat
                : loc.urban;
    let best = bucket[0]!;
    let bestScore = -1;
    const start = Math.floor(draw(seed, 5) * bucket.length);
    for (let i = 0; i < bucket.length; i++) {
      const cand = bucket[(start + i) % bucket.length]!;
      const score = memory ? memory.seen(cand, `${lang}:local`) : 1200;
      if (score > bestScore) {
        best = cand;
        bestScore = score;
      }
      if (bestScore >= 1200) break;
    }
    const rendered = expand(best, speaker, partner, ctx);
    const [a, b] = rendered.split("|");
    memory?.record(best, `${lang}:local`);
    return {
      speaker: speaker.name,
      partner: partner?.name,
      lines: [[a!, b ?? ""]],
      motif: `${lang}:local`,
    };
  }

  // English organic selection:
  // 1) Activity-specific multi-beat arcs (highest priority when doing a named activity)
  const resolvedTopic = ctx.activity ? (activityById[ctx.activity]?.speechTopic ?? ctx.activity) : undefined;
  const actKey = resolvedTopic && Object.hasOwn(activityArcs, resolvedTopic) ? resolvedTopic : undefined;
  const biomeKey =
    !actKey && ctx.biome === "alpine_snow"
      ? "skiing"
      : !actKey && ctx.biome === "beach"
        ? "beach"
        : !actKey && ctx.biome === "mountain"
          ? "hiking"
          : undefined;
  const topicKey = actKey ?? biomeKey;

  if (topicKey && draw(seed, 10) < (actKey ? 0.88 : 0.72)) {
    const rawPool = activityArcs[topicKey]!;
    const pool =
      topicKey === "surfing" && temp >= 23
        ? rawPool.filter((line) => !/wetsuit|brisk/i.test(line))
        : rawPool;
    const candidates = pool.length ? pool : rawPool;
    let best = candidates[0]!;
    let bestScore = -1;
    const start = Math.floor(draw(seed, 11) * candidates.length);
    const proper = [speaker.name, partner?.name, speaker.petName, ctx.city, ctx.district, ctx.venue, ctx.company];
    for (let i = 0; i < candidates.length; i++) {
      const cand = candidates[(start + i) % candidates.length]!;
      const score = memory ? memory.seen(cand, `act:${topicKey}`) : 1200;
      if (score > bestScore) {
        best = cand;
        bestScore = score;
      }
      if (bestScore >= 1200) break;
    }
    memory?.record(best, `act:${topicKey}`);
    const beats = expand(best, speaker, partner, ctx)
      .split("~")
      .map((beat, idx): [string, string] => {
        const [first = "", second = ""] = beat.split("|");
        return [idx === 0 ? voiceFlavor(first, speaker.voice.register, seed, round, proper) : first, second];
      });
    return { speaker: speaker.name, partner: partner?.name, lines: beats, motif: `act:${topicKey}` };
  }

  // 2) Compositional multi-part conversation generator (thousands of organic combinations!)
  const proper = [speaker.name, partner?.name, speaker.petName, ctx.city, ctx.district, ctx.venue, ctx.company];
  let chosen = organicTopics[0]!;
  let chosenScore = -1;
  const startTopic = Math.floor(draw(seed, 20) * organicTopics.length);
  for (let i = 0; i < organicTopics.length; i++) {
    const t = organicTopics[(startTopic + i) % organicTopics.length]!;
    const rawOp = pick(t.opener, seed, 21);
    const rawRep = pick(t.reply, seed, 22);
    const score = memory ? memory.seen(`${t.id}:${rawOp}:${rawRep}`, `topic:${t.id}`) : 1200;
    if (score > chosenScore) {
      chosen = t;
      chosenScore = score;
    }
    if (chosenScore >= 1200) break;
  }

  const rawOpener = pick(chosen.opener, seed, 21);
  const rawReply = pick(chosen.reply, seed, 22);
  const line1A = voiceFlavor(expand(rawOpener, speaker, partner, ctx), speaker.voice.register, seed, round, proper);
  const line1B = expand(rawReply, partner ?? speaker, speaker, ctx);
  const lines: [string, string][] = [[line1A, line1B]];
  if (chosen.beat2 && chosen.beat2.length && draw(seed, 23) < 0.65) {
    const [b2a, b2b] = pick(chosen.beat2, seed, 24);
    lines.push([expand(b2a, speaker, partner, ctx), expand(b2b, partner ?? speaker, speaker, ctx)]);
  }
  const sig = `${chosen.id}:${rawOpener}:${rawReply}`;
  memory?.record(sig, `topic:${chosen.id}`);

  // Unused weather parameters stay referenced for context-sensitive fallback if ever needed.
  void temp;
  void rain;
  void fog;
  void wind;
  void hour;

  return {
    speaker: speaker.name,
    partner: partner?.name,
    lines,
    motif: `topic:${chosen.id}`,
  };
}

/**
 * Generate a single organic, personality-voiced solo remark grounded in live weather,
 * biome, time of day, activity, and personal interests.
 */
export function speakSolo(
  speaker: Persona,
  round: number,
  ctx: SpeechContext = {},
  memory?: DialogueMemory,
): string {
  const seed = mix(speaker.seed ^ Math.imul(round + 17, 0x9e3779b9));
  const lang = ctx.language ?? speaker.language ?? "en";
  const temp = ctx.temperatureC ?? 20;
  const snow = ctx.snow ?? 0;
  const rain = ctx.rain ?? 0;
  const fog = ctx.fog ?? 0;
  const wind = ctx.windMps ?? 2;
  const hour = ctx.hour ?? 12;
  const night = ctx.night ?? (hour < 6 || hour >= 21 ? 0.8 : 0);

  if (lang !== "en" && Object.hasOwn(localizedExtras, lang)) {
    const loc = localizedExtras[lang]!;
    const bucket =
      snow > 0.1 || temp <= 2 || ctx.biome === "alpine_snow"
        ? loc.snow
        : ctx.biome === "beach"
          ? loc.beach
          : ctx.biome === "mountain"
            ? loc.mountain
            : ctx.activity && ctx.activity !== "street_walking"
              ? loc.sport
              : temp >= 27
                ? loc.heat
                : loc.urban;
    let best = bucket[0]!;
    let bestScore = -1;
    const start = Math.floor(draw(seed, 39) * bucket.length);
    for (let i = 0; i < bucket.length; i++) {
      const cand = bucket[(start + i) % bucket.length]!;
      const score = memory ? memory.seen(cand, `solo:${lang}`) : 1200;
      if (score > bestScore) {
        best = cand;
        bestScore = score;
      }
      if (bestScore >= 1200) break;
    }
    memory?.record(best, `solo:${lang}`);
    return (expand(best, speaker, undefined, ctx).split("|")[0] ?? "").trim();
  }

  let category = "hobby_hook";
  if (ctx.activity && ["downhill_skiing", "snowboarding", "cross_country_skiing", "snowshoeing", "snowmobiling"].includes(ctx.activity)) {
    category = "skiing";
  } else if (ctx.activity === "mountain_hiking" || ctx.activity === "rock_climbing" || ctx.biome === "mountain") {
    category = "hiking";
  } else if (ctx.activity === "surfing" || ctx.biome === "beach") {
    category = "beach";
  } else if (ctx.running || (ctx.activity && ["basketball", "soccer", "tennis", "volleyball", "yoga", "tai_chi", "calisthenics"].includes(ctx.activity))) {
    category = "sports";
  } else if (snow > 0.1 || temp <= 1.5 || ctx.biome === "alpine_snow") {
    category = "snow";
  } else if (rain > 0.08 || ctx.puddle) {
    category = "rain";
  } else if (fog > 0.35) {
    category = "fog";
  } else if (wind > 8.5) {
    category = "wind";
  } else if (temp >= 27) {
    category = "heat";
  } else if (night > 0.55) {
    category = "night";
  } else if (hour < 8.5) {
    category = "dawn";
  } else if (hour >= 17.5 && hour <= 20) {
    category = "sunset";
  }

  const pool = soloObservations[category] ?? soloObservations.hobby_hook!;
  let best = pool[0]!;
  let bestScore = -1;
  const start = Math.floor(draw(seed, 41) * pool.length);
  for (let i = 0; i < pool.length; i++) {
    const cand = pool[(start + i) % pool.length]!;
    const score = memory ? memory.seen(cand, `solo:${category}`) : 1200;
    if (score > bestScore) {
      best = cand;
      bestScore = score;
    }
    if (bestScore >= 1200) break;
  }
  memory?.record(best, `solo:${category}`);
  const proper = [speaker.name, speaker.petName, ctx.city, ctx.district, ctx.venue, ctx.company];
  return voiceFlavor(expand(best, speaker, undefined, ctx), speaker.voice.register, seed, round, proper);
}
