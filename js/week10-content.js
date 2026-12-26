/**
 * Week of 26 December 2026 — fresh questions.
 * First steps stays easy. Intermediate is one step up.
 * Secure is still primary school: no letters standing for numbers,
 * and no secondary-school science.
 * Nothing here repeats a question the children already have,
 * including the 12 December and 19 December weeks.
 * Saved ticks, stars and badges are left alone.
 */
function week10Multi(q, options, answer, explain, passage) {
  const item = {
    q: q,
    type: "multi",
    options: options,
    answer: answer,
    explain: explain,
    stage: "both",
    week: 10,
  };
  if (passage) item.passage = passage;
  return item;
}

function week10Typed(q, answer, explain) {
  return {
    q: q,
    type: "typed",
    answer: String(answer),
    explain: explain,
    stage: "both",
    week: 10,
  };
}

function week10Row(q, options, answer, explain, diff) {
  return [q, options, answer, explain, diff || 2, 10];
}

const WEEK10_CORE = {
  maths: {
    number: {
      1: [
        week10Typed("What number comes after 91?", "92", "Count on one step: 91, then 92."),
        week10Multi("Of 74, 47, 70 and 7, which count is the greatest?", ["74", "47", "70", "7"], 0, "74 is greater than 70, 47 and 7."),
      ],
      2: [
        week10Typed("What is 100 less than 520?", "420", "Taking away 100 changes the hundreds digit: 520 − 100 = 420."),
      ],
      3: [
        week10Typed("What number is 4000 + 200 + 50 + 8?", "4258", "4 thousands, 2 hundreds, 5 tens and 8 ones make 4258."),
      ]
    },
    operations: {
      1: [
        week10Typed("What is 19 − 4?", "15", "Start at 19 and count back 4. You land on 15."),
        week10Typed("What is 4 × 9?", "36", "Four groups of 9 make 36. Count 9, 18, 27, 36."),
      ],
      2: [
        week10Typed("What is 27 ÷ 3?", "9", "Three nines are 27, so 27 ÷ 3 = 9."),
      ],
      3: [
        week10Typed("What is 6 × 5?", "30", "Six fives are 30. You can add 5 six times if you prefer."),
      ]
    },
    fractions: {
      1: [
        week10Typed("What is half of 32?", "16", "Half means two equal parts. 32 ÷ 2 = 16."),
        week10Typed("What is a quarter of 48?", "12", "A quarter is 4 equal parts. 48 ÷ 4 = 12."),
      ],
      2: [
        week10Typed("What is 1/4 of 56?", "14", "One quarter means divide by 4. 56 ÷ 4 = 14."),
      ],
      3: [
        week10Typed("What is 1/10 of 50?", "5", "One tenth means divide by 10. 50 ÷ 10 = 5."),
      ]
    },
    algebra: {
      1: [
        week10Typed("How many more do you need if you have 4 and you want 13?", "9", "4 and 9 more make 13. Count on if you want to."),
        week10Typed("How many more do you need if you have 9 and you want 18?", "9", "9 and 9 more make 18. No letter is needed."),
      ],
      2: [
        week10Typed("What is 4 × 11?", "44", "Four groups of 11 make 44. Count 11, 22, 33, 44."),
      ],
      3: [
        week10Typed("Count in threes: 18, 21, 24, 27. What comes next?", "30", "The pattern adds 3 each time. 27 and 3 more is 30."),
      ]
    },
    geometry: {
      1: [
        week10Typed("Count the corners on an octagon.", "8", "An octagon has 8 corners. Touch each one as you count."),
        week10Multi("Which of these yard shapes has eight corners?", ["An octagon", "A square", "A triangle"], 0, "An octagon has 8 corners. A square has 4. A triangle has 3."),
      ],
      2: [
        week10Typed("A drawn yard gate is 9 cm long and 4 cm wide. What is the perimeter in cm?", "26", "Go all the way round: 9 + 4 + 9 + 4 = 26 cm."),
      ],
      3: [
        week10Typed("A square tack-room tile has sides of 9 cm. What is the area in square centimetres?", "81", "Area of this square is side times side. 9 × 9 = 81."),
      ]
    },
    data: {
      1: [
        week10Multi("Six full tally gates, with no extra marks, count as…", ["6", "30", "24"], 1, "Each gate is 5. Six gates are 30."),
        week10Typed("There are 8 red pens and 7 blue pens. How many pens altogether?", "15", "8 and 7 more is 15 pens."),
      ],
      2: [
        week10Typed("The numbers are 3, 18 and 9. What is the range?", "15", "Range is biggest minus smallest. 18 − 3 = 15."),
      ],
      3: [
        week10Typed("The kart lap counts are 4, 9, 4, 6 and 4. What is the mode?", "4", "4 appears three times. The others appear once, so 4 is the mode."),
      ]
    },
    "y-place": {
      1: [
        week10Typed("In 84, how many tens are there?", "8", "The 8 is in the tens place, so there are 8 tens."),
        week10Typed("What number is 6 tens and 5 ones?", "65", "6 tens is 60, and 5 more is 65."),
      ],
      2: [
        week10Typed("What number is 800 + 30 + 7?", "837", "8 hundreds, 3 tens and 7 ones make 837."),
      ],
      3: [
        week10Typed("In 7500, what is the thousands digit?", "7", "7500 is 7 thousands and 5 hundreds. The thousands digit is 7."),
      ]
    },
    "y-bonds": {
      1: [
        week10Typed("What do you add to 15 to make 20?", "5", "15 and 5 make 20. Count on from 15 if you want to."),
        week10Multi("Which of these pairs of yard counts makes 20?", ["12 and 8", "12 and 7", "13 and 8"], 0, "12 and 8 make 20. 12 and 7 make 19. 13 and 8 make 21."),
      ],
      2: [
        week10Typed("What do you add to 37 to make 100?", "63", "37 and 63 make 100. Count on from 37 if that helps."),
      ],
      3: [
        week10Typed("What do you add to 270 to make 1000?", "730", "270 and 730 make 1000. Count on from 270 if you want to."),
      ]
    },
    "y-add": {
      1: [
        week10Typed("What is 6 + 9?", "15", "6 and 9 more is 15. You can count on from 9."),
        week10Typed("What is 8 + 4?", "12", "8 and 4 more is 12. You can count on from 8."),
      ],
      2: [
        week10Typed("What is 36 + 40?", "76", "36 and 4 tens is 76."),
      ],
      3: [
        week10Typed("What is 427 + 50?", "477", "The tens go from 2 to 7. 427 + 50 = 477."),
      ]
    },
    "y-sub": {
      1: [
        week10Typed("What is 16 − 5?", "11", "Count back 5 from 16. You land on 11."),
        week10Typed("What is 14 − 5?", "9", "14 take away 5 is 9."),
      ],
      2: [
        week10Typed("What is 160 − 70?", "90", "16 tens take away 7 tens is 9 tens, which is 90."),
      ],
      3: [
        week10Typed("What is 7000 − 900?", "6100", "70 hundreds take away 9 hundreds is 61 hundreds, which is 6100."),
      ]
    },
    "y-count": {
      1: [
        week10Typed("Eight groups of 2. How many is that?", "16", "Eight groups of 2 make 16. Count 2, 4, 6, 8, 10, 12, 14, 16."),
        week10Multi("Which of these even yard counts splits into pairs with none left over?", ["13", "16", "17"], 1, "16 splits into pairs. 13 and 17 each leave one over."),
      ],
      2: [
        week10Typed("What is 5 × 9?", "45", "Five nines are 45. Count on in nines if you want to."),
      ],
      3: [
        week10Typed("What is 16 × 3?", "48", "16 and 16 and 16 is 48. Three groups of 16."),
      ]
    },
    "y-share": {
      1: [
        week10Typed("18 apples shared between 3 ponies. How many each?", "6", "3 equal groups in 18 is 6 each. 18 ÷ 3 = 6."),
        week10Typed("24 apples shared into 6 equal groups. How many in each?", "4", "Twenty-four apples shared into 6 equal groups is 4 each. 24 ÷ 6 = 4."),
      ],
      2: [
        week10Typed("What is 63 ÷ 9?", "7", "Nine sevens are 63, so 63 ÷ 9 = 7."),
      ],
      3: [
        week10Typed("What is 48 ÷ 8?", "6", "Eight sixes are 48, so 48 ÷ 8 = 6."),
      ]
    },
    "y-money": {
      1: [
        week10Typed("How many pence are in £5?", "500", "£1 is 100 pence, so £5 is 500 pence."),
        week10Multi("20p and 15p together make…", ["35p", "5p", "£35"], 0, "20 and 15 more is 35 pence. That is not £35."),
      ],
      2: [
        week10Typed("You pay 65p with a £1 coin. How many pence change?", "35", "100 pence take away 65 pence is 35 pence."),
      ],
      3: [
        week10Typed("What is half of 14 pounds in this practice sum?", "7", "Half of 14 pounds is 7 pounds. This is a practice sum."),
      ]
    },
    "y-time": {
      1: [
        week10Multi("Quarter past seven in the morning is…", ["7:15", "7:45", "6:45"], 0, "Quarter past means 15 minutes after the hour, so 7:15."),
        week10Typed("How many minutes are in 7 hours?", "420", "One hour is 60 minutes, so 7 hours is 420 minutes."),
      ],
      2: [
        week10Typed("Half past 8 is how many minutes after 8 o'clock?", "30", "Half of 60 minutes is 30 minutes. Half past 8 is 30 minutes after 8."),
      ],
      3: [
        week10Typed("A yard check starts at 10:05 and ends at 10:35. How many minutes is that?", "30", "From 10:05 to 10:35 is 30 minutes."),
      ]
    },
    "y-measure": {
      1: [
        week10Typed("How many centimetres are in 7 metres?", "700", "One metre is 100 centimetres, so 7 metres is 700 centimetres."),
        week10Multi("Which flask holds more water, if the labels are honest?", ["4 litres of water", "400 millilitres of water", "They hold the same"], 0, "4 litres is 4000 millilitres, which is much more than 400 millilitres."),
      ],
      2: [
        week10Typed("How many millilitres are in 6 litres?", "6000", "One litre is 1000 millilitres, so 6 litres is 6000 millilitres."),
      ],
      3: [
        week10Typed("A rectangle is 8 cm long and 3 cm wide. What is the area in square centimetres?", "24", "Area here is length times width. 8 × 3 = 24."),
      ]
    },
    "y-shape2": {
      1: [
        week10Multi("Which shape has eight sides?", ["An octagon", "A hexagon", "A square"], 0, "An octagon has 8 sides. A hexagon has 6. A square has 4."),
        week10Typed("Count the sides on an octagon, starting at any corner.", "8", "An octagon has 8 sides. You can count them around the shape."),
      ],
      2: [
        week10Typed("A triangle has sides of 6 cm, 5 cm and 7 cm. What is the perimeter in cm?", "18", "Add every side. 6 + 5 + 7 = 18 cm."),
      ],
      3: [
        week10Multi("Which name belongs to an angle larger than a right angle?", ["Obtuse", "A pictogram", "A litre"], 0, "A square corner is a right angle. A larger opening is called obtuse."),
      ]
    }
  },
  english: {
    grammar: {
      1: [
        week10Multi("Which word is the verb in 'George checks the tyres carefully'?", ["George", "checks", "tyres"], 1, "Checks is the doing word. Carefully tells how. That doing word is the verb."),
        week10Multi("Which line about the hay net is ready to stand as a sentence?", ["The hay net swung.", "Swung low", "Hay net"], 0, "It starts with a capital, ends with a full stop, and can stand on its own."),
      ],
      2: [
        week10Multi("Which sentence uses the verb that matches the word ponies?", ["The ponies was quiet.", "The ponies were quiet.", "The ponies is quiet."], 1, "Ponies is plural, so the verb is were, not was."),
      ],
      3: [
        week10Multi("Which word is the describing word in 'the muddy lane'?", ["muddy", "the", "lane"], 0, "Muddy describes the lane. A describing word is an adjective."),
      ]
    },
    punctuation: {
      1: [
        week10Multi("Which of these lines asks a question about the grooming kit?", ["Where is the grooming kit?", "The grooming kit is on the shelf.", "Grooming kit on the shelf"], 0, "A question asks something and ends with a question mark."),
        week10Multi("Pick the real spelling of the word friend.", ["friend", "freind", "frend"], 0, "Friend is spelled f-r-i-e-n-d."),
      ],
      2: [
        week10Multi("Which line puts commas between the grooming-kit items?", ["She packed a brush, comb and sponge.", "She packed a brush comb and sponge.", "She packed, a brush comb and sponge"], 0, "Commas separate the items. The last pair can use and."),
      ],
      3: [
        week10Multi("Which sentence shows that the lead rope belongs to one pony?", ["The pony's lead rope is blue.", "The ponies lead rope is blue.", "The pony lead rope is blue?"], 0, "The lead rope belongs to the pony, so pony's takes an apostrophe."),
      ]
    },
    vocabulary: {
      1: [
        week10Multi("In everyday English, quiet means…", ["Making little sound", "Very late", "Very hungry"], 0, "Quiet means making little sound, like a pony standing still."),
        week10Multi("Which word is the opposite of wet?", ["Dry", "Damp", "Soggy"], 0, "Dry is the opposite of wet. Damp and soggy are still wet words."),
      ],
      2: [
        week10Multi("Which word means nearly the same as tiny?", ["Small", "Huge", "Wide"], 0, "Small and tiny mean almost the same thing. They are synonyms."),
      ],
      3: [
        week10Multi("In 'the yard was empty', empty means…", ["with nothing in it", "a type of hay", "a capital letter"], 0, "Here empty means with nothing in it. Read the word in the sentence."),
      ]
    },
    reading: {
      1: [
        week10Multi(
          "What did the pony nibble?",
          ["A carrot", "A horseshoe", "A newspaper"],
          0,
          "The passage says the pony nibbled a carrot. That is the fact to find.",
          "The grey pony stood by the fence and nibbled a carrot."
        ),
        week10Multi(
          "Who waved the yellow flag on the straight?",
          ["The marshal", "The pony", "The piggy bank"],
          0,
          "The passage says the marshal waved the yellow flag.",
          "On the straight, the marshal waved the yellow flag and the karts slowed."
        ),
      ],
      2: [
        week10Multi(
          "Why did Bella shut the tack-room door?",
          ["The wind was blowing in", "She wanted a new name", "The door was a noun"],
          0,
          "The sentence gives the reason: the wind was blowing in.",
          "The wind was blowing in, so Bella shut the tack-room door."
        ),
      ],
      3: [
        week10Multi(
          "What can you tell from the empty feed scoop, even though nobody says it?",
          ["The feed has not been given yet", "The scoop can drive a kart", "The scoop is a verb"],
          0,
          "An empty feed scoop means the feed has not been given. That is a simple inference.",
          "George looked at the feed scoop. It was empty."
        ),
      ]
    },
    writing: {
      1: [
        week10Multi("Which line can stand alone as a sentence about a water trough?", ["The trough overflowed.", "Overflowed by the gate", "Trough"], 0, "It can stand on its own. It has a what and a doing word."),
        week10Multi("Which opening about the lead ropes is written correctly for the start of a sentence?", ["After tea I coiled the lead ropes.", "after tea I coiled the lead ropes.", "after tea"], 0, "A sentence starts with a capital letter, including the first word."),
      ],
      2: [
        week10Multi("Which sentence tells you why Bella put the rug on?", ["Bella put the rug on because the evening was cold.", "Bella put the rug on.", "Rug evening"], 0, "Because tells the reader the reason."),
      ],
      3: [
        week10Multi("Which is the best topic sentence for a paragraph about filling water buckets?", ["Filling the water buckets is the first job at the tap.", "Anyway.", "Bucket"], 0, "A topic sentence says what the whole paragraph is about."),
      ]
    },
    "y-caps": {
      1: [
        week10Multi("Which line about the kart is a finished written statement?", ["the kart stopped", "The kart stopped.", "The kart stopped"], 1, "A statement starts with a capital letter and ends with a full stop."),
        week10Multi("Which circuit name uses the right capital letters?", ["brands hatch", "Brands Hatch", "circuit"], 1, "Brands Hatch is a name, so the main words start with capitals."),
      ],
      2: [
        week10Multi("Which line writes the word I with a capital letter in the middle?", ["Then I checked the girth.", "Then i checked the girth.", "checked the girth i"], 0, "The word I is always a capital, even when it is not the first word."),
      ],
      3: [
        week10Multi("Which line uses capitals for the month names, and not for ordinary words?", ["In March and April the field is wet.", "In march and april The Field is wet.", "in March And april the field is wet"], 0, "Months take a capital. Ordinary words in the middle do not."),
      ]
    },
    "y-nouns": {
      1: [
        week10Multi("Which word is the noun in 'The bridle is clean'?", ["bridle", "is", "clean"], 0, "Bridle is a thing you can name. That is the noun."),
        week10Multi("Which of these yard words is a noun that you can touch?", ["Lead rope", "Quietly", "And"], 0, "A lead rope is a thing. Quietly tells how. And joins words."),
      ],
      2: [
        week10Multi("Which word in this short list is the proper noun for a girl?", ["bella", "Bella", "rider"], 1, "Bella is a person's name, so it is a proper noun and takes a capital."),
      ],
      3: [
        week10Multi("Which sentence has a collective noun for a group of birds?", ["The flock rose from the hedge.", "Rose quietly.", "Softly"], 0, "Flock names a group of birds. A word for a group is a collective noun."),
      ]
    },
    "y-verbs": {
      1: [
        week10Multi("Which word is the verb in 'The pony canters'?", ["pony", "canters", "The"], 1, "Canters is the doing word. That is the verb."),
        week10Multi("Which of these pony words is a verb, meaning a doing word?", ["Trot", "Hay", "Helmet"], 0, "Trot is something a pony or a person can do. Hay and helmet are things."),
      ],
      2: [
        week10Multi("Which sentence uses the past tense for a kart job that is finished?", ["George checked the tyres.", "George checks the tyres.", "George checking"], 0, "Checked tells us the job is already done. That is the past tense."),
      ],
      3: [
        week10Multi("Which sentence about the pony uses a stronger verb instead of a weak one?", ["The pony bolted towards the gate.", "The pony went towards the gate.", "Pony gate"], 0, "Bolted shows the reader what happened. Went is weaker."),
      ]
    },
    "y-adj": {
      1: [
        week10Multi("Which word describes the kart in 'a shiny kart'?", ["shiny", "a", "kart"], 0, "Shiny describes the kart. A describing word is an adjective."),
        week10Multi("Which of these yard words is an adjective, meaning a describing word?", ["Dusty", "Bucket", "Trot"], 0, "Dusty describes something. Bucket is a thing. Trot is a doing word."),
      ],
      2: [
        week10Multi("Which word tells you how tall the horse is?", ["A tall horse", "A horse", "The horse"], 0, "Tall tells you the height. The other lines do not describe it."),
      ],
      3: [
        week10Multi("Which pair of adjectives is in a sensible order for a pony rug?", ["a small red rug", "a red small rug", "rug red small a"], 0, "Size usually comes before colour. A small red rug sounds natural."),
      ]
    },
    "y-join": {
      1: [
        week10Multi("Which sentence uses the word and to join two kart jobs?", ["George checked the tyres and shut the visor.", "George checked the tyres.", "Checked and"], 0, "And joins two jobs he did. Both parts belong in the same sentence."),
        week10Multi("Which word can join two ideas and show a difference in a yard sentence?", ["but", "trough", "slowly"], 0, "But joins ideas and shows a difference. Trough is a thing. Slowly tells how."),
      ],
      2: [
        week10Multi("Which sentence gives a reason by using the word because about the kart?", ["George waited because the marshal held him.", "George waited.", "Because"], 0, "Because answers why. The marshal held him, so he waited."),
      ],
      3: [
        week10Multi("Which sentence uses the word when to say the moment the pony drank?", ["When the trough filled, the pony drank.", "The pony drank.", "When"], 0, "When tells the reader the moment. The trough filling is that moment."),
      ]
    },
    "y-spell": {
      1: [
        week10Multi("Pick the real spelling of the word they for more than one pony.", ["they", "thay", "thei"], 0, "They is the usual spelling for more than one person or thing."),
        week10Multi("Which spelling of the word because is the real one?", ["because", "becuase", "becose"], 0, "Because is spelled b-e-c-a-u-s-e."),
      ],
      2: [
        week10Multi("Which word means 'they are' in a yard sentence?", ["they're", "their", "there"], 0, "They're is short for they are. Their shows belonging. There is a place."),
      ],
      3: [
        week10Multi("Which line uses the British spelling of both colour and favourite for a rug?", ["My favourite colour of rug is navy.", "My favorite color of rug is navy.", "favourite colour is"], 0, "In Britain we write favourite and colour."),
      ]
    },
    "y-read": {
      1: [
        week10Multi(
          "Where was the lead rope?",
          ["On the hook", "In the trough", "On the Moon"],
          0,
          "The passage says the lead rope was on the hook.",
          "Bella found the lead rope on the hook after the lesson."
        ),
        week10Multi(
          "What was open in this short yard passage?",
          ["The feed-room hatch", "The sky", "The verb"],
          0,
          "The passage says the feed-room hatch was open.",
          "George noticed the feed-room hatch was open and walked past."
        ),
      ],
      2: [
        week10Multi(
          "Why did George stay in the kart?",
          ["The marshal had not sent him yet", "The kart wanted a story", "A comma fell off"],
          0,
          "The sentence gives the reason: the marshal had not sent him yet.",
          "The marshal had not sent him yet, so George stayed in the kart."
        ),
      ],
      3: [
        week10Multi(
          "What can you tell about the rider who loosens the girth after the ride?",
          ["They are letting the pony rest", "They have already won a race", "They are a kart"],
          0,
          "Loosening the girth means the ride is over and the pony can rest. That is a simple inference.",
          "After the ride, the rider loosened the girth."
        ),
      ]
    },
    "y-sent": {
      1: [
        week10Multi("Which of these is a finished sentence about the hay net?", ["The hay net filled.", "The hay net", "Filled slowly"], 0, "A sentence has a who or what, and a doing word, and it finishes."),
        week10Multi("Which line tells someone to do something with the water bucket?", ["Fill the water bucket.", "The water bucket is full.", "Is the water bucket full?"], 0, "A command tells someone to do something. It can end with a full stop."),
      ],
      2: [
        week10Multi("Which line shows a strong feeling about a clean tack room?", ["What a tidy tack room!", "The tack room was tidy.", "Was the tack room tidy?"], 0, "An exclamation shows a strong feeling and ends with an exclamation mark."),
      ],
      3: [
        week10Multi("Which line joins two whole ideas about the feed scoop?", ["The feed scoop was empty and Bella filled it.", "The feed scoop.", "Filled"], 0, "A compound sentence joins two clauses that could each stand alone."),
      ]
    }
  },
  science: {
    biology: {
      1: [
        week10Multi("Which one of these living things can grow in a garden?", ["A sunflower", "A plastic cone", "A metal bit"], 0, "A sunflower is a plant and can grow. A cone and a bit cannot."),
        week10Multi("Plants need water because they must…", ["take it in to stay alive", "are the same as stones", "stop needing light by rule"], 0, "Plants take in water. Animals drink water. Both need it to stay alive."),
      ],
      2: [
        week10Multi("Which body part helps a person hear?", ["The ears", "The hoof", "The mane"], 0, "The ears take in sound. That is their job."),
      ],
      3: [
        week10Multi("In a simple food chain, a carnivore eats…", ["other animals", "only plants as the only meal", "only soil"], 0, "A carnivore eats other animals. A herbivore eats plants."),
      ]
    },
    chemistry: {
      1: [
        week10Multi("Ice left in a warm kitchen can…", ["melt into water", "become a pony", "turn into a flag"], 0, "Warmth can turn solid ice into liquid water. Cold can freeze it again."),
        week10Multi("Which material is a good choice for a dry hay bag?", ["Cloth that keeps damp out", "A paper tissue", "A biscuit"], 0, "A hay bag must keep damp out. Tissue goes soggy. The job picks the material."),
      ],
      2: [
        week10Multi("Butter left beside a warm hob will…", ["soften or melt", "become a metal", "freeze harder"], 0, "Warmth can soften a solid. Cooling can set it again."),
      ],
      3: [
        week10Multi("Sugar stirred into a cup of warm water will…", ["dissolve, so you may not see the grains", "become a new animal", "turn the water into wood"], 0, "Sugar dissolves. The sugar is still there, even when you cannot see the grains."),
      ]
    },
    physics: {
      1: [
        week10Multi("A push on a gate can make the gate…", ["swing away from you", "turn into a plant", "lose its need for a force"], 0, "A push is a force. It can start something moving."),
        week10Multi("Which one of these actions is a pull, not a push?", ["Tugging a lead rope towards you", "A habitat", "A comma"], 0, "A pull moves something towards you. It is a force."),
      ],
      2: [
        week10Multi("The Moon does not make its own light. It looks bright because it…", ["reflects the Sun's light", "eats hay like a pony", "is a type of verb"], 0, "The Moon reflects light from the Sun. That is why it looks bright."),
      ],
      3: [
        week10Multi("A rougher surface under a sliding boot usually means…", ["more friction, so things stop sooner", "no gravity at all", "the object becomes a gas"], 0, "Rough surfaces rub more. More friction lets a thing stop sooner."),
      ]
    },
    method: {
      1: [
        week10Multi("In a fair test of hay nets, you change…", ["only the thing you are testing", "every part at once", "the date on the page instead of the test"], 0, "If you change two things, you cannot tell which one mattered."),
        week10Multi("In a fair test, a prediction is…", ["the guess you write before the test", "what you measure after the test", "a type of saddle"], 0, "The prediction comes first. The result is what you then measure."),
      ],
      2: [
        week10Multi("You test which water bucket holds more. What should stay the same?", ["The kind of water, and how you fill each bucket", "The type of bucket, on purpose, as a second change", "The name of the test"], 0, "The buckets can differ. The water and the filling should be the same."),
      ],
      3: [
        week10Multi("If one result does not match the others, you should…", ["measure again and keep every result", "hide the odd number", "change the prediction so it matches"], 0, "An odd number is a reason to check, not a reason to hide it."),
      ]
    },
    "y-alive": {
      1: [
        week10Multi("Which one does not need food or water to stay alive?", ["A pebble", "A beetle", "A daisy"], 0, "A pebble does not need food or water. A beetle and a daisy are living."),
        week10Multi("You can sometimes spot living things in a garden because living things…", ["need food or water", "turn into flags", "stop needing water by rule"], 0, "Living things need food or water. That is one of the signs of life."),
      ],
      2: [
        week10Multi("A worm counts as an invertebrate because it has…", ["no backbone", "a saddle", "a mane"], 0, "Invertebrates have no backbone. A robin does have a backbone."),
      ],
      3: [
        week10Multi("A butterfly grows through which order of stages?", ["Egg, then caterpillar, then chrysalis, then butterfly", "Only a helmet", "A pit stop"], 0, "The same animal, different stages. The egg comes before the caterpillar."),
      ]
    },
    "y-plants": {
      1: [
        week10Multi("A plant's stem usually does which job?", ["holds the plant up", "makes the flower steer", "replace the Sun"], 0, "The stem holds the plant up. Roots take in water. Leaves catch the light."),
        week10Multi("Most plants need water because they…", ["take it in through the roots", "are the same as stones", "stop needing light by rule"], 0, "Roots take in water that the plant needs to stay alive."),
      ],
      2: [
        week10Multi("A seed left without warmth may…", ["not start growing", "grow without warmth by rule", "turn into a kart"], 0, "Many seeds need water and warmth before they germinate."),
      ],
      3: [
        week10Multi("Wind carrying pollen from flower to flower is part of…", ["how some plants make seeds", "a pit stop", "melting"], 0, "Pollination lets many plants make seeds. Wind can carry the pollen."),
      ]
    },
    "y-body": {
      1: [
        week10Multi("Where in a person's body are the lungs?", ["In the chest", "In a boot", "In a helmet"], 0, "The lungs sit in the chest and move air in and out."),
        week10Multi("Muscles are useful in the body because they…", ["pull on bones so you can move", "make food like a leaf", "replace water"], 0, "Muscles pull on bones. That is how you move."),
      ],
      2: [
        week10Multi("The ribcage is useful because it…", ["protects the heart and lungs", "pumps blood on its own as the heart", "melts"], 0, "The ribcage is the bones around the chest. That is its job."),
      ],
      3: [
        week10Multi("The main job of the heart is…", ["pumping blood", "taking air in and out as the lungs", "making the skeleton green"], 0, "The heart pumps blood. The lungs are a different job."),
      ]
    },
    "y-mats": {
      1: [
        week10Multi("Which material is good at soaking water up?", ["A sponge", "A rubber boot", "A plastic bag"], 0, "A sponge soaks water up. Rubber and plastic keep water out."),
        week10Multi("A waterproof coat is a good choice on a wet day because it…", ["helps keep the rain out", "is a liquid you drink", "is invisible and also a gas"], 0, "The job needs something that keeps rain out. A waterproof coat can do that."),
      ],
      2: [
        week10Multi("A material that keeps its shape and does not bend easily is…", ["rigid", "always magnetic", "a gas"], 0, "Rigid means it keeps its shape. Flexible means it can bend."),
      ],
      3: [
        week10Multi("A wooden spoon in a hot drink feels cooler than a metal spoon because wood…", ["lets heat through less easily", "is a liquid", "turns into ice"], 0, "Heat travels less easily through wood than through metal."),
      ]
    },
    "y-push": {
      1: [
        week10Multi("To start a ball rolling you need…", ["a force", "a louder name", "no force at all"], 0, "A force can start something moving. A kick can be that force."),
        week10Multi("Two magnets can push away from each other when…", ["the ends that repel are facing", "they are made of paper", "you switch gravity off"], 0, "Some ends of magnets push apart. That push is a force."),
      ],
      2: [
        week10Multi("A dropped leaf falls because of…", ["gravity", "a comma", "a yellow flag"], 0, "Gravity pulls things towards the Earth. That is why the leaf falls."),
      ],
      3: [
        week10Multi("On ice, a sliding boot often travels further because…", ["friction is smaller", "friction has been made larger", "the ice means the same as a rough yard"], 0, "Ice rubs less. Less friction means the boot slides further."),
      ]
    },
    "y-home": {
      1: [
        week10Multi("A good habitat for a fox gives food, shelter and…", ["water", "a full stop", "a steering wheel"], 0, "A habitat is the place that supplies those needs, including water."),
        week10Multi("Which animal could use a woodland as its habitat?", ["A fox", "A helmet", "A question mark"], 0, "Foxes can feed and shelter in woodland. Woodland can be part of their habitat."),
      ],
      2: [
        week10Multi("In the food chain grass → rabbit → fox, the fox eats the…", ["rabbit", "grass, as the only food", "arrow"], 0, "The arrow means 'is eaten by'. The rabbit is eaten by the fox."),
      ],
      3: [
        week10Multi("A camel's hump is an adaptation because it…", ["helps it survive where it lives", "makes it photosynthesise", "replaces the need for a habitat"], 0, "An adaptation is a feature that helps something survive where it lives."),
      ]
    },
    "y-sky": {
      1: [
        week10Multi("Day comes after night because…", ["the Earth keeps spinning", "the Sun switches off at tea time", "a flag tells the sky"], 0, "The Earth turns. Your side faces away from the Sun, then faces it. That is night and day."),
        week10Multi("When the side of the Earth you live on faces the Sun, it is…", ["day", "always winter", "a new planet"], 0, "Facing the Sun is day. Facing away from the Sun is night."),
      ],
      2: [
        week10Multi("A day is about the time the Earth takes in order to…", ["spin once", "go once around the Sun", "fill a bucket"], 0, "One spin is about a day. One trip around the Sun is about a year."),
      ],
      3: [
        week10Multi("In the solar system we live in, Earth is…", ["a planet that goes around the Sun", "a moon of the Sun", "a star like the Sun"], 0, "Earth is a planet. The Sun is the star in the middle."),
      ]
    }
  },
  horses: {
    care: {
      1: [
        week10Multi("You speak before you touch a horse because…", ["a silent hand can startle them", "horses only notice people at the heels", "a hidden approach is the same as a treat"], 0, "Horses like to know who is there. Speak, then touch where they can see you."),
        week10Multi("A horse that lays its ears back and swings its hindquarters is…", ["asking you to stay clear of the heels", "asking for a hug around the back legs", "ready for a child to climb on"], 0, "Laid-back ears and a swung hindquarter can be a warning. Stay clear and fetch an adult."),
      ],
      2: [
        week10Multi("You notice a horse lying down and not getting up. You…", ["tell the person who knows that horse", "add a double feed to cheer them up", "ignore it until next week"], 0, "A horse that will not get up can matter. The yard decides. You do not invent a treatment."),
      ],
      3: [
        week10Multi("A horse that is sweating and restless in the stable is…", ["reported the same day", "walked off with a longer ride", "left until it matches a picture"], 0, "Sweating and restlessness can need a grown-up. The yard or the vet decides the next step."),
      ]
    },
    water: {
      1: [
        week10Multi("A bucket that is empty at evening check is…", ["refilled on that visit", "left until the morning", "tipped over the bed"], 0, "Water is a daily need. An empty bucket still means you fill it."),
        week10Multi("A trough with droppings in it should be…", ["emptied and refilled", "used as a feed scoop", "thrown over the horse"], 0, "Droppings in the water spoil the drink. Tip it, rinse if the yard says so, and refill."),
      ],
      2: [
        week10Multi("A trough with a film of ice on a winter morning needs…", ["the ice checked so the horse can drink", "to be left, because ice is a drink", "a handful of feed on top"], 0, "Ice can stop them drinking. Break it if the yard says so, and look again later."),
      ],
      3: [
        week10Multi("A bucket that keeps growing algae is…", ["cleaned, and an adult is told", "stirred and left", "a sign to add salt"], 0, "Algae is not the drink you want. Clean it, refill, and tell an adult if it keeps happening."),
      ]
    },
    feeding: {
      1: [
        week10Multi("You wait for the adult before you scoop feed because…", ["the chart and the scoop belong to the yard", "every horse gets the biggest scoop", "bins are only for people to ignore"], 0, "The chart is the instruction. A guess can be too much."),
        week10Multi("You keep a greedy horse away from another horse's feed so that…", ["the horse who owns that feed can eat it", "the bucket is a toy", "feeds mix on purpose"], 0, "A loose horse can steal a feed. Keep them apart while they eat."),
      ],
      2: [
        week10Multi("Hay that smells sour is…", ["not hung", "shaken and used", "dried on a radiator"], 0, "Sour hay can make a horse cough. Tell someone and use the hay the yard chooses."),
      ],
      3: [
        week10Multi("A horse that leaves its feed and looks dull may be…", ["unwell, so you tell an adult", "asking for a bigger scoop", "fine if you add sweets"], 0, "A change in eating can be a sign. You do not invent a treat. You tell the yard."),
      ]
    },
    grooming: {
      1: [
        week10Multi("Dust on the body is brushed with…", ["a body brush, not the hoof pick", "a hoof pick used as a scraper on the skin", "the metal curry comb on the face"], 0, "The hoof pick is for the hoof. Skin needs a brush. The face stays on a soft cloth."),
        week10Multi("You pass behind a horse by…", ["going the long way, where they can see you, or speaking first", "ducking under the belly", "squeezing between the hind legs"], 0, "Under the belly is not a path. Speak, and walk around where they can see you."),
      ],
      2: [
        week10Multi("A hoof with a nail showing is…", ["shown to an adult", "painted over", "left as a grip"], 0, "A nail can hurt the hoof. An adult decides. You do not pull it on your own."),
      ],
      3: [
        week10Multi("You find a rub under the girth. You…", ["tell an adult before the girth goes back on", "tighten the girth to hide it", "cover it with more mud"], 0, "A rub can mean the girth does not fit. Riding over it can make it worse."),
      ]
    },
    stable: {
      1: [
        week10Multi("Before you open a stable door you…", ["speak, then wait a moment", "shout and rush in", "throw the bucket in first"], 0, "Speak, then enter. A horse standing at the door needs a moment."),
        week10Multi("Wet bedding left in the stable is…", ["skipped out", "left as a warm patch", "fed back to the horse"], 0, "A wet bed is not a clean bed. Skip the wet bedding out."),
      ],
      2: [
        week10Multi("A dripping tap by the stable is…", ["reported before the floor floods", "a new window", "mended with baler twine by a child"], 0, "A leak can flood the bed. Tell an adult. Do not invent a repair."),
      ],
      3: [
        week10Multi("A closed stable with no air moving can…", ["trap stale air, so the yard decides how the door stays", "replace water", "be piled over with bedding"], 0, "Horses need air. How the door and window stay is a yard choice."),
      ]
    },
    riding: {
      1: [
        week10Multi("In the saddle you keep your eyes…", ["up, looking where you are going, as you were taught", "down at the pony's shoulder", "shut the whole way"], 0, "Eyes up is the balanced place. An instructor watches the detail."),
        week10Multi("At walk in the school the reins stay…", ["in your hands, as you were taught", "dropped on the neck", "tied to the fence"], 0, "You keep hold. Dropped reins are not a walk."),
      ],
      2: [
        week10Multi("To walk on from halt you…", ["sit tall and ask, as you were taught", "yank as hard as you can", "drop the reins and hope"], 0, "A walk-on is a quiet ask. A yank is not the lesson."),
      ],
      3: [
        week10Multi("In the school you keep a gap from another horse…", ["as the instructor said", "as close as the stirrups allow", "by cutting across the middle"], 0, "The instructor sets the gap. Room is the rule."),
      ]
    },
    tack: {
      1: [
        week10Multi("The stirrup leathers should be…", ["even, as an adult checks", "twisted into a rope", "left in the wheelbarrow"], 0, "Uneven leathers can tip a rider. An adult confirms the fit."),
        week10Multi("If you have been shown the throatlash, you leave room so that…", ["the horse can still swallow, as the adult showed", "no gap at all", "the whole hat fits under it"], 0, "Too tight is uncomfortable. An adult confirms the fit. The hat is a separate rule and it stays on."),
      ],
      2: [
        week10Multi("A noseband that sits too tight is…", ["shown to an adult", "pulled tighter", "left because it looks smart"], 0, "A poor fit is uncomfortable. You do not tighten it. An adult adjusts it."),
      ],
      3: [
        week10Multi("A stirrup leather that is cracked near the buckle is…", ["shown to an adult before you mount", "fine if you walk gently", "a reason to leave the hat off"], 0, "A crack can snap. Do not mount on it. A hat is a separate rule and it stays on."),
      ]
    },
    history: {
      1: [
        week10Multi("A farrier's job with horses was often…", ["fitting shoes", "driving Formula 1 cars", "writing the feed chart in Latin only"], 0, "Shoes were fitted by a farrier. A child does not shoe a horse."),
        week10Multi("A cart horse was used to…", ["pull a cart", "fly", "replace a tractor in a race"], 0, "Cart horses pulled loads. That is history, not a job for a child's pony."),
      ],
      2: [
        week10Multi("A plough, in some places, was pulled by…", ["a horse walking the field", "a kart engine", "a single flag"], 0, "Horses pulled some ploughs. The work was hard."),
      ],
      3: [
        week10Multi("A pit pony, remembered in history, is a pony that…", ["worked underground in a mine", "flew as the first job", "drove tanks as the only job"], 0, "Pit ponies worked in mines. Remembering them is history, not a game."),
      ]
    },
    "h-lead": {
      1: [
        week10Multi("You lead a horse from…", ["the shoulder, not in front of the chest", "right in front, so you get trodden on", "behind the heels"], 0, "The shoulder is the usual place. In front of the chest you can be walked into."),
        week10Multi("If the horse walks too fast on the lead you…", ["ask again calmly, rather than dragging", "run ahead and laugh", "drop the rope and chase"], 0, "A rush is a moment to reset. Dragging makes it a fight."),
      ]
    },
    "h-field": {
      1: [
        week10Multi("You shut the gate after you count the horses because…", ["an open gate is how horses get onto the lane", "only if a grown-up is watching", "counting opens the latch"], 0, "A shut gate and a count go together. An open gate is how horses get onto the lane."),
        week10Multi("Shouting through a field of loose horses is…", ["a poor idea, because they may startle", "the safest path", "how you call them in"], 0, "Horses can startle at a shout. Walk, and keep a calm space."),
      ]
    },
    "h-rug": {
      1: [
        week10Multi("The surcingles on a rug are fastened so that…", ["the rug stays on when the horse moves", "the rug works undone", "the order does not matter"], 0, "The straps keep the rug in place. Ask to be shown if you forget."),
        week10Multi("A rug that is too small and pulls at the shoulders is…", ["the wrong size, so you change it rather than forcing it", "a style", "a sign to add another rug on top"], 0, "A tight rug can rub. Tell an adult and use the size that fits."),
      ]
    }
  },
  f1: {
    "f-teams": {
      1: [
        week10Multi("In Formula 1, a driver is…", ["the person in the seat", "the whole championship", "the person waving the flag"], 0, "The driver sits in the car. A mechanic works on the car."),
        week10Multi("In Formula 1, a strategist is…", ["someone who helps plan the race", "a flag colour", "a type of tyre"], 0, "The strategist helps plan the race. The driver is still the person in the seat."),
      ],
      2: [
        week10Multi("The Formula 1 people on the pit wall can…", ["watch the race and talk to the team", "drive the car from the crowd", "change the flag colours mid-lap"], 0, "The pit wall is where the team watches. A child does not wander in."),
      ],
      3: [
        week10Multi("A test driver who only runs practice is…", ["not automatically in the race", "the race winner", "a marshal"], 0, "Running practice is not the same as starting the race. The race entry is a separate decision."),
      ]
    },
    "f-flags": {
      1: [
        week10Multi("A yellow flag shown in Formula 1 means…", ["danger, so slow down", "you have won", "the track is clear to race on"], 0, "Yellow means caution. You slow down and follow the instruction."),
        week10Multi("When a chequered flag is waved in Formula 1, it often means…", ["the race or session is finished", "danger on the next bend", "one more racing lap at full speed after a finish"], 0, "Chequered is the finish. It is not a yellow flag."),
      ],
      2: [
        week10Multi("A white flag in Formula 1, in the usual warning, can mean…", ["a slow car is on the track", "you have won the championship", "the pit lane is a picnic"], 0, "White warns that someone slow is there. You do not weave."),
      ],
      3: [
        week10Multi("A black flag shown to one Formula 1 car can mean…", ["that driver must come in", "that car set the fastest lap", "the whole field takes lunch"], 0, "It is aimed at one car. It is an instruction, not a cheer."),
      ]
    },
    "f-pits": {
      1: [
        week10Multi("Formula 1 keeps people off the pit lane so that…", ["they stay out of the way of moving cars", "the cars can fly", "the tyres become flags"], 0, "The pit lane is a working place. It is not a suggestion to a child."),
        week10Multi("The crew waiting with a new front wing are ready because…", ["the stop is planned", "which horse to saddle", "the winner of next year"], 0, "The stop is decided. The crew does not invent it halfway round a bend."),
      ],
      2: [
        week10Multi("A stop for new tyres is…", ["a plan the team makes", "a surprise the driver invents in the middle of a corner", "the same as a yellow flag"], 0, "The stop is decided. The driver does not invent it halfway round a bend."),
      ],
      3: [
        week10Multi("A car that still has a wheel gun on it must…", ["wait, and not be released", "count as a bonus", "leave if the lap was quick"], 0, "A car still being worked on is not ready. The release waits until the work is finished."),
      ]
    },
    "f-car": {
      1: [
        week10Multi("The seat belts on a Formula 1 car…", ["help keep the driver in the seat", "are a flag", "come off so a child can play with them"], 0, "The belts are a safety part. They are not a toy."),
        week10Multi("Formula 1 wet tyres have grooves so they can…", ["clear water on a wet track", "work best on a dry track", "replace the brakes"], 0, "Wet tyres have grooves. Slicks are for a dry track."),
      ],
      2: [
        week10Multi("A front wing on a Formula 1 car helps the car by…", ["pushing it down onto the track", "making it fly", "replacing the steering"], 0, "The wing is for downforce. More grip is the idea. It is not flight."),
      ],
      3: [
        week10Multi("If a rear wing is broken, the driver usually…", ["pits or stops, rather than racing on a broken wing", "goes faster", "waves a chequered flag"], 0, "A broken wing can change how the car handles. Coming in is the sensible action."),
      ]
    },
    "f-history": {
      1: [
        week10Multi("Formula 1 cars usually race on…", ["closed circuits, not ordinary roads with shops", "horses", "go-kart tracks at a club as the only place"], 0, "Formula 1 uses closed circuits. A club kart track is a different sport."),
        week10Multi("On a circuit, the start line is…", ["where a lap begins and ends", "a trip to a different country", "a walk inside a stable"], 0, "You start at the line. One lap brings you back to it."),
      ],
      2: [
        week10Multi("In Formula 1, one grand prix is…", ["one race in the championship", "a single lap only", "a type of flag"], 0, "Each grand prix is one round. The championship is the whole set of rounds."),
      ],
      3: [
        week10Multi("Which of these Formula 1 facts will still be true next year as well?", ["The first world championship season was 1950", "This weekend's weather", "The name of next year's champion"], 0, "1950 stays true. Weather is news, and news goes out of date."),
      ]
    },
    "f-sums": {
      1: [
        week10Typed("A story-lap is 71 seconds. Which is quicker, 71 seconds or 88 seconds?", "71", "Less time is faster. 71 is a shorter lap than 88."),
        week10Multi("Five equal story-laps of 20 seconds each take…", ["100 seconds", "20 seconds altogether", "25 seconds"], 0, "20 five times is 100. A real race has many more laps."),
      ],
      2: [
        week10Typed("A story-car loses 3 seconds a lap for 6 laps. How many seconds is that altogether?", "18", "3 × 6 = 18 seconds. A real gap depends on the cars and the track."),
      ],
      3: [
        week10Typed("A story pit stop costs 18 seconds and the new tyres then save 3 seconds a lap. After 4 laps, how many seconds are still lost?", "6", "4 × 3 = 12 seconds saved. 18 − 12 = 6 still lost. This is a story sum, not a real stop."),
      ]
    }
  },
  horseworld: {
    "w-breeds": {
      1: [
        week10Multi("A pony, on the usual height rule used in Britain, measures…", ["14.2 hands or under", "always over 16 hands", "in racing laps"], 0, "14.2 and under is the usual pony line. Over 14.2 hands is a horse. 14.2 means 14 hands and 2 inches, not a decimal."),
        week10Multi("A Shetland is best described, as a breed, as…", ["a small pony", "a tall heavy horse like a Shire", "a type of kart"], 0, "Shetlands are small ponies. They are not Shires."),
      ],
      2: [
        week10Multi("A Connemara pony is often recognised as…", ["a riding pony, not a Shire", "a horse with no legs", "a Formula 1 car"], 0, "Connemara ponies are riding ponies. One pony is still an individual."),
      ],
      3: [
        week10Multi("A hand is 4 inches. 11 hands, with no extra inches, is…", ["44 inches", "11 inches", "11.2 inches"], 0, "11 × 4 = 44 inches. 11.2 would be 11 hands and 2 extra inches, and it is not a decimal."),
      ]
    },
    "w-gaits": {
      1: [
        week10Multi("The walk, compared with the trot as a gait, is…", ["slower, and it is four beats", "faster than gallop", "a jump"], 0, "Walk is slower than trot and has four beats. Trot is the quicker two-beat gait."),
        week10Multi("The sound of a horse at walk is…", ["four beats", "one long whistle", "a car horn"], 0, "The feet land one after another. That gives walk its four beats."),
      ],
      2: [
        week10Multi("The canter, compared with the trot as a gait, is…", ["faster than trot", "the same as halt", "a four-beat walk"], 0, "Canter is faster than trot. Gallop is faster still."),
      ],
      3: [
        week10Multi("A halt, once the horse is standing still, means…", ["the horse is still on all four feet", "the horse falling", "a flag"], 0, "Halt means still. It is a lesson, not an accident you ignore."),
      ]
    },
    "w-famous": {
      1: [
        week10Multi("The Grand National, run at Aintree, is a race…", ["for horses, over fences", "for Formula 1 cars", "inside a stable"], 0, "It is a famous steeplechase at Aintree. It is not a motor race."),
        week10Multi("Desert Orchid's Cheltenham Gold Cup win is remembered because…", ["he won it in 1989", "he won last weekend only", "he won a motor race in 1950"], 0, "1989 stays true. That history does not change."),
      ],
      2: [
        week10Multi("Eventing, ridden across three phases, is a sport of…", ["dressage, cross-country and showjumping", "who writes the longest sentence", "the loudest pony"], 0, "Eventing has three phases. It is not a flat race."),
      ],
      3: [
        week10Multi("Showjumping time faults can come from…", ["going over the time allowed", "only a spelling test", "a motor race and a pit stop"], 0, "Going over the time allowed can cost faults. Poles down can cost faults too."),
      ]
    },
    "w-rules": {
      1: [
        week10Multi("You do not lean on a stable door to feed a horse because…", ["they may bite, and you cannot see the whole horse", "it is the safest path", "doors are handles"], 0, "A door is not a feeding place. The yard decides who feeds."),
        week10Multi("Riding boots, if this lesson uses them, are…", ["on before you mount", "optional once you can trot", "a replacement for a hat"], 0, "Boots are kit for the lesson. A hat is separate and it still goes on if the lesson uses one."),
      ],
      2: [
        week10Multi("In a showjumping round, knocking a pole usually means…", ["faults, not a bonus", "a bonus", "the round is deleted from history"], 0, "A pole down costs faults. It is not a bonus."),
      ],
      3: [
        week10Multi("A loose pony in the yard is…", ["a moment to stand still and call an adult", "a reason to chase it down the lane", "a type of feed"], 0, "Chasing can send a pony further. An adult takes charge."),
      ]
    },
    "w-move": {
      1: [
        week10Multi("In Britain, when people talk about a horse, the off side means…", ["the right side", "the left side", "the ears"], 0, "Off is right. Near is left. You still approach where the horse can see you."),
        week10Multi("A horse hears a sudden bang, so a loud noise…", ["can startle them", "is the same as a quiet word at the shoulder", "is how you lead"], 0, "A quiet voice is kinder. A bang can send a horse forward."),
      ],
      2: [
        week10Multi("A snort and a tense body, together, can mean…", ["the horse is worried", "come closer for a hug at the heels", "offer a treat under the belly"], 0, "A snort can be worry. Give space. Heels and the belly are not places for a treat."),
      ],
      3: [
        week10Multi("A horse that turns and runs from a rustling bag is showing…", ["a flight reaction", "a reading habit", "a wish to discuss the bag"], 0, "Flight is the prey-animal habit. A still bag and a quiet handler give them less to flee from."),
      ]
    },
    "w-sums": {
      1: [
        week10Typed("If a hand is 4 inches, how many inches are in 6 hands?", "24", "A hand is 4 inches. Six hands are 24 inches."),
        week10Multi("A pony of 9 hands, with no extra inches, is…", ["36 inches", "9 inches", "9.2 inches"], 0, "9 × 4 = 36 inches. 9.2 would be 9 hands and 2 extra inches, and it is not a decimal."),
      ],
      2: [
        week10Typed("A pony of 12 hands, with no extra inches, is how many inches tall? A hand is 4 inches.", "48", "A hand is 4 inches, so 12 hands is 48 inches."),
      ],
      3: [
        week10Typed("13 hands is 52 inches. How many inches is 52 + 2?", "54", "52 and 2 more is 54 inches. 13 hands and 2 extra inches is 54 inches."),
      ]
    }
  }
};

