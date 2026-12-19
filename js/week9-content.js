/**
 * Week of 19 December 2026 — fresh questions.
 * First steps stays easy. Intermediate is one step up.
 * Secure is still primary school: no letters standing for numbers,
 * and no secondary-school science.
 * Nothing here repeats a question the children already have,
 * including the unmerged 12 December week.
 * Saved ticks, stars and badges are left alone.
 */
function week9Multi(q, options, answer, explain, passage) {
  const item = {
    q: q,
    type: "multi",
    options: options,
    answer: answer,
    explain: explain,
    stage: "both",
    week: 9,
  };
  if (passage) item.passage = passage;
  return item;
}

function week9Typed(q, answer, explain) {
  return {
    q: q,
    type: "typed",
    answer: String(answer),
    explain: explain,
    stage: "both",
    week: 9,
  };
}

function week9Row(q, options, answer, explain, diff) {
  return [q, options, answer, explain, diff || 2, 9];
}

const WEEK9_CORE = {
  maths: {
    number: {
      1: [
        week9Typed("What number comes after 83?", "84", "Count on one step: 83, then 84."),
        week9Multi("Of 62, 26, 60 and 6, which count is the greatest?", ["62", "26", "60", "6"], 0, "62 is greater than 60, 26 and 6."),
      ],
      2: [
        week9Typed("What is 100 less than 840?", "740", "Taking away 100 changes the hundreds digit: 840 − 100 = 740."),
      ],
      3: [
        week9Typed("What number is 3000 + 800 + 40 + 2?", "3842", "3 thousands, 8 hundreds, 4 tens and 2 ones make 3842."),
      ]
    },
    operations: {
      1: [
        week9Typed("What is 19 − 6?", "13", "Start at 19 and count back 6. You land on 13."),
        week9Typed("What is 5 × 7?", "35", "Five groups of 7 make 35. Count 7, 14, 21, 28, 35."),
      ],
      2: [
        week9Typed("What is 81 ÷ 9?", "9", "Nine nines are 81, so 81 ÷ 9 = 9."),
      ],
      3: [
        week9Typed("What is 9 × 8?", "72", "Nine eights are 72. You can add 8 nine times if you prefer."),
      ]
    },
    fractions: {
      1: [
        week9Typed("What is half of 46?", "23", "Half means two equal parts. 46 ÷ 2 = 23."),
        week9Typed("What is a quarter of 36?", "9", "A quarter is 4 equal parts. 36 ÷ 4 = 9."),
      ],
      2: [
        week9Typed("What is 1/4 of 32?", "8", "One quarter means divide by 4. 32 ÷ 4 = 8."),
      ],
      3: [
        week9Typed("What is 1/10 of 90?", "9", "One tenth means divide by 10. 90 ÷ 10 = 9."),
      ]
    },
    algebra: {
      1: [
        week9Typed("How many more do you need if you have 3 and you want 11?", "8", "3 and 8 more make 11. Count on if you want to."),
        week9Typed("How many more do you need if you have 8 and you want 17?", "9", "8 and 9 more make 17. No letter is needed."),
      ],
      2: [
        week9Typed("What is 9 × 4?", "36", "Nine groups of 4 make 36. Count 4, 8, 12, 16, 20, 24, 28, 32, 36."),
      ],
      3: [
        week9Typed("Count in twos: 22, 24, 26, 28. What comes next?", "30", "The pattern adds 2 each time. 28 and 2 more is 30."),
      ]
    },
    geometry: {
      1: [
        week9Typed("Count the corners on a heptagon.", "7", "A heptagon has 7 corners. Touch each one as you count."),
        week9Multi("Which of these shapes has five sides?", ["A pentagon", "A square", "A triangle"], 0, "A pentagon has 5 sides. A square has 4. A triangle has 3."),
      ],
      2: [
        week9Typed("A rectangle is 6 cm long and 5 cm wide. What is the perimeter in cm?", "22", "Go all the way round: 6 + 5 + 6 + 5 = 22 cm."),
      ],
      3: [
        week9Typed("A square feed-room tile has sides of 8 cm. What is the area in square centimetres?", "64", "Area of this square is side times side. 8 × 8 = 64."),
      ]
    },
    data: {
      1: [
        week9Multi("Five full tally gates, with no extra marks, count as…", ["5", "25", "20"], 1, "Each gate is 5. Five gates are 25."),
        week9Typed("There are 9 green pens and 6 yellow pens. How many pens altogether?", "15", "9 and 6 more is 15 pens."),
      ],
      2: [
        week9Typed("The numbers are 2, 16 and 7. What is the range?", "14", "Range is biggest minus smallest. 16 − 2 = 14."),
      ],
      3: [
        week9Typed("The numbers are 5, 8, 5, 3 and 5. What is the mode?", "5", "5 appears three times. The others appear once, so 5 is the mode."),
      ]
    },
    "y-place": {
      1: [
        week9Typed("In 69, how many tens are there?", "6", "The 6 is in the tens place, so there are 6 tens."),
        week9Typed("What number is 7 tens and 3 ones?", "73", "7 tens is 70, and 3 more is 73."),
      ],
      2: [
        week9Typed("What number is 700 + 40 + 6?", "746", "7 hundreds, 4 tens and 6 ones make 746."),
      ],
      3: [
        week9Typed("In 6800, what is the thousands digit?", "6", "6800 is 6 thousands and 8 hundreds. The thousands digit is 6."),
      ]
    },
    "y-bonds": {
      1: [
        week9Typed("What do you add to 16 to make 20?", "4", "16 and 4 make 20. Count on from 16 if you want to."),
        week9Multi("Which of these pairs of numbers makes 20?", ["11 and 9", "11 and 8", "12 and 9"], 0, "11 and 9 make 20. 11 and 8 make 19. 12 and 9 make 21."),
      ],
      2: [
        week9Typed("What do you add to 48 to make 100?", "52", "48 and 52 make 100. Count on from 48 if that helps."),
      ],
      3: [
        week9Typed("What do you add to 340 to make 1000?", "660", "340 and 660 make 1000. Count on from 340 if you want to."),
      ]
    },
    "y-add": {
      1: [
        week9Typed("What is 5 + 8?", "13", "5 and 8 more is 13. You can count on from 8."),
        week9Typed("What is 7 + 9?", "16", "7 and 3 make 10, and 6 more is 16."),
      ],
      2: [
        week9Typed("What is 28 + 40?", "68", "28 and 4 tens is 68."),
      ],
      3: [
        week9Typed("What is 518 + 40?", "558", "The tens go from 1 to 5. 518 + 40 = 558."),
      ]
    },
    "y-sub": {
      1: [
        week9Typed("What is 18 − 7?", "11", "Count back 7 from 18. You land on 11."),
        week9Typed("What is 15 − 8?", "7", "15 take away 8 is 7."),
      ],
      2: [
        week9Typed("What is 140 − 50?", "90", "14 tens take away 5 tens is 9 tens, which is 90."),
      ],
      3: [
        week9Typed("What is 6000 − 800?", "5200", "60 hundreds take away 8 hundreds is 52 hundreds, which is 5200."),
      ]
    },
    "y-count": {
      1: [
        week9Typed("Seven groups of 2. How many is that?", "14", "Seven groups of 2 make 14. Count 2, 4, 6, 8, 10, 12, 14."),
        week9Multi("Which of these even counts splits into pairs with none left over?", ["11", "18", "15"], 1, "18 splits into pairs. 11 and 15 each leave one over."),
      ],
      2: [
        week9Typed("What is 8 × 6?", "48", "Eight sixes are 48. Count on in sixes if you want to."),
      ],
      3: [
        week9Typed("What is 18 × 2?", "36", "18 and 18 is 36. Two groups of 18."),
      ]
    },
    "y-share": {
      1: [
        week9Typed("16 apples shared between 4 ponies. How many each?", "4", "4 equal groups in 16 is 4 each. 16 ÷ 4 = 4."),
        week9Typed("21 shared into 7 equal groups. How many in each?", "3", "Twenty-one shared into 7 equal groups is 3 each. 21 ÷ 7 = 3."),
      ],
      2: [
        week9Typed("What is 54 ÷ 9?", "6", "Nine sixes are 54, so 54 ÷ 9 = 6."),
      ],
      3: [
        week9Typed("What is 42 ÷ 7?", "6", "Seven sixes are 42, so 42 ÷ 7 = 6."),
      ]
    },
    "y-money": {
      1: [
        week9Typed("How many pence are in £8?", "800", "£1 is 100 pence, so £8 is 800 pence."),
        week9Multi("10p and 15p together make…", ["25p", "5p", "£25"], 0, "10 and 15 more is 25 pence. That is not £25."),
      ],
      2: [
        week9Typed("You pay 72p with £1. How many pence change?", "28", "100 pence take away 72 pence is 28 pence."),
      ],
      3: [
        week9Typed("What is half of £16?", "8", "Half of 16 pounds is 8 pounds. This is a practice sum."),
      ]
    },
    "y-time": {
      1: [
        week9Multi("Quarter past 4 is…", ["4:15", "4:45", "3:45"], 0, "Quarter past means 15 minutes after the hour, so 4:15."),
        week9Typed("How many minutes are in 6 hours?", "360", "One hour is 60 minutes, so 6 hours is 360 minutes."),
      ],
      2: [
        week9Typed("Half past 6 is how many minutes after 6 o'clock?", "30", "Half of 60 minutes is 30 minutes. Half past 6 is 30 minutes after 6."),
      ],
      3: [
        week9Typed("A yard check starts at 9:10 and ends at 9:40. How many minutes is that?", "30", "From 9:10 to 9:40 is 30 minutes."),
      ]
    },
    "y-measure": {
      1: [
        week9Typed("How many centimetres are in 5 metres?", "500", "One metre is 100 centimetres, so 5 metres is 500 centimetres."),
        week9Multi("Which bottle holds more water, if the labels are honest?", ["3 litres of water", "300 millilitres of water", "They hold the same"], 0, "3 litres is 3000 millilitres, which is much more than 300 millilitres."),
      ],
      2: [
        week9Typed("How many millilitres are in 4 litres?", "4000", "One litre is 1000 millilitres, so 4 litres is 4000 millilitres."),
      ],
      3: [
        week9Typed("A rectangle is 7 cm long and 4 cm wide. What is the area in square centimetres?", "28", "Area here is length times width. 7 × 4 = 28."),
      ]
    },
    "y-shape2": {
      1: [
        week9Multi("Which shape has six sides?", ["A hexagon", "A pentagon", "A square"], 0, "A hexagon has 6 sides. A pentagon has 5. A square has 4."),
        week9Typed("Count the sides on a hexagon, starting at any corner.", "6", "A hexagon has 6 sides. You can count them around the shape."),
      ],
      2: [
        week9Typed("A triangle has sides of 5 cm, 4 cm and 6 cm. What is the perimeter in cm?", "15", "Add every side. 5 + 4 + 6 = 15 cm."),
      ],
      3: [
        week9Multi("Which name belongs to an angle smaller than a right angle?", ["Acute", "A pictogram", "A litre"], 0, "A square corner is a right angle. A smaller opening is called acute."),
      ]
    }
  },
  english: {
    grammar: {
      1: [
        week9Multi("Which word is the verb in 'Bella fills the bucket slowly'?", ["Bella", "fills", "bucket"], 1, "Fills is the doing word. Slowly tells how. That doing word is the verb."),
        week9Multi("Which line about the lead rope is ready to stand as a sentence?", ["The lead rope hung.", "Hung up", "Lead rope"], 0, "It starts with a capital, ends with a full stop, and can stand on its own."),
      ],
      2: [
        week9Multi("Which sentence uses the verb that matches the word horses?", ["The horses was quiet.", "The horses were quiet.", "The horses is quiet."], 1, "Horses is plural, so the verb is were, not was."),
      ],
      3: [
        week9Multi("Which word is the adjective in 'the dusty yard'?", ["dusty", "the", "yard"], 0, "Dusty describes the yard. A describing word is an adjective."),
      ]
    },
    punctuation: {
      1: [
        week9Multi("Which of these lines asks a question about the feed scoop?", ["Where is the feed scoop?", "The feed scoop is in the bin.", "Feed scoop on the shelf"], 0, "A question asks something and ends with a question mark."),
        week9Multi("Pick the real spelling of the word because.", ["because", "becuase", "becose"], 0, "Because is spelled b-e-c-a-u-s-e."),
      ],
      2: [
        week9Multi("Which line separates the yard kit with commas?", ["She packed a brush, sponge and lead rope.", "She packed a brush sponge and lead rope.", "She packed, a brush sponge and lead rope"], 0, "Commas separate the items. The last pair can use and."),
      ],
      3: [
        week9Multi("Which sentence shows that the collar belongs to one poodle?", ["The poodle's collar is red.", "The poodles collar is red.", "The poodle collar is red?"], 0, "The collar belongs to the poodle, so poodle's takes an apostrophe."),
      ]
    },
    vocabulary: {
      1: [
        week9Multi("In everyday English, calm means…", ["Quiet and still", "Very late", "Very hungry"], 0, "Calm means quiet and still, like a pony standing at the gate."),
        week9Multi("Which word is the opposite of empty?", ["Full", "Bare", "Blank"], 0, "Full is the opposite of empty. Bare and blank are still empty-sounding words."),
      ],
      2: [
        week9Multi("Which word means nearly the same as huge?", ["Enormous", "Tiny", "Narrow"], 0, "Enormous and huge mean almost the same thing. They are synonyms."),
      ],
      3: [
        week9Multi("In 'the paddock was silent', silent means…", ["making no sound", "a type of hay", "a capital letter"], 0, "Here silent means making no sound. Read the word in the sentence."),
      ]
    },
    reading: {
      1: [
        week9Multi(
          "What did the poodle carry?",
          ["A tennis ball", "A horseshoe", "A newspaper"],
          0,
          "The passage says the poodle carried a tennis ball. That is the fact to find.",
          "The miniature poodle trotted across the yard and carried a tennis ball."
        ),
        week9Multi(
          "Who held the green flag?",
          ["The marshal", "The poodle", "The piggy bank"],
          0,
          "The passage says the marshal held the green flag.",
          "At the start, the marshal held the green flag and the karts waited."
        ),
      ],
      2: [
        week9Multi(
          "Why did George zip the suit?",
          ["The briefing had started", "He wanted a new name", "The zip was a noun"],
          0,
          "The sentence gives the reason: the briefing had started.",
          "The briefing had started, so George zipped the suit and checked the strap."
        ),
      ],
      3: [
        week9Multi(
          "What can you tell from the empty water bucket, even though nobody says it?",
          ["The horse still needs water", "The bucket can drive a kart", "The bucket is a verb"],
          0,
          "An empty water bucket means the drink has not been given. That is a simple inference.",
          "Bella looked at the water bucket. It was empty."
        ),
      ]
    },
    writing: {
      1: [
        week9Multi("Which line can stand alone as a sentence about a riding helmet?", ["The helmet clicked.", "Clicked on the peg", "Helmet"], 0, "It can stand on its own. It has a what and a doing word."),
        week9Multi("Which opening about the hay nets is written correctly for the start of a sentence?", ["After lunch I checked the hay nets.", "after lunch I checked the hay nets.", "after lunch"], 0, "A sentence starts with a capital letter, including the first word."),
      ],
      2: [
        week9Multi("Which sentence tells you why George's visor went down?", ["George pulled the visor down because the dust was flying.", "George pulled the visor down.", "Visor dust"], 0, "Because tells the reader the reason."),
      ],
      3: [
        week9Multi("Which is the best topic sentence for a paragraph about stable bolts?", ["Checking the bolts is the first job at the door.", "Anyway.", "Bolt"], 0, "A topic sentence says what the whole paragraph is about."),
      ]
    },
    "y-caps": {
      1: [
        week9Multi("Which line about the pony is a finished written statement?", ["the pony drank", "The pony drank.", "The pony drank"], 1, "A statement starts with a capital letter and ends with a full stop."),
        week9Multi("Which place name uses the right capital letters?", ["silverstone circuit", "Silverstone Circuit", "circuit"], 1, "Silverstone Circuit is a name, so the main words start with capitals."),
      ],
      2: [
        week9Multi("Which line writes the word I with a capital letter?", ["Then I filled the trough.", "Then i filled the trough.", "filled the trough i"], 0, "The word I is always a capital, even when it is not the first word."),
      ],
      3: [
        week9Multi("Which line uses capitals for the day names, and not for ordinary words?", ["On Monday and Tuesday the yard is busy.", "On monday and tuesday The Yard is busy.", "on Monday And tuesday the yard is busy"], 0, "Days take a capital. Ordinary words in the middle do not."),
      ]
    },
    "y-nouns": {
      1: [
        week9Multi("Which word is a noun in 'The saddle is dry'?", ["saddle", "is", "dry"], 0, "Saddle is a thing you can name. That is the noun."),
        week9Multi("Which of these words is a noun that you can touch?", ["Hay net", "Quietly", "And"], 0, "A hay net is a thing. Quietly tells how. And joins words."),
      ],
      2: [
        week9Multi("Which word in this short list is the proper noun?", ["george", "George", "driver"], 1, "George is a person's name, so it is a proper noun and takes a capital."),
      ],
      3: [
        week9Multi("Which sentence has a collective noun for a group of sheep?", ["The flock stood by the hedge.", "Stood quietly.", "Softly"], 0, "Flock names a group of sheep. A word for a group is a collective noun."),
      ]
    },
    "y-verbs": {
      1: [
        week9Multi("Which word is the verb in 'The pony trots'?", ["pony", "trots", "The"], 1, "Trots is the doing word. That is the verb."),
        week9Multi("Which of these words is a verb, meaning a doing word?", ["Jump", "Hay", "Helmet"], 0, "Jump is something a pony or a person can do. Hay and helmet are things."),
      ],
      2: [
        week9Multi("Which sentence uses the past tense for a yard job that is finished?", ["Bella filled the trough.", "Bella fills the trough.", "Bella filling"], 0, "Filled tells us the job is already done. That is the past tense."),
      ],
      3: [
        week9Multi("Which sentence about the kart uses a stronger verb instead of a weak one?", ["The kart skidded towards the kerb.", "The kart went towards the kerb.", "Kart kerb"], 0, "Skidded shows the reader what happened. Went is weaker."),
      ]
    },
    "y-adj": {
      1: [
        week9Multi("Which word describes the pony in 'a gentle pony'?", ["gentle", "a", "pony"], 0, "Gentle describes the pony. A describing word is an adjective."),
        week9Multi("Which of these words is an adjective, meaning a describing word?", ["Muddy", "Bucket", "Trot"], 0, "Muddy describes something. Bucket is a thing. Trot is a doing word."),
      ],
      2: [
        week9Multi("Which word tells you how small the poodle is?", ["A tiny poodle", "A poodle", "The poodle"], 0, "Tiny tells you the size. The other lines do not describe it."),
      ],
      3: [
        week9Multi("Which pair of adjectives is in a sensible order for a horse rug?", ["a thick blue rug", "a blue thick rug", "rug thick blue a"], 0, "Size usually comes before colour. A thick blue rug sounds natural."),
      ]
    },
    "y-join": {
      1: [
        week9Multi("Which sentence uses the word and to join two yard jobs?", ["George checked the tyres and shut the visor.", "George checked the tyres.", "Checked and"], 0, "And joins two jobs he did. Both parts belong in the same sentence."),
        week9Multi("Which word can join two ideas and show a difference?", ["but", "trough", "slowly"], 0, "But joins ideas and shows a difference. Trough is a thing. Slowly tells how."),
      ],
      2: [
        week9Multi("Which sentence gives a reason by using the word because?", ["Bella stayed out because the horse was resting.", "Bella stayed out.", "Because"], 0, "Because answers why. The horse was resting, so she waited."),
      ],
      3: [
        week9Multi("Which sentence uses the word when to say the moment something happened?", ["When the marshal waved, the karts rolled.", "The karts rolled.", "When"], 0, "When tells the reader the moment. The marshal waving is that moment."),
      ]
    },
    "y-spell": {
      1: [
        week9Multi("Pick the real spelling of the word they.", ["they", "thay", "thei"], 0, "They is the usual spelling for more than one person or thing."),
        week9Multi("Which spelling of school is the real word?", ["school", "scool", "schol"], 0, "The word school is spelled s-c-h-o-o-l."),
      ],
      2: [
        week9Multi("Which word means 'you are'?", ["you're", "your", "youre"], 0, "You're is short for you are. Your shows belonging, with no apostrophe."),
      ],
      3: [
        week9Multi("Which line uses the British spelling of both favourite and colour?", ["The favourite colour of the rug is navy.", "The favorite color of the rug is navy.", "favourite colour is"], 0, "In Britain we write favourite and colour."),
      ]
    },
    "y-read": {
      1: [
        week9Multi(
          "Where was the tennis ball?",
          ["By the gate", "In the trough", "On the Moon"],
          0,
          "The passage says the tennis ball was by the gate.",
          "Bella found the tennis ball by the gate after the poodle dropped it."
        ),
        week9Multi(
          "What was shut in this short passage?",
          ["The feed-room door", "The sky", "The verb"],
          0,
          "The passage says the feed-room door was shut.",
          "George noticed the feed-room door was shut and walked past."
        ),
      ],
      2: [
        week9Multi(
          "Why did Bella wait?",
          ["The horse was still drinking", "The yard wanted a story", "A comma fell off"],
          0,
          "The sentence gives the reason: the horse was still drinking.",
          "The horse was still drinking, so Bella waited and held the lead rope."
        ),
      ],
      3: [
        week9Multi(
          "What can you tell about the rider who walks the last few strides?",
          ["They are letting the pony cool down", "They have already won a race", "They are a kart"],
          0,
          "Walking the last strides means they want the pony to cool. That is a simple inference.",
          "After the trot, the rider walked the last few strides."
        ),
      ]
    },
    "y-sent": {
      1: [
        week9Multi("Which of these is a finished sentence about the trough?", ["The trough filled.", "The trough", "Filled slowly"], 0, "A sentence has a who or what, and a doing word, and it finishes."),
        week9Multi("Which line tells someone to do something with the hay net?", ["Hang up the hay net.", "The hay net is full.", "Is the hay net full?"], 0, "A command tells someone to do something. It can end with a full stop."),
      ],
      2: [
        week9Multi("Which line shows a strong feeling about a clean stable?", ["What a tidy stable!", "The stable was tidy.", "Was the stable tidy?"], 0, "An exclamation shows a strong feeling and ends with an exclamation mark."),
      ],
      3: [
        week9Multi("Which line joins two whole ideas about the water bucket?", ["The water bucket was empty and George refilled it.", "The water bucket.", "Refilled"], 0, "A compound sentence joins two clauses that could each stand alone."),
      ]
    }
  },
  science: {
    biology: {
      1: [
        week9Multi("Which one of these living things can grow?", ["A daisy", "A plastic cone", "A metal bit"], 0, "A daisy is a plant and can grow. A cone and a bit cannot."),
        week9Multi("Animals need food because they must…", ["eat it to stay alive", "are the same as stones", "stop needing water by rule"], 0, "Animals eat food. Plants make food with light. Both need to stay alive."),
      ],
      2: [
        week9Multi("Which body part helps a person breathe?", ["The lungs", "The hoof", "The mane"], 0, "The lungs take air in and out. That is their job."),
      ],
      3: [
        week9Multi("In a simple food chain, a herbivore eats…", ["plants", "only other animals as the only meal", "only soil"], 0, "A herbivore eats plants. A carnivore eats other animals."),
      ]
    },
    chemistry: {
      1: [
        week9Multi("A puddle left in a cold night can…", ["freeze into ice", "become a pony", "turn into a flag"], 0, "Cold can turn liquid water into solid ice. Warmth can melt it again."),
        week9Multi("Which material is a good choice for a dry feed sack?", ["Cloth that keeps damp out", "A paper tissue", "A biscuit"], 0, "A feed sack must keep damp out. Tissue goes soggy. The job picks the material."),
      ],
      2: [
        week9Multi("Chocolate left beside a warm stove will…", ["soften or melt", "become a metal", "freeze harder"], 0, "Warmth can soften a solid. Cooling can set it again."),
      ],
      3: [
        week9Multi("Salt stirred into a cup of warm water will…", ["dissolve, so you may not see the grains", "become a new animal", "turn the water into wood"], 0, "Salt dissolves. The salt is still there, even when you cannot see the grains."),
      ]
    },
    physics: {
      1: [
        week9Multi("A pull on a gate can make the gate…", ["swing towards you", "turn into a plant", "lose its need for a force"], 0, "A pull is a force. It can start something moving."),
        week9Multi("Which one of these actions is a push, not a pull?", ["Shoving a wheelbarrow away", "A habitat", "A comma"], 0, "A push moves something away from you. It is a force."),
      ],
      2: [
        week9Multi("The Moon looks bright in the night sky because it…", ["reflects the Sun's light", "eats hay like a pony", "is a type of verb"], 0, "The Moon does not make its own light. It reflects light from the Sun."),
      ],
      3: [
        week9Multi("A smoother surface under a sliding boot usually means…", ["less friction, so things slide further", "no gravity at all", "the object becomes a gas"], 0, "Smooth surfaces rub less. Less friction lets a thing slide further."),
      ]
    },
    method: {
      1: [
        week9Multi("In a fair test, you keep…", ["the other things the same", "every part changing at once", "the date on the page instead of the test"], 0, "If you change two things, you cannot tell which one mattered."),
        week9Multi("In a fair test, a result is…", ["what you measure after the test", "the guess you wrote first", "a type of saddle"], 0, "The prediction comes first. The result is what you then measure."),
      ],
      2: [
        week9Multi("You test which hay net holds more hay. What should stay the same?", ["The kind of hay, and how you fill each net", "The type of net, on purpose, as a second change", "The name of the test"], 0, "The nets can differ. The hay and the filling should be the same."),
      ],
      3: [
        week9Multi("If a measurement looks odd next to the others, you should…", ["measure again and keep every result", "hide the odd number", "change the prediction so it matches"], 0, "An odd number is a reason to check, not a reason to hide it."),
      ]
    },
    "y-alive": {
      1: [
        week9Multi("Which one does not need food or water?", ["A stone", "A beetle", "A daisy"], 0, "A stone does not need food or water. A beetle and a daisy are living."),
        week9Multi("You can sometimes spot living things because living things…", ["grow over time", "turn into flags", "stop needing water by rule"], 0, "Living things grow. That is one of the signs of life."),
      ],
      2: [
        week9Multi("A beetle counts as an invertebrate because it has…", ["no backbone", "a saddle", "a mane"], 0, "Invertebrates have no backbone. A robin does have a backbone."),
      ],
      3: [
        week9Multi("A frog grows through which order of stages?", ["Egg, then tadpole, then frog", "Only a helmet", "A pit stop"], 0, "The same animal, different stages. The egg comes before the tadpole."),
      ]
    },
    "y-plants": {
      1: [
        week9Multi("A plant's roots usually do which job?", ["take in water from the soil", "make the flower steer", "replace the Sun"], 0, "Roots take in water. The stem holds the plant up. Leaves catch the light."),
        week9Multi("Most plants need light because they…", ["use it to help make food", "are the same as stones", "stop needing water by rule"], 0, "The leaves catch the light that helps the plant make food."),
      ],
      2: [
        week9Multi("A seed left without water may…", ["not start growing", "grow without water by rule", "turn into a kart"], 0, "Many seeds need water and warmth before they germinate."),
      ],
      3: [
        week9Multi("Bees carrying pollen from flower to flower is part of…", ["how many plants make seeds", "a pit stop", "melting"], 0, "Pollination lets many plants make seeds. That is how they make the next plant."),
      ]
    },
    "y-body": {
      1: [
        week9Multi("Where in a person's body is the heart?", ["In the chest", "In a boot", "In a helmet"], 0, "The heart sits in the chest and pumps blood."),
        week9Multi("Bones are useful in the body because they…", ["hold the body up", "make food like a leaf", "replace water"], 0, "Bones make the skeleton. Muscles pull on them so you can move."),
      ],
      2: [
        week9Multi("The skull is useful because it…", ["protects the brain", "pumps blood on its own as the heart", "melts"], 0, "The skull is the bone around the brain. That is its job."),
      ],
      3: [
        week9Multi("The main job of the lungs is…", ["taking air in and out", "pumping blood as the heart", "making the skeleton green"], 0, "The lungs move air. The heart is a different job."),
      ]
    },
    "y-mats": {
      1: [
        week9Multi("Which material is good at keeping water out?", ["A rubber boot", "A sponge", "A paper towel"], 0, "Rubber keeps water out. A sponge soaks water up."),
        week9Multi("Wool is a good choice for a winter jumper because it…", ["helps keep you warm", "is a liquid you drink", "is invisible and also a gas"], 0, "The job needs something warm. Wool can do that."),
      ],
      2: [
        week9Multi("A material that can bend without snapping is…", ["flexible", "always magnetic", "a gas"], 0, "Flexible means it can bend. Rigid means it keeps its shape."),
      ],
      3: [
        week9Multi("A metal spoon in a hot drink feels hotter than a wooden spoon because metal…", ["lets heat through more easily", "is a liquid", "turns into ice"], 0, "Heat travels more easily through metal than through wood."),
      ]
    },
    "y-push": {
      1: [
        week9Multi("To stop a ball that is rolling you need…", ["a force", "a louder name", "no force at all"], 0, "A force can slow or stop something. A catch can be that force."),
        week9Multi("Two magnets can pull together towards each other when…", ["the ends that attract are facing", "they are made of paper", "you switch gravity off"], 0, "Some ends of magnets pull together. That pull is a force."),
      ],
      2: [
        week9Multi("A dropped apple falls because of…", ["gravity", "a comma", "a yellow flag"], 0, "Gravity pulls things towards the Earth. That is why the apple falls."),
      ],
      3: [
        week9Multi("On a rough yard, a sliding boot often stops sooner because…", ["friction is larger", "friction has been made smaller", "the yard means the same as ice"], 0, "A rough yard rubs more. More friction means the boot stops sooner."),
      ]
    },
    "y-home": {
      1: [
        week9Multi("A good habitat gives a living thing water, food and…", ["shelter", "a full stop", "a steering wheel"], 0, "A habitat is the place that supplies those needs, including shelter."),
        week9Multi("Which animal could use a garden pond as its habitat?", ["A frog", "A helmet", "A question mark"], 0, "Frogs can feed and shelter by a pond. A pond can be part of their habitat."),
      ],
      2: [
        week9Multi("In the chain leaves → caterpillar → bird, the bird eats the…", ["caterpillar", "leaves, as the only food", "arrow"], 0, "The arrow means 'is eaten by'. The caterpillar is eaten by the bird."),
      ],
      3: [
        week9Multi("A polar bear's thick fur is an adaptation because it…", ["helps it stay warm", "makes it photosynthesise", "replaces the need for a habitat"], 0, "An adaptation is a feature that helps something survive where it lives."),
      ]
    },
    "y-sky": {
      1: [
        week9Multi("Night comes after day because…", ["the Earth keeps spinning", "the Sun switches off at tea time", "a flag tells the sky"], 0, "The Earth turns. Your side faces the Sun, then faces away. That is day and night."),
        week9Multi("When the side of the Earth you live on faces away from the Sun, it is…", ["night", "always summer", "a new planet"], 0, "Facing away from the Sun is night. Facing the Sun is day."),
      ],
      2: [
        week9Multi("A year is about the time the Earth takes in order to…", ["go once around the Sun", "spin once", "fill a bucket"], 0, "One trip around the Sun is about a year. One spin is about a day."),
      ],
      3: [
        week9Multi("In the solar system we live in, the Sun is…", ["the star in the middle", "a moon of Earth", "a planet like Mars"], 0, "The Sun is the star. Earth is a planet that goes around it."),
      ]
    }
  },
  horses: {
    care: {
      1: [
        week9Multi("You walk up to a horse where they can see you because…", ["a surprise from behind can startle them", "horses only notice people at the heels", "a hidden approach is the same as a treat"], 0, "Horses like to see who is coming. Walk up where they can see you."),
        week9Multi("A horse that stamps and swishes hard at flies is…", ["still asking you to stay clear of the heels", "asking for a hug around the back legs", "ready for a child to climb on"], 0, "Stamping and swishing can be flies or a warning. Stay clear of the heels and fetch an adult."),
      ],
      2: [
        week9Multi("You notice a horse standing with a hanging head and not eating. You…", ["tell the person who knows that horse", "add a double feed to cheer them up", "ignore it until next week"], 0, "A change in eating can matter. The yard decides. You do not invent a treatment."),
      ],
      3: [
        week9Multi("A swollen horse leg is…", ["reported the same day", "walked off with a longer ride", "left until it matches a picture"], 0, "A swollen leg can need a grown-up. The yard or the vet decides the next step."),
      ]
    },
    water: {
      1: [
        week9Multi("A trough that is dirty at morning check is…", ["cleaned and refilled on that visit", "left until the evening", "tipped over the bed"], 0, "Water is a daily need. Dirty water still means you clean it and top it up."),
        week9Multi("A bucket with hay floating in it should be…", ["emptied and refilled", "used as a feed scoop", "thrown over the horse"], 0, "Hay in the water spoils the drink. Tip it, rinse if the yard says so, and refill."),
      ],
      2: [
        week9Multi("A frozen trough on a winter morning needs…", ["the ice checked so the horse can drink", "to be left, because ice is a drink", "a handful of feed on top"], 0, "Ice can stop them drinking. Break it if the yard says so, and look again later."),
      ],
      3: [
        week9Multi("A trough that keeps growing slime is…", ["cleaned, and an adult is told", "stirred and left", "a sign to add salt"], 0, "Slime is not the drink you want. Clean it, refill, and tell an adult if it keeps happening."),
      ]
    },
    feeding: {
      1: [
        week9Multi("You wait for the adult before you open a feed bin because…", ["the chart and the scoop belong to the yard", "every horse gets the biggest scoop", "bins are only for people to ignore"], 0, "The chart is the instruction. A guess can be too much."),
        week9Multi("You keep other horses away from a feed bucket so that…", ["the horse who owns that feed can eat it", "the bucket is a toy", "feeds mix on purpose"], 0, "A loose horse can steal a feed. Keep them apart while they eat."),
      ],
      2: [
        week9Multi("A hay net that smells musty is…", ["not hung", "shaken and used", "dried on a radiator"], 0, "Musty hay can make a horse cough. Tell someone and use the hay the yard chooses."),
      ],
      3: [
        week9Multi("A horse that drinks a lot and still looks dull may be…", ["unwell, so you tell an adult", "asking for a bigger scoop", "fine if you add sweets"], 0, "A change in drinking can be a sign. You do not invent a treat. You tell the yard."),
      ]
    },
    grooming: {
      1: [
        week9Multi("Mud on the body is brushed with…", ["a body brush, not the hoof pick", "a hoof pick used as a scraper on the skin", "the metal curry comb on the face"], 0, "The hoof pick is for the hoof. Skin needs a brush. The face stays on a soft cloth."),
        week9Multi("You walk around a horse by…", ["going the long way, where they can see you", "ducking under the belly", "squeezing between the hind legs"], 0, "Under the belly is not a path. Walk around where they can see you."),
      ],
      2: [
        week9Multi("A hoof with a stone wedged in it is…", ["shown to an adult", "painted over", "left as a grip"], 0, "A stone can bruise the hoof. An adult decides. You do not dig hard on your own."),
      ],
      3: [
        week9Multi("You find a sore patch under the saddle. You…", ["tell an adult before the saddle goes back on", "tighten the girth to hide it", "cover it with more mud"], 0, "A sore can mean the saddle does not fit. Riding over it can make it worse."),
      ]
    },
    stable: {
      1: [
        week9Multi("Before you step into a stable you…", ["speak, then wait a moment", "shout and rush in", "throw the bucket in first"], 0, "Speak, then enter. A horse standing at the door needs a moment."),
        week9Multi("Droppings left in the stable bed are…", ["skipped out", "left as a warm patch", "fed back to the horse"], 0, "A dirty bed is not a clean bed. Skip the droppings out."),
      ],
      2: [
        week9Multi("A cracked water pipe by the stable is…", ["reported before the floor floods", "a new window", "mended with baler twine by a child"], 0, "A leak can flood the bed. Tell an adult. Do not invent a repair."),
      ],
      3: [
        week9Multi("A shut stable with no open window can…", ["trap stale air, so the yard decides how the door stays", "replace water", "be piled over with bedding"], 0, "Horses need air. How the door and window stay is a yard choice."),
      ]
    },
    riding: {
      1: [
        week9Multi("In the saddle you keep your heels…", ["down, as you were taught", "up by the pony's shoulder", "kicking the whole way"], 0, "Heels down is the balanced place. An instructor watches the detail."),
        week9Multi("At halt the reins stay…", ["in your hands, as you were taught", "dropped on the neck", "tied to the fence"], 0, "You keep hold. Dropped reins are not a halt."),
      ],
      2: [
        week9Multi("To halt you…", ["sit tall and ask, as you were taught", "yank as hard as you can", "drop the reins and hope"], 0, "A halt is a quiet ask. A yank is not the lesson."),
      ],
      3: [
        week9Multi("In the school you pass another horse…", ["left to left, as the instructor said", "as close as the stirrups allow", "by cutting across the middle"], 0, "The instructor sets how you pass. Room is the rule."),
      ]
    },
    tack: {
      1: [
        week9Multi("The girth should be…", ["firm, not hanging loose, as an adult checks", "twisted into a rope", "left in the wheelbarrow"], 0, "A loose girth can let the saddle slip. An adult confirms the fit."),
        week9Multi("If you have been shown the noseband, you leave room so that…", ["the horse can still chew, as the adult showed", "no gap at all", "the whole hat fits under it"], 0, "Too tight is uncomfortable. An adult confirms the fit. The hat is a separate rule and it stays on."),
      ],
      2: [
        week9Multi("A bit that sits too high in the mouth is…", ["shown to an adult", "pulled tighter", "left because it looks smart"], 0, "A poor fit is uncomfortable. You do not tighten it. An adult adjusts it."),
      ],
      3: [
        week9Multi("A rein that is cracked near the buckle is…", ["shown to an adult before you mount", "fine if you walk gently", "a reason to leave the hat off"], 0, "A crack can snap. Do not mount on it. A hat is a separate rule and it stays on."),
      ]
    },
    history: {
      1: [
        week9Multi("A blacksmith's job with horses was often…", ["making and fitting shoes", "driving Formula 1 cars", "writing the feed chart in Latin only"], 0, "Shoes were made by a smith. A child does not shoe a horse."),
        week9Multi("A packhorse was used to…", ["carry loads on its back", "fly", "replace a tractor in a race"], 0, "Packhorses carried goods over hills. That is history, not a job for a child's pony."),
      ],
      2: [
        week9Multi("A canal boat, in some places, was pulled by…", ["a horse walking the towpath", "a kart engine", "a single flag"], 0, "Horses pulled some canal boats. The work was hard."),
      ],
      3: [
        week9Multi("A pit pony, in history, means a pony that…", ["worked underground in a mine", "flew as the first job", "drove tanks as the only job"], 0, "Pit ponies worked in mines. Remembering them is history, not a game."),
      ]
    },
    "h-lead": {
      1: [
        week9Multi("You walk beside a led horse…", ["at the shoulder, not in front of the chest", "right in front, so you get trodden on", "behind the heels"], 0, "The shoulder is the usual place. In front of the chest you can be walked into."),
        week9Multi("If the horse stops and will not walk on you…", ["ask again calmly, rather than dragging", "run ahead and laugh", "drop the rope and chase"], 0, "A stop is a moment to reset. Dragging makes it a fight."),
      ]
    },
    "h-field": {
      1: [
        week9Multi("You count the horses after you shut the gate because…", ["you need to know they are still in the field", "only if a grown-up is watching", "counting opens the latch"], 0, "A shut gate and a count go together. An open gate is how horses get onto the lane."),
        week9Multi("Running through a field of loose horses is…", ["a poor idea, because they may run too", "the safest path", "how you call them in"], 0, "Horses copy running. Walk, and keep a calm space."),
      ]
    },
    "h-rug": {
      1: [
        week9Multi("The chest straps on a rug are fastened so that…", ["the rug stays on when the horse moves", "the rug works undone", "the order does not matter"], 0, "The straps keep the front of the rug in place. Ask to be shown if you forget."),
        week9Multi("A rug that hangs down over the knees is…", ["too big, so you change it rather than tying it up with string", "a style", "a sign to add another rug on top"], 0, "A long rug can trip a horse. Tell an adult and use the size that fits."),
      ]
    }
  },
  f1: {
    "f-teams": {
      1: [
        week9Multi("In Formula 1, a mechanic is…", ["someone who works on the car", "the whole championship", "the person waving the flag"], 0, "A mechanic works on the car. The driver is the person in the seat."),
        week9Multi("In Formula 1, the race engineer is…", ["someone who talks to the driver about the car", "a flag colour", "a type of tyre"], 0, "The race engineer talks to the driver. The driver is still the person in the seat."),
      ],
      2: [
        week9Multi("The people in the garage can…", ["work on the car between sessions", "drive the car from the crowd", "change the flag colours mid-lap"], 0, "The garage is where the car is worked on. A child does not wander in."),
      ],
      3: [
        week9Multi("A reserve driver who only sits ready is…", ["not automatically in the race", "the race winner", "a marshal"], 0, "Sitting ready is not the same as starting the race. The race entry is a separate decision."),
      ]
    },
    "f-flags": {
      1: [
        week9Multi("A red flag shown in Formula 1 means…", ["the session stops", "you have won", "the track is clear to race on"], 0, "Red means stop. You slow down and follow the instruction."),
        week9Multi("When a green flag is waved in Formula 1, it often means…", ["the track is clear to go", "danger on the next bend", "one more racing lap at full speed after a finish"], 0, "Green is the all-clear. It is not a yellow flag."),
      ],
      2: [
        week9Multi("A blue flag, in the usual warning, can mean…", ["a faster car is coming up behind", "you have won the championship", "the pit lane is a picnic"], 0, "Blue warns that someone quicker is there. You do not weave."),
      ],
      3: [
        week9Multi("A black-and-white flag shown to one Formula 1 car can mean…", ["that driver is being warned", "that car set the fastest lap", "the whole field takes lunch"], 0, "It is aimed at one car. It is a warning, not a cheer."),
      ]
    },
    "f-pits": {
      1: [
        week9Multi("Formula 1 keeps people behind the pit wall so that…", ["they stay out of the way of moving cars", "the cars can fly", "the tyres become flags"], 0, "The wall is a safety line. It is not a suggestion to a child."),
        week9Multi("The crew waiting with tyres are ready because…", ["the stop is planned", "which horse to saddle", "the winner of next year"], 0, "The stop is decided. The crew does not invent it halfway round a bend."),
      ],
      2: [
        week9Multi("A stop for a new front wing is…", ["a plan the team makes", "a surprise the driver invents in the middle of a corner", "the same as a yellow flag"], 0, "The stop is decided. The driver does not invent it halfway round a bend."),
      ],
      3: [
        week9Multi("A car that is still jacked up must…", ["wait, and not be released", "count as a bonus", "leave if the lap was quick"], 0, "A car still on the jack is not ready. The release waits until the work is finished."),
      ]
    },
    "f-car": {
      1: [
        week9Multi("The halo on a Formula 1 car…", ["helps protect the driver's head", "is a flag", "comes off so a child can play with it"], 0, "The halo is a safety part. It is not a toy."),
        week9Multi("Formula 1 slick tyres have no grooves so they can…", ["grip a dry track", "work best in heavy rain", "replace the brakes"], 0, "Slicks are for a dry track. Wet-weather tyres have grooves."),
      ],
      2: [
        week9Multi("A rear wing on a Formula 1 car helps the car by…", ["pushing it down onto the track", "making it fly", "replacing the steering"], 0, "The wing is for downforce. More grip is the idea. It is not flight."),
      ],
      3: [
        week9Multi("If a front wing is broken, the driver usually…", ["pits or stops, rather than racing on a broken wing", "goes faster", "waves a chequered flag"], 0, "A broken wing can change how the car handles. Coming in is the sensible action."),
      ]
    },
    "f-history": {
      1: [
        week9Multi("Formula 1 races happen on…", ["closed circuits, not ordinary roads with shops", "horses", "go-kart tracks at a club as the only place"], 0, "Formula 1 uses closed circuits. A club kart track is a different sport."),
        week9Multi("On a circuit, a lap is…", ["one trip around, back to the line", "a trip to a different country", "a walk inside a stable"], 0, "You start at the line. One lap brings you back to it."),
      ],
      2: [
        week9Multi("In Formula 1, the championship is…", ["the whole set of races, not one afternoon", "a single lap only", "a type of flag"], 0, "Each grand prix is one round. The championship is the whole set of rounds."),
      ],
      3: [
        week9Multi("Which Formula 1 fact will still be true next year as well?", ["The first world championship season was 1950", "This weekend's tyre choice", "The name of next year's champion"], 0, "1950 stays true. A tyre choice is news, and news goes out of date."),
      ]
    },
    "f-sums": {
      1: [
        week9Typed("A story-lap is 64 seconds. Which is quicker, 64 seconds or 79 seconds?", "64", "Less time is faster. 64 is a shorter lap than 79."),
        week9Multi("Four equal story-laps of 25 seconds each take…", ["100 seconds", "25 seconds altogether", "29 seconds"], 0, "25 four times is 100. A real race has many more laps."),
      ],
      2: [
        week9Typed("A story-car loses 4 seconds a lap for 5 laps. How many seconds is that altogether?", "20", "4 × 5 = 20 seconds. A real gap depends on the cars and the track."),
      ],
      3: [
        week9Typed("A pit stop costs 20 seconds and the new tyres then save 4 seconds a lap. After 3 laps, how many seconds are still lost?", "8", "3 × 4 = 12 seconds saved. 20 − 12 = 8 still lost. This is a story sum, not a real stop."),
      ]
    }
  },
  horseworld: {
    "w-breeds": {
      1: [
        week9Multi("A horse, on the usual height rule used in Britain, measures…", ["over 14.2 hands", "always under 10 hands", "in racing laps"], 0, "Over 14.2 hands is the usual horse line. 14.2 and under is a pony. 14.2 means 14 hands and 2 inches, not a decimal."),
        week9Multi("A Shire is best described, as a breed, as…", ["a tall heavy horse", "a small pony like a Shetland", "a type of kart"], 0, "Shires are tall heavy horses. They are not Shetlands."),
      ],
      2: [
        week9Multi("A Welsh pony is often recognised as…", ["a riding pony, not a Shire", "a horse with no legs", "a Formula 1 car"], 0, "Welsh ponies are riding ponies. One pony is still an individual."),
      ],
      3: [
        week9Multi("A hand is 4 inches. 12 hands, with no extra inches, is…", ["48 inches", "12 inches", "12.2 inches"], 0, "12 × 4 = 48 inches. 12.2 would be 12 hands and 2 extra inches, and it is not a decimal."),
      ]
    },
    "w-gaits": {
      1: [
        week9Multi("The trot, compared with the walk as a gait, is…", ["quicker, and it is two beats", "slower than halt", "a jump"], 0, "Trot is quicker than walk and has two beats. Walk is the slow four-beat gait."),
        week9Multi("The sound of a horse at trot is…", ["two beats", "one long whistle", "a car horn"], 0, "The feet land in pairs. That gives trot its two beats."),
      ],
      2: [
        week9Multi("The gallop, as a gait, is…", ["faster than canter", "the same as halt", "a four-beat walk"], 0, "Gallop is the fastest gait. Canter is slower, with a leading leg."),
      ],
      3: [
        week9Multi("A halt, once it is taught, is…", ["the horse standing still on all four feet", "the horse falling", "a flag"], 0, "Halt means still. It is a lesson, not an accident you ignore."),
      ]
    },
    "w-famous": {
      1: [
        week9Multi("The Derby, run at Epsom, is a race…", ["for horses, on the flat", "for Formula 1 cars", "inside a stable"], 0, "It is a famous flat race at Epsom. It is not a motor race."),
        week9Multi("Red Rum's Grand National wins are remembered because…", ["he won it three times", "he won last weekend only", "he won a motor race in 1950"], 0, "Three wins: 1973, 1974 and 1977. That history does not change."),
      ],
      2: [
        week9Multi("Dressage, ridden in the arena, is a sport of…", ["set movements, marked by judges", "who writes the longest sentence", "the loudest pony"], 0, "Dressage is judged movements. It is not a flat race."),
      ],
      3: [
        week9Multi("Showjumping faults often come from…", ["poles down, and refusals", "only a spelling test", "a motor race and a pit stop"], 0, "Poles down and refusals cost faults. Time can matter too."),
      ]
    },
    "w-rules": {
      1: [
        week9Multi("You do not feed a horse through a fence because…", ["they may bite, and you cannot see the whole horse", "it is the safest path", "fences are handles"], 0, "A fence is not a feeding place. The yard decides who feeds."),
        week9Multi("A hard hat, if your lesson uses one, is…", ["on before you mount", "optional once you can trot", "a replacement for boots"], 0, "The hat is kit for the lesson. Boots are separate and they still go on if the lesson uses them."),
      ],
      2: [
        week9Multi("In a dressage test, leaving the arena usually means…", ["the test is over, or you are eliminated", "a bonus", "the round is deleted from history"], 0, "The arena is the place for the test. Leaving it is not a bonus."),
      ],
      3: [
        week9Multi("A loose horse in the yard is…", ["a moment to stand still and call an adult", "a reason to chase it down the lane", "a type of feed"], 0, "Chasing can send a horse further. An adult takes charge."),
      ]
    },
    "w-move": {
      1: [
        week9Multi("In Britain, when people talk about a horse, the near side means…", ["the left side", "the right side", "the ears"], 0, "Near is left. Off is right. You still approach where the horse can see you."),
        week9Multi("A horse hears a sudden shout, so a loud voice…", ["can startle them", "is the same as a quiet word at the shoulder", "is how you lead"], 0, "A quiet voice is kinder. A shout can send a horse forward."),
      ],
      2: [
        week9Multi("A raised head and wide eyes, together, can mean…", ["the horse is worried", "come closer for a hug at the heels", "offer a treat under the belly"], 0, "Wide eyes can be worry. Give space. Heels and the belly are not places for a treat."),
      ],
      3: [
        week9Multi("A horse that turns and runs from a flapping bag is showing…", ["a flight reaction", "a reading habit", "a wish to discuss the bag"], 0, "Flight is the prey-animal habit. A still bag and a quiet handler give them less to flee from."),
      ]
    },
    "w-sums": {
      1: [
        week9Typed("If a hand is 4 inches, how many inches are in 5 hands?", "20", "A hand is 4 inches. Five hands are 20 inches."),
        week9Multi("8 hands, with no extra inches, is…", ["32 inches", "8 inches", "8.2 inches"], 0, "8 × 4 = 32 inches. 8.2 would be 8 hands and 2 extra inches, and it is not a decimal."),
      ],
      2: [
        week9Typed("A pony of 13 hands, with no extra inches, is how many inches tall? A hand is 4 inches.", "52", "A hand is 4 inches, so 13 hands is 52 inches."),
      ],
      3: [
        week9Typed("14 hands is 56 inches. How many inches is 56 + 3?", "59", "56 and 3 more is 59 inches. 14 hands and 3 extra inches is 59 inches."),
      ]
    }
  }
};

const WEEK9_KART = {
  safety: {
    1: [
      week9Row("You put the helmet on…", ["before you sit in the kart", "after the first corner", "only if it looks tidy"], 0, "The helmet is on before you roll. The strap is done up too.", 2),
      week9Row("You stay seated in the kart…", ["until a marshal says you may get out", "so you can touch the tyres", "when you want to point at a friend"], 0, "Seated means seated. A moving kart is not a place to climb out.", 3),
    ],
    2: [
      week9Row("A kart stopped ahead of you is a reason to…", ["slow and leave room", "dive past while it is sideways", "close your eyes"], 0, "A stopped kart needs space. You do not fill that space.", 3),
    ],
    3: [
      week9Row("If the throttle sticks, you…", ["stay in the seat, hands in, and wait", "climb onto the engine cover", "undo the strap to look braver"], 0, "Other karts are coming. A still, predictable you is the safe you.", 4),
    ]
  },
  kit: {
    1: [
      week9Row("Gloves stay on so that…", ["your hands keep a grip", "they can flap in the wheels", "you can leave them in the pits"], 0, "Gloves help you hold the wheel. Bare hands can slip.", 2),
      week9Row("A scarf is left off so that…", ["it cannot catch", "it looks faster", "the helmet can be left off"], 0, "Loose cloth can catch. Leave it off. The helmet still goes on.", 3),
    ],
    2: [
      week9Row("A visor fogged so you cannot see the corner is…", ["a reason to stop or clear it", "cleared by going faster", "a new racing line"], 0, "Seeing is the rule. A fogged visor that hides the corner is not a joke.", 3),
    ],
    3: [
      week9Row("A suit that is torn at the knee is…", ["reported before you drive", "a reason to drive in shorts", "fine if you press harder"], 0, "A torn suit is not the kit you were shown. Tell an adult.", 4),
    ]
  },
  kart: {
    1: [
      week9Row("The seat holds you…", ["in the kart, with the belts or the fit you were shown", "on the rear bumper", "on the flag"], 0, "You sit in the seat. That is how you stay with the kart.", 2),
      week9Row("You do not touch a spinning wheel because…", ["it can catch a hand", "it is a seat", "marshals like fingerprints"], 0, "A spinning wheel can catch. Look, do not grab.", 3),
    ],
    2: [
      week9Row("On a kart, a bumper is there so that…", ["a knock is less likely to hurt the kart", "the bumper looks pretty", "you can rest a hand on it"], 0, "A bumper takes a knock. It is not a handhold.", 3),
    ],
    3: [
      week9Row("A kart that smells of fuel is…", ["reported, not driven as if nothing happened", "your new style", "fixed by leaning out"], 0, "A fuel smell can mean a leak. Tell the pit. Do not ignore it.", 4),
    ]
  },
  pedals: {
    1: [
      week9Row("On most karts you will meet at a club, the left pedal is…", ["the brake", "the radio", "a footrest you ignore"], 0, "Left is usually the brake. The briefing confirms it before you roll.", 2),
      week9Row("You lift off the go pedal…", ["before the corner, as you were shown", "in the middle of the turn at full lock", "never"], 0, "Lifting off is part of slowing. The corner is for turning.", 3),
    ],
    2: [
      week9Row("Stamping on the brake in a straight line is…", ["how you slow, as you were shown", "how you steer", "what a green flag asks"], 0, "The brake is for slowing. The wheel is for steering.", 3),
    ],
    3: [
      week9Row("A go pedal that sticks down is…", ["a reason to come in and tell a marshal", "a reason to go faster", "normal if you ignore it"], 0, "A stuck pedal may not let you slow. Come in. Do not hope.", 4),
    ]
  },
  marshal: {
    1: [
      week9Row("A marshal's whistle is…", ["an instruction to look", "a wave hello you can ignore", "the start of a race you invent"], 0, "A whistle means look and obey. It is not a greeting.", 2),
      week9Row("You look at a marshal…", ["when they signal, as the briefing said", "by shouting across the track", "by climbing out"], 0, "Eyes on the marshal show you heard. Shouting and climbing wait.", 3),
    ],
    2: [
      week9Row("Waving back at a marshal on a live track is…", ["not the moment", "how points are scored", "what a yellow flag asks"], 0, "The live track is for driving the instruction. The wave can wait.", 3),
    ],
    3: [
      week9Row("If a marshal holds you at the pit exit, you…", ["wait", "take one more racing lap", "stop on the racing line"], 0, "Held means wait. The racing line is not a parking place.", 4),
    ]
  },
  flags: {
    1: [
      week9Row("A chequered flag waved at a kart track means…", ["the session is finished", "full speed, the corner is a game", "you have won the championship"], 0, "Chequered is the finish of the session. You slow and come in.", 2),
      week9Row("A yellow flag waved at a kart track means…", ["danger, so slow down", "the session is finished", "you may overtake at once"], 0, "Yellow is caution. You slow down. You do not overtake.", 3),
    ],
    2: [
      week9Row("A green flag waved at a kart track means…", ["you may go, as the briefing explained", "the session stops", "the winner's colour only"], 0, "Green is the all-clear to go. It is not a red flag.", 3),
    ],
    3: [
      week9Row("A red flag waved at a kart track means…", ["the session stops, and you follow the marshal", "you must block the kart behind", "the pit lane is shut forever"], 0, "Red means stop. You slow and follow the instruction.", 4),
    ]
  },
  driving: {
    1: [
      week9Row("When you drive a kart you sit…", ["back in the seat, as you were shown", "on the edge, looking at your boots", "twisted towards the crowd"], 0, "The seat is the place. Looking through the corner comes next.", 2),
      week9Row("Your feet stay on the pedals…", ["unless you were shown otherwise", "so one foot can wave", "only on the straight at full speed, then you lift both"], 0, "Feet on the pedals is the usual hold. Waving waits until you are out of the kart.", 3),
    ],
    2: [
      week9Row("Resting a foot on the floor, off the pedal, is…", ["a way to miss the brake", "how you steer", "what the briefing asks"], 0, "A foot off the pedal can miss the brake. Keep the feet where they belong.", 3),
    ],
    3: [
      week9Row("A kart that hops on a bump is a reason to…", ["hold the wheel steady, not to yank it", "add a sudden yank", "stand up"], 0, "A bump wants a calm hand. A yank makes it worse.", 4),
    ]
  },
  corners: {
    1: [
      week9Row("You look through the corner…", ["before you turn, not after you have already arrived", "at full speed, then brake", "on the grass"], 0, "Eyes first, then the wheel. That is the usual order.", 2),
      week9Row("The inside of a kart-track corner, if you were shown that line, is…", ["a place you use as taught", "a shortcut across the grass", "a place to stop"], 0, "The line is what the briefing showed. The grass is not the track.", 3),
    ],
    2: [
      week9Row("Using the grass to miss a corner is…", ["off the track", "the racing line", "what a green flag means"], 0, "The track is the tarmac. The grass is off.", 3),
    ],
    3: [
      week9Row("A kart alongside you needs…", ["room, without squeezing", "to touch the whole way", "one of you to use the grass"], 0, "Room is the rule. You do not squeeze someone off.", 4),
    ]
  },
  pits: {
    1: [
      week9Row("In the pit lane you walk…", ["on the side the briefing showed", "on the racing line", "in the middle of the exit"], 0, "The side is the place. The exit is for karts that have been sent.", 2),
      week9Row("Shouting in the pit lane is…", ["how people miss a marshal", "the quick way to the kart", "what a marshal wants"], 0, "You listen. A pit lane has karts and tools.", 3),
    ],
    2: [
      week9Row("A fuel can left on the ground is…", ["a hazard, so you tell an adult", "a new kerb", "fine if you kick it aside"], 0, "Fuel is not yours to kick. Tell the person whose pit it is.", 3),
    ],
    3: [
      week9Row("You leave the pits…", ["only when a marshal has sent you", "when you feel ready", "if the gap looks small"], 0, "The marshal releases you. A feeling is not a release.", 4),
    ]
  },
  racing: {
    1: [
      week9Row("The finish is when…", ["the chequered flag or the marshal says so", "you feel ready", "the kart in front moves a centimetre"], 0, "The signal ends the session. Stopping early on the track is not the finish.", 2),
      week9Row("You keep your visor down…", ["while the kart is moving, as you were shown", "only in the paddock", "with your visor up"], 0, "The visor is for the moving kart. A cross mood is not a plan.", 3),
    ],
    2: [
      week9Row("A gap that is opening is…", ["not automatically a pass you force", "always a pass", "a reason to shut your eyes"], 0, "An opening gap can close again. You pass when there is room.", 3),
    ],
    3: [
      week9Row("Letting a faster kart past, on a first season, is…", ["a fair thing to do", "a failure", "not worth mentioning"], 0, "Room is the aim while you learn. Fast can come after clean.", 4),
    ]
  },
  line: {
    1: [
      week9Row("The white lines mark…", ["the edge of the track", "the grass and the gravel", "wherever the kart fits"], 0, "Inside the lines is the track. Outside is off.", 2),
      week9Row("A gravel trap is…", ["not a shortcut you ride for the whole corner", "the racing line for every lap", "a place to stop"], 0, "Gravel is off the track. It is not a new road.", 3),
    ],
    2: [
      week9Row("Two wheels over the white line can mean…", ["you are off the track, if the briefing said so", "a bonus", "the same as a pit stop"], 0, "The briefing sets the rule. Wheels out can be off.", 3),
    ],
    3: [
      week9Row("When you rejoin the kart track after a spin you…", ["wait for a gap, rather than darting across someone's nose", "aim at the nearest kart", "stay on the grass for the rest of the lap"], 0, "Rejoining is a merge. You wait for space.", 4),
    ]
  },
  respect: {
    1: [
      week9Row("At the end of a kart session you…", ["hand the kart back as the club does", "leave the kart on the track", "blame the pedals out loud"], 0, "People lent you the kart. Handing it back is part of the day.", 2),
      week9Row("Pointing at someone after a bump is…", ["unkind", "part of the points", "what a yellow flag asks"], 0, "A bump is a lesson. It is not a joke for the pit lane.", 3),
    ],
    2: [
      week9Row("When a slower kart is ahead you…", ["wait for a fair gap", "crowd them onto the grass", "brake-test them after"], 0, "A pass needs space. Crowding is not a pass.", 3),
    ],
    3: [
      week9Row("A photo of someone's spin, posted for a laugh, is…", ["unkind", "part of the club notes", "what the briefing asks"], 0, "A spin is a lesson, not content. You do not share it for a laugh.", 4),
    ]
  },
  "k-brief": {
    1: [
      week9Row("You listen at the briefing…", ["until the marshal has finished", "halfway through, and guess the rest", "after the session has started"], 0, "The flags and the stopping places are in the briefing. You need the whole thing.", 2),
      week9Row("Talking to a friend during the briefing is…", ["left until afterwards, so you hear the flags", "a good notepad if you film the marshal", "how you learn the track"], 0, "Eyes and ears are on the marshal. The chat waits.", 2),
    ]
  },
  "k-rain": {
    1: [
      week9Row("On a kart track, puddles in the wet are often…", ["places to treat with care", "the grippiest place", "a reason to brake later"], 0, "Water can hide grip. Treat puddles with care.", 2),
      week9Row("In the rain you brake…", ["earlier than on a dry track", "later, to stay brave", "on the grass"], 0, "Less grip means earlier braking. The gap is part of the lap.", 2),
    ]
  },
  "k-cheer": {
    1: [
      week9Row("At a kart track you stand…", ["where the track has marked a viewing place", "the pit exit", "the kerb"], 0, "The viewing place is the line. The exit and the kerb are not spectator places.", 2),
      week9Row("Climbing the fence to see a kart is…", ["not allowed", "how you congratulate a driver", "what the briefing asks of visitors"], 0, "A kart can move. You stay the safe side of the fence.", 2),
    ]
  }
};