const WEEK10_KART = {
  safety: {
    1: [
      week10Row("You do the helmet strap up…", ["before you sit in the kart", "after the first corner", "only if it looks tidy"], 0, "The strap is done up before you roll. The helmet is on too.", 2),
      week10Row("You keep your hands in the kart…", ["until a marshal says you may get out", "so you can touch the tyres", "when you want to point at a friend"], 0, "Hands stay in. A moving kart is not a place to climb out.", 3),
    ],
    2: [
      week10Row("A kart spinning on the track ahead of you is a reason to…", ["slow and leave room", "dive past while it is sideways", "close your eyes"], 0, "A spinning kart needs space. You do not fill that space.", 3),
    ],
    3: [
      week10Row("If the brake feels soft, you…", ["come in and tell a marshal", "climb onto the engine cover", "undo the strap to look braver"], 0, "A soft brake may not slow you. Come in. Do not hope.", 4),
    ]
  },
  kit: {
    1: [
      week10Row("Boots stay on so that…", ["your feet keep a grip on the pedals", "they can flap in the wheels", "you can leave them in the pits"], 0, "Boots help you use the pedals. Bare feet can slip.", 2),
      week10Row("A hoodie cord is tucked in so that…", ["it cannot catch", "it looks faster", "the helmet can be left off"], 0, "Loose cord can catch. Tuck it in. The helmet still goes on.", 3),
    ],
    2: [
      week10Row("A visor scratched so you cannot see the corner is…", ["a reason to stop or change it", "cleared by going faster", "a new racing line"], 0, "Seeing is the rule. A scratched visor that hides the corner is not a joke.", 3),
    ],
    3: [
      week10Row("A glove with a hole at the palm is…", ["reported before you drive", "a reason to drive in shorts", "fine if you press harder"], 0, "A torn glove is not the kit you were shown. Tell an adult.", 4),
    ]
  },
  kart: {
    1: [
      week10Row("The belts or the fit hold you…", ["in the kart, as you were shown", "on the rear bumper", "on the flag"], 0, "You sit in the seat. That is how you stay with the kart.", 2),
      week10Row("You do not touch a hot kart engine because…", ["it can burn a hand", "it is a seat", "marshals like fingerprints"], 0, "A hot engine can burn. Look, do not grab.", 3),
    ],
    2: [
      week10Row("On a kart, a side pod is there so that…", ["a knock is less likely to hurt the kart", "the side pod looks pretty", "you can rest a hand on it"], 0, "A side pod takes a knock. It is not a handhold.", 3),
    ],
    3: [
      week10Row("A kart that leaks oil is…", ["reported, not driven as if nothing happened", "your new style", "fixed by leaning out"], 0, "A leak can make the track slippery. Tell the pit. Do not ignore it.", 4),
    ]
  },
  pedals: {
    1: [
      week10Row("On most karts you will meet at a club, the right pedal is…", ["the go pedal", "the radio", "a footrest you ignore"], 0, "Right is usually the go pedal. The briefing confirms it before you roll.", 2),
      week10Row("You press the brake…", ["before the corner, as you were shown", "in the middle of the turn at full lock", "never"], 0, "Braking is part of slowing. The corner is for turning.", 3),
    ],
    2: [
      week10Row("Squeezing the go pedal on a straight is…", ["how you go, as you were shown", "how you steer", "what a green flag asks"], 0, "The go pedal is for going. The wheel is for steering.", 3),
    ],
    3: [
      week10Row("A brake pedal that goes to the floor is…", ["a reason to come in and tell a marshal", "a reason to go faster", "normal if you ignore it"], 0, "A brake that goes to the floor may not let you slow. Come in. Do not hope.", 4),
    ]
  },
  marshal: {
    1: [
      week10Row("A marshal's raised hand at a kart track is…", ["an instruction to look", "a wave hello you can ignore", "the start of a race you invent"], 0, "A raised hand means look and obey. It is not a greeting.", 2),
      week10Row("You obey a marshal…", ["when they signal, as the briefing said", "by shouting across the track", "by climbing out"], 0, "Eyes on the marshal show you heard. Shouting and climbing wait.", 3),
    ],
    2: [
      week10Row("Arguing with a marshal on a live kart track is…", ["not the moment", "how points are scored", "what a yellow flag asks"], 0, "The live track is for driving the instruction. The argument can wait.", 3),
    ],
    3: [
      week10Row("If a marshal holds you at the pit entry, you…", ["wait", "take one more racing lap", "stop on the racing line"], 0, "Held means wait. The racing line is not a parking place.", 4),
    ]
  },
  flags: {
    1: [
      week10Row("A chequered flag waved at the end of a kart session means…", ["the session is finished", "full speed, the corner is a game", "you have won the championship"], 0, "Chequered is the finish of the session. You slow and come in.", 2),
      week10Row("A yellow flag waved on a kart straight means…", ["danger, so slow down", "the session is finished", "you may overtake at once"], 0, "Yellow is caution. You slow down. You do not overtake.", 3),
    ],
    2: [
      week10Row("A green flag waved after a yellow at a kart track means…", ["you may go, as the briefing explained", "the session stops", "the winner's colour only"], 0, "Green is the all-clear to go. It is not a red flag.", 3),
    ],
    3: [
      week10Row("A red flag waved during a kart session means…", ["the session stops, and you follow the marshal", "you must block the kart behind", "the pit lane is shut forever"], 0, "Red means stop. You slow and follow the instruction.", 4),
    ]
  },
  driving: {
    1: [
      week10Row("When you drive a kart you hold the wheel…", ["with both hands, as you were shown", "with one finger, looking at your boots", "twisted towards the crowd"], 0, "Both hands is the usual hold. Looking through the corner comes next.", 2),
      week10Row("Your back stays in the seat…", ["unless you were shown otherwise", "so one foot can wave", "only on the straight at full speed, then you lift both"], 0, "Back in the seat is the usual hold. Waving waits until you are out of the kart.", 3),
    ],
    2: [
      week10Row("Looking down at your boots in a corner is…", ["a way to miss the line", "how you steer", "what the briefing asks"], 0, "Eyes belong through the corner. Looking down can miss the line.", 3),
    ],
    3: [
      week10Row("A kart that slides on a damp patch is a reason to…", ["hold the wheel steady, not to yank it", "add a sudden yank", "stand up"], 0, "A slide wants a calm hand. A yank makes it worse.", 4),
    ]
  },
  corners: {
    1: [
      week10Row("You brake for the corner…", ["before you turn, not after you have already arrived", "at full speed, then brake", "on the grass"], 0, "Brake first, then the wheel. That is the usual order.", 2),
      week10Row("The outside of a kart-track corner, if you were shown that line, is…", ["a place you use as taught", "a shortcut across the grass", "a place to stop"], 0, "The line is what the briefing showed. The grass is not the track.", 3),
    ],
    2: [
      week10Row("Using the gravel to miss a corner is…", ["off the track", "the racing line", "what a green flag means"], 0, "The track is the tarmac. The gravel is off.", 3),
    ],
    3: [
      week10Row("A kart in front of you in a corner needs…", ["room, without squeezing", "to touch the whole way", "one of you to use the grass"], 0, "Room is the rule. You do not squeeze someone off.", 4),
    ]
  },
  pits: {
    1: [
      week10Row("In the pit lane you keep to…", ["the side the briefing showed", "the racing line", "the middle of the exit"], 0, "The side is the place. The exit is for karts that have been sent.", 2),
      week10Row("Running in the kart pit lane is…", ["how people miss a marshal", "the quick way to the kart", "what a marshal wants"], 0, "You walk. A pit lane has karts and tools.", 3),
    ],
    2: [
      week10Row("A tool left on the pit-lane floor is…", ["a hazard, so you tell an adult", "a new kerb", "fine if you kick it aside"], 0, "A tool is not yours to kick. Tell the person whose pit it is.", 3),
    ],
    3: [
      week10Row("You join the track from the pits…", ["only when a marshal has sent you", "when you feel ready", "if the gap looks small"], 0, "The marshal releases you. A feeling is not a release.", 4),
    ]
  },
  racing: {
    1: [
      week10Row("The session ends when…", ["the chequered flag or the marshal says so", "you feel ready", "the kart in front moves a centimetre"], 0, "The signal ends the session. Stopping early on the track is not the finish.", 2),
      week10Row("You keep your helmet on…", ["while the kart is moving, as you were shown", "only in the paddock", "with your visor up"], 0, "The helmet is for the moving kart. A cross mood is not a plan.", 3),
    ],
    2: [
      week10Row("A gap that is closing on a kart track is…", ["not automatically a pass you force", "always a pass", "a reason to shut your eyes"], 0, "A closing gap can open again. You pass when there is room.", 3),
    ],
    3: [
      week10Row("Waiting for a fair gap, on a first season, is…", ["a fair thing to do", "a failure", "not worth mentioning"], 0, "Room is the aim while you learn. Fast can come after clean.", 4),
    ]
  },
  line: {
    1: [
      week10Row("The painted lines mark…", ["the edge of the track", "the grass and the gravel", "wherever the kart fits"], 0, "Inside the lines is the track. Outside is off.", 2),
      week10Row("A grass verge is…", ["not a shortcut you ride for the whole corner", "the racing line for every lap", "a place to stop"], 0, "Grass is off the track. It is not a new road.", 3),
    ],
    2: [
      week10Row("Four wheels over the white line can mean…", ["you are off the track, if the briefing said so", "a bonus", "the same as a pit stop"], 0, "The briefing sets the rule. Wheels out can be off.", 3),
    ],
    3: [
      week10Row("When you rejoin the kart track after leaving the tarmac you…", ["wait for a gap, rather than darting across someone's nose", "aim at the nearest kart", "stay on the grass for the rest of the lap"], 0, "Rejoining is a merge. You wait for space.", 4),
    ]
  },
  respect: {
    1: [
      week10Row("At the end of a kart day you…", ["thank the people who lent you the kart", "leave the kart on the track", "blame the pedals out loud"], 0, "People lent you the kart. Thanking them is part of the day.", 2),
      week10Row("Laughing at someone after a spin is…", ["unkind", "part of the points", "what a yellow flag asks"], 0, "A spin is a lesson. It is not a joke for the pit lane.", 3),
    ],
    2: [
      week10Row("When a faster kart is behind you you…", ["leave room when it is safe", "crowd them onto the grass", "brake-test them after"], 0, "A pass needs space. Crowding is not a pass.", 3),
    ],
    3: [
      week10Row("A video of someone's spin, posted for a laugh, is…", ["unkind", "part of the club notes", "what the briefing asks"], 0, "A spin is a lesson, not content. You do not share it for a laugh.", 4),
    ]
  },
  "k-brief": {
    1: [
      week10Row("You stay at the briefing…", ["until the marshal has finished", "halfway through, and guess the rest", "after the session has started"], 0, "The flags and the stopping places are in the briefing. You need the whole thing.", 2),
      week10Row("Looking at a phone during the briefing is…", ["left until afterwards, so you hear the flags", "a good notepad if you film the marshal", "how you learn the track"], 0, "Eyes and ears are on the marshal. The phone waits.", 2),
    ]
  },
  "k-rain": {
    1: [
      week10Row("On a kart track, painted lines in the wet are often…", ["places to treat with care", "the grippiest place", "a reason to brake later"], 0, "Paint can hide grip. Treat wet lines with care.", 2),
      week10Row("In the rain on a kart track you leave…", ["a bigger gap than on a dry track", "a smaller gap, to stay brave", "the track for the grass"], 0, "Less grip means a bigger gap. The gap is part of the lap.", 2),
    ]
  },
  "k-cheer": {
    1: [
      week10Row("At a kart track visitors watch from…", ["where the track has marked a viewing place", "the pit exit", "the kerb"], 0, "The viewing place is the line. The exit and the kerb are not spectator places.", 2),
      week10Row("Leaning over the fence to see a kart is…", ["not allowed", "how you congratulate a driver", "what the briefing asks of visitors"], 0, "A kart can move. You stay the safe side of the fence.", 2),
    ]
  }
};

const WEEK10_INVEST = {
  compound: {
    1: [
      week10Row("£4 put in a story pot, then £4 the next week, with nothing taken out, is…", ["£8", "£4", "£0"], 0, "4 and 4 make 8. This is a story pot, not a promise about a real bank.", 2),
      week10Row("Coins you take out to buy a sticker are…", ["no longer in the pot", "still in the pot as well", "turned into flags"], 0, "The pot only keeps what you leave in it.", 3),
    ],
    2: [
      week10Row("A story pot of £30 that gains £3, which you then leave in the pot, can next gain on…", ["£33", "only the original £30, by a rule that ignores the £3", "nothing, because gains are deleted"], 0, "The new total is what sits there. That is the snowball idea. It is not a promise.", 3),
    ],
    3: [
      week10Row("Taking the story gain out every time means the snowball…", ["stays small", "must grow faster", "becomes a promise"], 0, "The gain has to stay if you want growth on growth. Nothing here promises a profit.", 4),
    ]
  },
  spend: {
    1: [
      week10Row("A coat you need for winter is…", ["a need", "a want you can skip if a toy is nicer", "interest"], 0, "A winter coat is a need. The toy can wait.", 2),
      week10Row("Money already promised for next month's school trip stays…", ["with that trip", "in a story about coins", "in a stranger's message"], 0, "A trip has a date. It is not the long pot.", 3),
    ],
    2: [
      week10Row("Buying the last one on the shelf because a friend says so is…", ["a hurry, not a plan", "always a need", "interest"], 0, "A plan was written before the shop. A friend's hurry is not the plan.", 3),
    ],
    3: [
      week10Row("A want you still like after a whole month of waiting is…", ["a fairer choice than one you grabbed", "a rule that you must buy it", "interest"], 0, "The month was a test. You can still say yes, or you can still say no.", 4),
    ]
  },
  twenty: {
    1: [
      week10Row("If you have £20 of pocket money and you set aside the 20% idea, you set aside…", ["£4", "£20", "20 pence"], 0, "A fifth of £20 is £4. The other £16 still has jobs. A parent chooses the real amount.", 2),
      week10Row("In this pocket-money saving lesson, the slice you keep is…", ["saved, and the rest still has jobs", "every coin you have", "a tax you invent"], 0, "Saving is a slice. The rest still pays for the things you planned.", 3),
    ],
    2: [
      week10Row("In a week you can set aside nothing, you…", ["leave the old pot alone", "empty the pot to make the number look right", "skip the note"], 0, "A week with nothing spare is still a week. The old savings stay.", 3),
    ],
    3: [
      week10Row("£2 out of every £10 of birthday money, in this lesson, is…", ["the same idea as a fifth", "the whole £10", "a fine"], 0, "£2 is a fifth of £10. The lesson calls that 20%. A parent chooses the real amount.", 4),
    ]
  },
  time: {
    1: [
      week10Row("A money pot you will not need until next year has…", ["more weeks to sit than a pot for tomorrow", "less time than a day", "no calendar"], 0, "The date chooses the pot. Tomorrow's money stays easy to reach.", 2),
      week10Row("Checking the jar every day does not…", ["add pounds by itself", "tell you what is in the pot", "count as leaving it alone"], 0, "Looking is not the same as adding. Growth, when it happens, takes time.", 3),
    ],
    2: [
      week10Row("A savings goal that is a year away can sit in…", ["a pot you do not need for this week's bus fare", "the envelope for tomorrow's fare", "a stranger's link"], 0, "Near money and far money have different homes.", 3),
    ],
    3: [
      week10Row("Small adds, left for many months, are…", ["the lesson, not a promise of profit", "a rule that the number only rises", "a rule that children must buy shares"], 0, "The habit is the lesson. Nothing here promises a profit.", 4),
    ]
  },
  metals: {
    1: [
      week10Row("In this pocket-money story, a gold coin is…", ["a thing you can hold, whose price can still fall", "a guarantee of more coins", "a flag"], 0, "Metal is a thing. The price in pounds can fall. A parent holds any real coin.", 2),
      week10Row("Silver in one month, and silver in the next, can…", ["rise and then fall", "only rise, by a rule", "turn into interest"], 0, "The price can move both ways. It does not have to rise.", 3),
    ],
    2: [
      week10Row("A heavy metal coin is not…", ["a promise that the price will rise", "a thing you can look at", "something to ask a parent about"], 0, "Heavy is the feel. The price is what someone will pay later.", 3),
    ],
    3: [
      week10Row("A story pot that is mostly cash, with only a little gold, means…", ["a fall in the gold price hurts a small slice", "the gold cannot fall", "the cash turns into coins overnight"], 0, "The mix is the point. One price does not own the whole pot.", 4),
    ]
  },
  bitcoin: {
    1: [
      week10Row("A price that can jump and then drop overnight is…", ["a poor home for the shoes you need in May", "the same as coins in a jar", "interest"], 0, "The shoes have a date. A wild price does not care about the date.", 2),
      week10Row("This week's internet-money lesson still does not ask a child to…", ["send coins to a stranger", "learn that prices can crash", "tell a parent"], 0, "The idea is the lesson. Sending coins is not a homework task.", 3),
    ],
    2: [
      week10Row("A post of someone who got rich is…", ["not a plan for your pocket money", "a rule for next year", "the 20% slice"], 0, "One post is not a forecast. It can be followed by a fall.", 3),
    ],
    3: [
      week10Row("A message that says a grown-up must send coins to unlock a prize is…", ["shown to a parent, and not sent", "sent quickly so the prize does not vanish", "interest arriving"], 0, "A prize that needs coins is a common trick. Do not send them. Fetch a grown-up.", 4),
    ]
  },
  etf: {
    1: [
      week10Row("Thirty shops in one bag means…", ["one quiet shop does not delete the other twenty-nine", "the whole bag is deleted", "the bag cannot fall"], 0, "The mix is the idea. One quiet shop is not the whole bag. The bag can still fall.", 2),
      week10Row("An advert that says a bag of shops 'always rises' is still…", ["not a lesson you trust", "a rule of maths", "the same as reading the list"], 0, "No honest bag can promise it always rises.", 3),
    ],
    2: [
      week10Row("The list of what is inside this bag of shops matters more than…", ["the name on the advert", "a parent's question", "the fee"], 0, "The name is not the contents. The list is. A parent still decides.", 3),
    ],
    3: [
      week10Row("The price of a mixed bag of shops can still fall even when…", ["you read the list", "you did the habit", "you left it alone"], 0, "A habit is not a shield. Markets wobble. The habit is still the lesson.", 4),
    ]
  },
  stocks: {
    1: [
      week10Row("A share, in this week's pocket-money story, is…", ["a slice of one business, not the shop's till", "the shop's till key", "a gold coin"], 0, "A share is a slice of the business. It is not the till.", 2),
      week10Row("If that one shop has a busy year, in this story the slice can…", ["rise, stay still or fall", "only rise", "turn into a bag of many shops by itself"], 0, "One business is one story. A busy year is not a promise.", 3),
    ],
    2: [
      week10Row("One shop can have a quiet year. A bag of many shops…", ["does not fail for that same single reason", "must fail too", "is a promise"], 0, "A wider story can fall too. It does not end because one shop does.", 3),
    ],
    3: [
      week10Row("A child does not buy a share just because a friend said a shop was 'the one' …", ["a parent would have to decide, and a friend is not a plan", "the lesson says to", "friends are the same as a bank"], 0, "A friend's excitement is not an instruction.", 4),
    ]
  },
  risk: {
    1: [
      week10Row("Money for new school shoes belongs in…", ["a calm place you can reach", "a pot that might fall by half", "a stranger's link"], 0, "Shoes are a need with a date. The wobbly pot is a poor home for them.", 2),
      week10Row("In this money lesson, 'it might fall' does not mean…", ["it must fall", "the number of pounds can change", "a parent can ask a question"], 0, "Might is not a promise. The number is not fixed.", 3),
    ],
    2: [
      week10Row("A story that can fall a lot and can also rise a lot is…", ["a wild one", "a calm cash pot", "a free gift"], 0, "The wild ones swing both ways. That is the trade.", 3),
    ],
    3: [
      week10Row("You do not put the money for a booked trip in a wild pot because…", ["the trip has a date, and the pot might be smaller that day", "booked trips are an investment", "a fall is illegal"], 0, "The trip is a need. Needs stay out of the wobbly pot.", 4),
    ]
  },
  mix: {
    1: [
      week10Row("A story pot split between cash and two bags of shops means…", ["the cash is still there if a bag falls", "both parts are the same thing", "the cash becomes a share overnight"], 0, "The calm part does not vanish with the bag. That is why a mix is softer.", 2),
      week10Row("Putting every pound in the shop that fell last week means…", ["that shop decides the whole story", "you are safer", "the pot cannot fall"], 0, "One basket is one risk. Last week is not a promise.", 3),
    ],
    2: [
      week10Row("If the wobbly part rises and the cash part does not, the whole pot…", ["rises by less than the wobbly part", "must rise by the same amount", "is deleted"], 0, "The cash is still there. That is why a mix is a softer landing.", 3),
    ],
    3: [
      week10Row("Rewriting the mix because of one noisy day is…", ["letting a noisy day write the plan", "the calm plan", "free"], 0, "The mix was chosen on a quiet day. One noisy day is not that day.", 4),
    ]
  },
  fees: {
    1: [
      week10Row("A charge taken once a year for looking after a pot is still…", ["a fee", "interest arriving", "a badge"], 0, "A fee leaves the pot. It is not growth.", 2),
      week10Row("In this story, a fee of £1 on a £20 pot is…", ["a twentieth of that pot", "nothing", "interest of £1"], 0, "£1 is 5p in every pound of that pot. You can see it without a formula.", 3),
    ],
    2: [
      week10Row("Two bags that hold the same shops, where one bag charges less each year, are…", ["not the same deal", "identical", "a promise the cheaper one grows faster"], 0, "The shops may match. The charge does not. The dearer bag keeps less.", 3),
    ],
    3: [
      week10Row("Asking a parent 'what does this take out each year?' is…", ["a useful question for a parent", "rude", "the same as picking a winner"], 0, "The cost can be known. The future price cannot.", 4),
    ]
  },
  patience: {
    1: [
      week10Row("The plan you wrote before a noisy week is for…", ["the noisy week", "throwing away", "a stranger in a link"], 0, "You wrote it so a noisy week would not write a new plan. Read it first.", 2),
      week10Row("These Boxing-week pocket-money lessons still do not…", ["tell a child to buy a named shop", "explain that prices can fall", "mention fees"], 0, "Ideas only. A parent decides about real money.", 3),
    ],
    2: [
      week10Row("A noisy month followed by a quiet month is…", ["two months, not a ruined plan", "proof the habit was wrong", "the same as spending the pot"], 0, "The plan expected a noisy month. One noisy month is not the whole story.", 3),
    ],
    3: [
      week10Row("Changing the long money pot because a video was exciting…", ["lets the video write the plan", "is required by this lesson", "removes fees"], 0, "A video is allowed. It is not an instruction. A parent decides.", 4),
    ]
  },
  "i-need": {
    1: [
      week10Row("A winter coat that still fits, and a sticker album, are…", ["a need and a want", "both needs", "both savings"], 0, "A coat you can wear in winter is a need. The album can wait.", 2),
      week10Row("The money for a riding lesson that is already booked stays…", ["with that lesson", "in a story about coins", "in a link a stranger sent"], 0, "A booking has a date. It is not the long pot.", 2),
    ]
  },
  "i-wait": {
    1: [
      week10Row("Waiting until next week before a want means…", ["you can see if you still want it", "the shop must reserve it", "you have broken a rule"], 0, "A week is a fair test. You can still say yes afterwards.", 2),
      week10Row("A shop sign that says 'last chance' is…", ["the shop hurrying you", "an order", "a bank"], 0, "Hurry is a selling trick. You can still ask and wait.", 2),
    ]
  },
  "i-ask": {
    1: [
      week10Row("A message that says you have won a prize, and asks for a parent's PIN, is…", ["shown to a parent, and not filled in", "filled in, to be polite", "interest"], 0, "A prize that needs a PIN is a common trick. Do not type the number.", 2),
      week10Row("A password for a grown-up's bank account is…", ["not yours to say out loud", "a handy thing to tell a friend", "the same as pocket money"], 0, "The password is not yours. You do not say it, and you do not type it.", 2),
    ]
  }
};