const WEEK9_INVEST = {
  compound: {
    1: [
      week9Row("£3 put in a story pot, then £3 the next week, with nothing taken out, is…", ["£6", "£3", "£0"], 0, "3 and 3 make 6. This is a story pot, not a promise about a real bank.", 2),
      week9Row("Coins you take out to buy a comic are…", ["no longer in the pot", "still in the pot as well", "turned into flags"], 0, "The pot only keeps what you leave in it.", 3),
    ],
    2: [
      week9Row("A story pot of £20 that gains £2, which you then leave in the pot, can next gain on…", ["£22", "only the original £20, by a rule that ignores the £2", "nothing, because gains are deleted"], 0, "The new total is what sits there. That is the snowball idea. It is not a promise.", 3),
    ],
    3: [
      week9Row("Spending the gain every time means the snowball…", ["stays small", "must grow faster", "becomes a promise"], 0, "The gain has to stay if you want growth on growth. Nothing here promises a profit.", 4),
    ]
  },
  spend: {
    1: [
      week9Row("A packed lunch you need at school is…", ["a need", "a want you can skip if a toy is nicer", "interest"], 0, "Food at school is a need. The toy can wait.", 2),
      week9Row("Money already promised for new school shoes stays…", ["with those shoes", "in a story about coins", "in a stranger's message"], 0, "Shoes have a date. They are not the long pot.", 3),
    ],
    2: [
      week9Row("Buying the last one on the shelf because a sign says so is…", ["a hurry, not a plan", "always a need", "interest"], 0, "A plan was written before the shop. The sign by the till is not the plan.", 3),
    ],
    3: [
      week9Row("A want you still like after a whole week of waiting is…", ["a fairer choice than one you grabbed", "a rule that you must buy it", "interest"], 0, "The week was a test. You can still say yes, or you can still say no.", 4),
    ]
  },
  twenty: {
    1: [
      week9Row("If you have £10 of pocket money and you set aside the 20% idea, you set aside…", ["£2", "£10", "20 pence"], 0, "A fifth of £10 is £2. The other £8 still has jobs. A parent chooses the real amount.", 2),
      week9Row("In this pocket-money saving lesson, the slice you set aside is…", ["kept, and the rest still has jobs", "every coin you have", "a tax you invent"], 0, "Saving is a slice. The rest still pays for the things you planned.", 3),
    ],
    2: [
      week9Row("A week you can set aside only a little, you…", ["leave the old pot alone", "empty the pot to make the number look right", "skip the note"], 0, "A small week is a small week. The old savings stay.", 3),
    ],
    3: [
      week9Row("£1 out of every £5 of birthday money, in this lesson, is…", ["the same idea as a fifth", "the whole £5", "a fine"], 0, "£1 is a fifth of £5. The lesson calls that 20%. A parent chooses the real amount.", 4),
    ]
  },
  time: {
    1: [
      week9Row("A money pot you will not need until next summer has…", ["more weeks to sit than a pot for tomorrow", "less time than a day", "no calendar"], 0, "The date chooses the pot. Tomorrow's money stays easy to reach.", 2),
      week9Row("Opening the jar every hour does not…", ["add pounds by itself", "tell you what is in the pot", "count as leaving it alone"], 0, "Looking is not the same as adding. Growth, when it happens, takes time.", 3),
    ],
    2: [
      week9Row("A savings goal that is months away can sit in…", ["a pot you do not need for this week's bus fare", "the envelope for tomorrow's fare", "a stranger's link"], 0, "Near money and far money have different homes.", 3),
    ],
    3: [
      week9Row("Small adds, left for a long time, are…", ["the lesson, not a promise of profit", "a rule that the number only rises", "a rule that children must buy shares"], 0, "The habit is the lesson. Nothing here promises a profit.", 4),
    ]
  },
  metals: {
    1: [
      week9Row("In this pocket-money story, a silver coin is…", ["a thing you can hold, whose price can still fall", "a guarantee of more coins", "a flag"], 0, "Metal is a thing. The price in pounds can fall. A parent holds any real coin.", 2),
      week9Row("Gold in one month, and gold in the next, can…", ["rise and then fall", "only rise, by a rule", "turn into interest"], 0, "The price can move both ways. It does not have to rise.", 3),
    ],
    2: [
      week9Row("A shiny metal coin is not…", ["a promise that the price will rise", "a thing you can look at", "something to ask a parent about"], 0, "Shiny is the look. The price is what someone will pay later.", 3),
    ],
    3: [
      week9Row("A story pot that is mostly cash, with only a little metal, means…", ["a fall in the metal price hurts a small slice", "the metal cannot fall", "the cash turns into coins overnight"], 0, "The mix is the point. One price does not own the whole pot.", 4),
    ]
  },
  bitcoin: {
    1: [
      week9Row("A price that can jump and then drop is…", ["a poor home for the coat you need in May", "the same as coins in a jar", "interest"], 0, "The coat has a date. A wild price does not care about the date.", 2),
      week9Row("This internet-money lesson still does not ask a child to…", ["open an account", "learn that prices can crash", "tell a parent"], 0, "The idea is the lesson. An account is not a homework task.", 3),
    ],
    2: [
      week9Row("A video of someone who got rich is…", ["not a plan for your pocket money", "a rule for next year", "the 20% slice"], 0, "One video is not a forecast. It can be followed by a fall.", 3),
    ],
    3: [
      week9Row("A message that says a grown-up must send a code to unlock a prize is…", ["shown to a parent, and not sent", "sent quickly so the prize does not vanish", "interest arriving"], 0, "A prize that needs a code is a common trick. Do not send it. Fetch a grown-up.", 4),
    ]
  },
  etf: {
    1: [
      week9Row("Twenty shops in one bag means…", ["one quiet shop does not delete the other nineteen", "the whole bag is deleted", "the bag cannot fall"], 0, "The mix is the idea. One quiet shop is not the whole bag. The bag can still fall.", 2),
      week9Row("An advert that says a bag of shops 'cannot fall' is still…", ["not a lesson you trust", "a rule of maths", "the same as reading the list"], 0, "No honest bag can promise it cannot fall.", 3),
    ],
    2: [
      week9Row("The list of what is inside the bag of shops matters more than…", ["the colour of the advert", "a parent's question", "the fee"], 0, "The colour is not the contents. The list is. A parent still decides.", 3),
    ],
    3: [
      week9Row("The price of a wide bag of shops can fall even when…", ["you left it alone", "you did the habit", "you read the list"], 0, "A habit is not a shield. Markets wobble. The habit is still the lesson.", 4),
    ]
  },
  stocks: {
    1: [
      week9Row("A share, in this pocket-money story, is…", ["a slice of one business, not the shop's door", "the shop's door key", "a gold coin"], 0, "A share is a slice of the business. It is not the door.", 2),
      week9Row("If that one shop has a quiet year, in this story the slice can…", ["stay still or fall", "only rise", "turn into a bag of many shops by itself"], 0, "One business is one story. A quiet year can leave the slice smaller.", 3),
    ],
    2: [
      week9Row("One shop can have a bad year. A bag of many shops…", ["does not fail for that same single reason", "must fail too", "is a promise"], 0, "A wider story can fall too. It does not end because one shop does.", 3),
    ],
    3: [
      week9Row("A child does not buy a share just because a video said a shop was 'the one' …", ["a parent would have to decide, and a video is not a plan", "the lesson says to", "videos are the same as a bank"], 0, "A video's excitement is not an instruction.", 4),
    ]
  },
  risk: {
    1: [
      week9Row("Money for a school trip belongs in…", ["a calm place you can reach", "a pot that might fall by half", "a stranger's link"], 0, "A trip is a need with a date. The wobbly pot is a poor home for it.", 2),
      week9Row("In this money lesson, 'it might rise' does not mean…", ["it must rise", "the number of pounds can change", "a parent can ask a question"], 0, "Might is not a promise. The number is not fixed.", 3),
    ],
    2: [
      week9Row("A story that can rise a lot and can also fall a lot is…", ["a wild one", "a calm cash pot", "a free gift"], 0, "The wild ones swing both ways. That is the trade.", 3),
    ],
    3: [
      week9Row("You do not put the money for a booked lesson in a wild pot because…", ["the lesson has a date, and the pot might be smaller that day", "booked lessons are an investment", "a fall is illegal"], 0, "The lesson is a need. Needs stay out of the wobbly pot.", 4),
    ]
  },
  mix: {
    1: [
      week9Row("A story pot split between cash and one bag of shops means…", ["the cash is still there if the bag falls", "both parts are the same thing", "the cash becomes a share overnight"], 0, "The calm part does not vanish with the bag. That is why a mix is softer.", 2),
      week9Row("Putting every pound in the shop that rose last week means…", ["that shop decides the whole story", "you are safer", "the pot cannot fall"], 0, "One basket is one risk. Last week is not a promise.", 3),
    ],
    2: [
      week9Row("If the wobbly part falls and the cash part does not, the whole pot…", ["falls by less than the wobbly part", "must fall by the same amount", "is deleted"], 0, "The cash is still there. That is why a mix is a softer landing.", 3),
    ],
    3: [
      week9Row("Rewriting the mix because of one exciting day is…", ["letting a noisy day write the plan", "the calm plan", "free"], 0, "The mix was chosen on a quiet day. One exciting day is not that day.", 4),
    ]
  },
  fees: {
    1: [
      week9Row("A charge taken once a year for looking after a pot is…", ["a fee", "interest arriving", "a badge"], 0, "A fee leaves the pot. It is not growth.", 2),
      week9Row("In this story, a fee of £2 on a £20 pot is…", ["a tenth of that pot", "nothing", "interest of £2"], 0, "£2 is 10p in every pound of that pot. You can see it without a formula.", 3),
    ],
    2: [
      week9Row("Two bags that hold the same shops, where one bag charges more each year, are…", ["not the same deal", "identical", "a promise the dearer one grows faster"], 0, "The shops may match. The charge does not. The dearer bag keeps less.", 3),
    ],
    3: [
      week9Row("Asking a parent 'what does this cost each year?' is…", ["a useful question for a parent", "rude", "the same as picking a winner"], 0, "The cost can be known. The future price cannot.", 4),
    ]
  },
  patience: {
    1: [
      week9Row("The plan you wrote before a busy week is for…", ["the busy week", "throwing away", "a stranger in a link"], 0, "You wrote it so a busy week would not write a new plan. Read it first.", 2),
      week9Row("These pocket-money lessons still do not…", ["tell a child to buy a named shop", "explain that prices can fall", "mention fees"], 0, "Ideas only. A parent decides about real money.", 3),
    ],
    2: [
      week9Row("A quiet month followed by a noisy month is…", ["two months, not a ruined plan", "proof the habit was wrong", "the same as spending the pot"], 0, "The plan expected a noisy month. One noisy month is not the whole story.", 3),
    ],
    3: [
      week9Row("Changing the long money pot because a friend was excited…", ["lets the friend write the plan", "is required by this lesson", "removes fees"], 0, "A friend is allowed. They are not an instruction. A parent decides.", 4),
    ]
  },
  "i-need": {
    1: [
      week9Row("School shoes that no longer fit, and a sticker album, are…", ["a need and a want", "both needs", "both savings"], 0, "Shoes you can wear to school are a need. The album can wait.", 2),
      week9Row("The money for a club that is already booked stays…", ["with that club", "in a story about coins", "in a link a stranger sent"], 0, "A booking has a date. It is not the long pot.", 2),
    ]
  },
  "i-wait": {
    1: [
      week9Row("Waiting until tomorrow before a want means…", ["you can see if you still want it", "the shop must reserve it", "you have broken a rule"], 0, "A day is a fair test. You can still say yes afterwards.", 2),
      week9Row("A shop sign that says 'today only' is…", ["the shop hurrying you", "an order", "a bank"], 0, "Hurry is a selling trick. You can still ask and wait.", 2),
    ]
  },
  "i-ask": {
    1: [
      week9Row("A message that says you have won a prize, and asks for a parent's card, is…", ["shown to a parent, and not filled in", "filled in, to be polite", "interest"], 0, "A prize that needs a card is a common trick. Do not type the number.", 2),
      week9Row("A PIN for a grown-up's bank is…", ["not yours to say out loud", "a handy thing to tell a friend", "the same as pocket money"], 0, "The PIN is not yours. You do not say it, and you do not type it.", 2),
    ]
  }
};