function installWeek10() {
  if (installWeek10.done) return;
  installWeek10.done = true;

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
    Object.keys(WEEK10_KART).forEach((skill) => {
      if (!GEORGE_KART_BANK[skill]) return;
      Object.keys(WEEK10_KART[skill]).forEach((stage) => {
        pushRows(GEORGE_KART_BANK, skill, Number(stage), WEEK10_KART[skill][stage]);
      });
    });
  }
  if (typeof GEORGE_INVEST_BANK !== "undefined") {
    Object.keys(WEEK10_INVEST).forEach((skill) => {
      if (!GEORGE_INVEST_BANK[skill]) return;
      Object.keys(WEEK10_INVEST[skill]).forEach((stage) => {
        pushRows(GEORGE_INVEST_BANK, skill, Number(stage), WEEK10_INVEST[skill][stage]);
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
      if (q && q.week === 10 && typeof q.ramp !== "number") q.ramp = ramp;
      mod.practice.push(q);
      have.add(key);
    });
  }

  Object.keys(WEEK10_CORE).forEach((subject) => {
    Object.keys(WEEK10_CORE[subject]).forEach((skill) => {
      Object.keys(WEEK10_CORE[subject][skill]).forEach((stage) => {
        pushModuleQuestions(subject, skill, stage, WEEK10_CORE[subject][skill][stage]);
      });
    });
  });

  ["k-brief", "k-rain", "k-cheer"].forEach((skill) => {
    const pack = WEEK10_KART[skill] && WEEK10_KART[skill][1];
    if (!pack) return;
    pushModuleQuestions(
      "karting",
      skill,
      1,
      pack.map((row) => week10Multi(row[0], row[1], row[2], row[3]))
    );
  });
  ["i-need", "i-wait", "i-ask"].forEach((skill) => {
    const pack = WEEK10_INVEST[skill] && WEEK10_INVEST[skill][1];
    if (!pack) return;
    pushModuleQuestions(
      "investing",
      skill,
      1,
      pack.map((row) => week10Multi(row[0], row[1], row[2], row[3]))
    );
  });
}

installWeek10();