function installWeek9() {
  if (installWeek9.done) return;
  installWeek9.done = true;

  function pushRows(bank, skill, stage, rows) {
    if (!bank[skill]) bank[skill] = {};
    if (!Array.isArray(bank[skill][stage])) bank[skill][stage] = [];
    const have = new Set(bank[skill][stage].map((row) => String(row[0] || "").trim().toLowerCase()));
    rows.forEach((row) => {
      const key = String(row[0] || "").trim().toLowerCase();
      if (!key || have.has(key)) return;
      bank[skill][stage].push(row);
      have.add(key);
    });
  }

  if (typeof GEORGE_KART_BANK !== "undefined") {
    Object.keys(WEEK9_KART).forEach((skill) => {
      if (!GEORGE_KART_BANK[skill]) return;
      Object.keys(WEEK9_KART[skill]).forEach((stage) => {
        pushRows(GEORGE_KART_BANK, skill, Number(stage), WEEK9_KART[skill][stage]);
      });
    });
  }
  if (typeof GEORGE_INVEST_BANK !== "undefined") {
    Object.keys(WEEK9_INVEST).forEach((skill) => {
      if (!GEORGE_INVEST_BANK[skill]) return;
      Object.keys(WEEK9_INVEST[skill]).forEach((stage) => {
        pushRows(GEORGE_INVEST_BANK, skill, Number(stage), WEEK9_INVEST[skill][stage]);
      });
    });
  }
  if (typeof installGeorgeBanks === "function") installGeorgeBanks();

  function pushModuleQuestions(subject, skill, stage, items) {
    if (typeof getTeachModule !== "function") return;
    const mod = getTeachModule(subject, skill, Number(stage), null);
    if (!mod) return;
    if (!Array.isArray(mod.practice)) mod.practice = [];
    const have = new Set(mod.practice.map((q) => String((q && q.q) || "").trim().toLowerCase()));
    const ramp = Number(stage) <= 1 ? 1 : 2;
    items.forEach((q) => {
      const key = String(q.q || "").trim().toLowerCase();
      if (!key || have.has(key)) return;
      if (q && q.week === 9 && typeof q.ramp !== "number") q.ramp = ramp;
      mod.practice.push(q);
      have.add(key);
    });
  }

  Object.keys(WEEK9_CORE).forEach((subject) => {
    Object.keys(WEEK9_CORE[subject]).forEach((skill) => {
      Object.keys(WEEK9_CORE[subject][skill]).forEach((stage) => {
        pushModuleQuestions(subject, skill, stage, WEEK9_CORE[subject][skill][stage]);
      });
    });
  });

  ["k-brief", "k-rain", "k-cheer"].forEach((skill) => {
    const pack = WEEK9_KART[skill] && WEEK9_KART[skill][1];
    if (!pack) return;
    pushModuleQuestions(
      "karting",
      skill,
      1,
      pack.map((row) => week9Multi(row[0], row[1], row[2], row[3]))
    );
  });
  ["i-need", "i-wait", "i-ask"].forEach((skill) => {
    const pack = WEEK9_INVEST[skill] && WEEK9_INVEST[skill][1];
    if (!pack) return;
    pushModuleQuestions(
      "investing",
      skill,
      1,
      pack.map((row) => week9Multi(row[0], row[1], row[2], row[3]))
    );
  });
}

installWeek9();

