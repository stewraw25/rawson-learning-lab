/**
 * Week of 12 December 2026 — fresh questions.
 * First steps stays easy. Intermediate is one step up.
 * Secure is still primary school: no letters standing for numbers,
 * and no secondary-school science.
 * Nothing here repeats a question the children already have.
 * Saved ticks, stars and badges are left alone.
 */
function week8Multi(q, options, answer, explain, passage) {
  const item = {
    q: q,
    type: "multi",
    options: options,
    answer: answer,
    explain: explain,
    stage: "both",
    week: 8,
  };
  if (passage) item.passage = passage;
  return item;
}

function week8Typed(q, answer, explain) {
  return {
    q: q,
    type: "typed",
    answer: String(answer),
    explain: explain,
    stage: "both",
    week: 8,
  };
}

function week8Row(q, options, answer, explain, diff) {
  return [q, options, answer, explain, diff || 2, 8];
}

const WEEK8_CORE = {
  maths: {
    number: {
      1: [
        week8Typed("What number comes before 80?", "79", "Count back one step: 80, then 79."),
        week8Multi("Of 28, 82, 8 and 80, which count is the smallest?", ["28", "82", "8", "80"], 2, "8 is smaller than 28, 80 and 82."),
      ],
      2: [
        week8Typed("What is 100 more than 450?", "550", "Adding 100 changes the hundreds digit: 450 + 100 = 550."),
      ],
      3: [
        week8Typed("What number is 3000 + 400 + 5?", "3405", "3 thousands, 4 hundreds and 5 ones make 3405."),
      ],
    },
    operations: {
      1: [
        week8Typed("What is 23 − 9?", "14", "Start at 23 and count back 9. You land on 14."),
        week8Typed("What is 3 × 8?", "24", "Three groups of 8 make 24. Count 8, 16, 24."),
      ],
      2: [
        week8Typed("What is 36 ÷ 4?", "9", "Four nines are 36, so 36 ÷ 4 = 9."),
      ],
      3: [
        week8Typed("What is 11 × 5?", "55", "Eleven fives are 55. You can add 5 eleven times if you prefer."),
      ],
    },
    fractions: {
      1: [
        week8Typed("What is half of 38?", "19", "Half means two equal parts. 38 ÷ 2 = 19."),
        week8Typed("What is a quarter of 52?", "13", "A quarter is 4 equal parts. 52 ÷ 4 = 13."),
      ],
      2: [
        week8Typed("What is 1/2 of 46?", "23", "One half means divide by 2. 46 ÷ 2 = 23."),
      ],
      3: [
        week8Typed("What is 1/5 of 45?", "9", "One fifth means divide by 5. 45 ÷ 5 = 9."),
      ],
    },
    algebra: {
      1: [
        week8Typed("How many more do you need if you have 6 and you want 15?", "9", "6 and 9 more make 15. Count on if you want to."),
        week8Typed("How many more do you need if you have 7 and you want 16?", "9", "7 and 9 more make 16. No letter is needed."),
      ],
      2: [
        week8Typed("What is 7 × 6?", "42", "Seven groups of 6 make 42. Count 6, 12, 18, 24, 30, 36, 42."),
      ],
      3: [
        week8Typed("Count in fives: 25, 30, 35, 40. What comes next?", "45", "The pattern adds 5 each time. 40 and 5 more is 45."),
      ],
    },
    geometry: {
      1: [
        week8Typed("Count the corners on a hexagon.", "6", "A hexagon has 6 corners. Touch each one as you count."),
        week8Multi("Which of these shapes has six sides?", ["A hexagon", "A square", "A triangle"], 0, "A hexagon has 6 sides. A square has 4. A triangle has 3."),
      ],
      2: [
        week8Typed("A rectangle is 8 cm long and 5 cm wide. What is the perimeter in cm?", "26", "Go all the way round: 8 + 5 + 8 + 5 = 26 cm."),
      ],
      3: [
        week8Typed("A square rug has sides of 7 cm. What is the area in square centimetres?", "49", "Area of this square is side times side. 7 × 7 = 49."),
      ],
    },
    data: {
      1: [
        week8Multi("Two full tally gates, plus one extra mark, count as…", ["2", "11", "10"], 1, "Each gate is 5. Two gates are 10, and one extra mark makes 11."),
        week8Typed("There are 9 green pencils and 6 yellow pencils. How many pencils altogether?", "15", "9 and 6 more is 15 pencils."),
      ],
      2: [
        week8Typed("The numbers are 2, 20 and 6. What is the range?", "18", "Range is biggest minus smallest. 20 − 2 = 18."),
      ],
      3: [
        week8Typed("The numbers are 7, 3, 7, 5 and 7. What is the mode?", "7", "7 appears three times. The others appear once, so 7 is the mode."),
      ],
    },
    "y-place": {
      1: [
        week8Typed("In 92, how many tens are there?", "9", "The 9 is in the tens place, so there are 9 tens."),
        week8Typed("What number is 7 tens and 4 ones?", "74", "7 tens is 70, and 4 more is 74."),
      ],
      2: [
        week8Typed("What number is 500 + 60 + 3?", "563", "5 hundreds, 6 tens and 3 ones make 563."),
      ],
      3: [
        week8Typed("In 2800, what is the thousands digit?", "2", "2800 is 2 thousands and 8 hundreds. The thousands digit is 2."),
      ],
    },
    "y-bonds": {
      1: [
        week8Typed("What do you add to 4 to make 20?", "16", "4 and 16 make 20. Count on from 4 if you want to."),
        week8Multi("Which of these number pairs adds up to 10?", ["6 and 4", "6 and 5", "7 and 2"], 0, "6 and 4 make 10. 6 and 5 make 11. 7 and 2 make 9."),
      ],
      2: [
        week8Typed("What do you add to 28 to make 100?", "72", "28 and 72 make 100. Count on from 28 if that helps."),
      ],
      3: [
        week8Typed("What do you add to 180 to make 1000?", "820", "180 and 820 make 1000. Count on from 180 if you want to."),
      ],
    },
    "y-add": {
      1: [
        week8Typed("What is 16 + 7?", "23", "16 and 7 more is 23. You can count on from 16."),
        week8Typed("What is 13 + 6?", "19", "13 and 7 make 20, so 13 and 6 is one less: 19."),
      ],
      2: [
        week8Typed("What is 58 + 20?", "78", "58 and 2 tens is 78."),
      ],
      3: [
        week8Typed("What is 318 + 40?", "358", "The tens go from 1 to 5. 318 + 40 = 358."),
      ],
    },
    "y-sub": {
      1: [
        week8Typed("What is 15 − 9?", "6", "Count back 9 from 15. You land on 6."),
        week8Typed("What is 16 − 9?", "7", "16 take away 9 is 7."),
      ],
      2: [
        week8Typed("What is 150 − 60?", "90", "15 tens take away 6 tens is 9 tens, which is 90."),
      ],
      3: [
        week8Typed("What is 5000 − 700?", "4300", "50 hundreds take away 7 hundreds is 43 hundreds, which is 4300."),
      ],
    },
    "y-count": {
      1: [
        week8Typed("Five groups of 2. How many is that?", "10", "Five groups of 2 make 10. Count 2, 4, 6, 8, 10."),
        week8Multi("Which of these counts can be split into twos with nothing left over?", ["11", "18", "15"], 1, "18 splits into twos. 11 and 15 each leave one over."),
      ],
      2: [
        week8Typed("What is 6 × 8?", "48", "Six eights are 48. Count on in eights if you want to."),
      ],
      3: [
        week8Typed("What is 14 × 3?", "42", "14 and 14 and 14 is 42. Three groups of 14."),
      ],
    },
    "y-share": {
      1: [
        week8Typed("18 carrots shared between 6 ponies. How many each?", "3", "6 equal groups in 18 is 3 each. 18 ÷ 6 = 3."),
        week8Typed("20 shared into 4 equal groups. How many in each?", "5", "Twenty shared into 4 equal groups is 5 each. 20 ÷ 4 = 5."),
      ],
      2: [
        week8Typed("What is 49 ÷ 7?", "7", "Seven sevens are 49, so 49 ÷ 7 = 7."),
      ],
      3: [
        week8Typed("What is 96 ÷ 8?", "12", "Eight twelves are 96, so 96 ÷ 8 = 12."),
      ],
    },
    "y-money": {
      1: [
        week8Typed("How many pence are in £9?", "900", "£1 is 100 pence, so £9 is 900 pence."),
        week8Multi("10p and 5p together make…", ["15p", "50p", "£15"], 0, "10 and 5 more is 15 pence. That is not £15."),
      ],
      2: [
        week8Typed("You pay 40p with £1. How many pence change?", "60", "100 pence take away 40 pence is 60 pence."),
      ],
      3: [
        week8Typed("What is half of 18 pounds?", "9", "Half of 18 pounds is 9 pounds. This is a practice sum."),
      ],
    },
    "y-time": {
      1: [
        week8Multi("Quarter to 6 is…", ["5:45", "6:15", "6:45"], 0, "Quarter to means 15 minutes before the hour, so 5:45."),
        week8Typed("How many minutes are in 5 hours?", "300", "One hour is 60 minutes, so 5 hours is 300 minutes."),
      ],
      2: [
        week8Typed("Half past the hour is how many minutes after that hour?", "30", "A half of 60 minutes is 30 minutes. Half past means those 30 minutes."),
      ],
      3: [
        week8Typed("A feed check starts at 9:10 and ends at 9:50. How many minutes is that?", "40", "From 9:10 to 9:50 is 40 minutes."),
      ],
    },
    "y-measure": {
      1: [
        week8Typed("How many centimetres are in 8 metres?", "800", "One metre is 100 centimetres, so 8 metres is 800 centimetres."),
        week8Multi("Which jug holds more, if the labels are honest?", ["3 litres of water", "300 millilitres of water", "They hold the same"], 0, "3 litres is 3000 millilitres, which is much more than 300 millilitres."),
      ],
      2: [
        week8Typed("How many millilitres are in 5 litres?", "5000", "One litre is 1000 millilitres, so 5 litres is 5000 millilitres."),
      ],
      3: [
        week8Typed("A rectangle is 7 cm long and 5 cm wide. What is the area in square centimetres?", "35", "Area here is length times width. 7 × 5 = 35."),
      ],
    },
    "y-shape2": {
      1: [
        week8Multi("Which of these shapes has exactly six sides?", ["A hexagon", "A square", "A triangle"], 0, "A hexagon has 6 sides. A square has 4. A triangle has 3."),
        week8Typed("A hexagon has how many sides if you count all the way round?", "6", "A hexagon has 6 sides. You can count them around the shape."),
      ],
      2: [
        week8Typed("A triangle has sides of 5 cm, 5 cm and 6 cm. What is the perimeter in cm?", "16", "Add every side. 5 + 5 + 6 = 16 cm."),
      ],
      3: [
        week8Multi("Which name is used for an angle smaller than a right angle?", ["Acute", "A pictogram", "A litre"], 0, "A right angle is a square corner. A smaller opening is called acute."),
      ],
    },
  },
  english: {
    grammar: {
      1: [
        week8Multi("Which word is the verb in 'Bella brushes the pony gently'?", ["Bella", "brushes", "pony"], 1, "Brushes is the doing word. Gently tells how. That doing word is the verb."),
        week8Multi("Which line about the kart is ready to stand as a sentence?", ["The kart stopped.", "Stopped fast", "Kart"], 0, "It starts with a capital, ends with a full stop, and can stand on its own."),
      ],
      2: [
        week8Multi("Which sentence has the verb that matches the poodles?", ["The poodles is sleepy.", "The poodles are sleepy.", "The poodles was sleepy."], 1, "Poodles is plural, so the verb is are, not is."),
      ],
      3: [
        week8Multi("Which word is the adjective in 'the noisy marshal'?", ["noisy", "the", "marshal"], 0, "Noisy describes the marshal. A describing word is an adjective."),
      ],
    },
    punctuation: {
      1: [
        week8Multi("Which of these lines asks a question about the hay net?", ["Where is the hay net?", "The hay net is by the door.", "Hay net on the hook"], 0, "A question asks something and ends with a question mark."),
        week8Multi("Which spelling of friend is the real English word?", ["friend", "freind", "frend"], 0, "Friend is spelled f-r-i-e-n-d."),
      ],
      2: [
        week8Multi(
          "Which line separates the coins with commas?",
          ["He counted 1p, 2p and 5p.", "He counted 1p 2p and 5p.", "He counted, 1p 2p and 5p"],
          0,
          "Commas separate the items. The last pair can use and."
        ),
      ],
      3: [
        week8Multi(
          "Which sentence shows that the helmet belongs to one driver?",
          ["The driver's helmet is red.", "The drivers helmet is red.", "The driver helmet is red?"],
          0,
          "The helmet belongs to the driver, so driver's takes an apostrophe."
        ),
      ],
    },
    vocabulary: {
      1: [
        week8Multi("What does calm mean?", ["Quiet and steady", "Very angry", "Very late"], 0, "Calm means quiet and steady, like a soft voice in the stable."),
        week8Multi("Which word means the opposite of full?", ["Empty", "Packed", "Bursting"], 0, "Empty is the opposite of full. Packed and bursting are still full words."),
      ],
      2: [
        week8Multi("Which word means the same as huge?", ["Enormous", "Tiny", "Soft"], 0, "Enormous and huge mean almost the same thing. They are synonyms."),
      ],
      3: [
        week8Multi("In 'the lane was deserted', deserted means…", ["with nobody there", "a type of feed", "a full stop"], 0, "Here deserted means with nobody there. Read the word in the sentence."),
      ],
    },
    reading: {
      1: [
        week8Multi(
          "What did the pony pull from the net?",
          ["Hay", "A rope toy", "A newspaper"],
          0,
          "The passage says the pony pulled hay from the net. That is the fact to find.",
          "After the ride, the pony pulled hay from the net and chewed."
        ),
        week8Multi(
          "Who checked the chin strap?",
          ["George", "The hay net", "The piggy bank"],
          0,
          "The passage says George checked the chin strap.",
          "Before the kart moved, George checked the chin strap and nodded."
        ),
      ],
      2: [
        week8Multi(
          "Why did George lift off before the hairpin?",
          ["The kart in front had spun", "He wanted a new name", "The flag was a noun"],
          0,
          "The sentence gives the reason: the kart in front had spun.",
          "The kart in front had spun, so George lifted off before the hairpin."
        ),
      ],
      3: [
        week8Multi(
          "What can you tell from the closed gate, even though nobody says it?",
          ["The horses should stay in the field", "The gate can fly", "The gate is a verb"],
          0,
          "A closed gate keeps the horses in. That is a simple inference.",
          "Bella looked at the field gate. It was closed."
        ),
      ],
    },
    writing: {
      1: [
        week8Multi("Which line can stand alone as a sentence about a bucket?", ["The bucket tipped.", "Tipped by the door", "Bucket"], 0, "It can stand on its own. It has a what and a doing word."),
        week8Multi(
          "Which opening about the visor is written correctly for the start of a sentence?",
          ["Before the session I wiped the visor.", "before the session I wiped the visor.", "before the session"],
          0,
          "A sentence starts with a capital letter, including the first word."
        ),
      ],
      2: [
        week8Multi(
          "Which sentence tells you why the rug stayed off?",
          ["Bella left the rug off because the pony was warm.", "Bella left the rug off.", "Rug warm"],
          0,
          "Because tells the reader the reason."
        ),
      ],
      3: [
        week8Multi(
          "Which is the best topic sentence for a paragraph about a chin strap?",
          ["The chin strap is fastened before the kart moves.", "Anyway.", "Strap"],
          0,
          "A topic sentence says what the whole paragraph is about."
        ),
      ],
    },
    "y-caps": {
      1: [
        week8Multi(
          "Which line about the pony is a finished statement?",
          ["the pony snorted", "The pony snorted.", "The pony snorted"],
          1,
          "A statement starts with a capital letter and ends with a full stop."
        ),
        week8Multi("Which place name is written with the right capitals?", ["aintree racecourse", "Aintree Racecourse", "place"], 1, "Aintree Racecourse is a name, so the main words start with capitals."),
      ],
      2: [
        week8Multi("Which line keeps I as a capital in the middle of the sentence?", ["Then I folded the spare rope.", "Then i folded the spare rope.", "folded the spare rope i"], 0, "The word I is always a capital, even when it is not the first word."),
      ],
      3: [
        week8Multi(
          "Which line uses capitals for the day names, not for ordinary words?",
          ["On Monday and Tuesday the yard is quiet.", "On monday and tuesday The Yard is quiet.", "on Monday And tuesday the yard is quiet"],
          0,
          "Days take a capital. Ordinary words in the middle do not."
        ),
      ],
    },
    "y-nouns": {
      1: [
        week8Multi("Which word is a noun in 'The visor is clear'?", ["visor", "is", "clear"], 0, "Visor is a thing you can name. That is the noun."),
        week8Multi("Which of these words names a thing you can hold?", ["Stirrup", "Slowly", "And"], 0, "A stirrup is a thing. Slowly tells how. And joins words."),
      ],
      2: [
        week8Multi("Which of these is a person's name, so it needs a capital?", ["george", "George", "driver"], 1, "George is a person's name, so it is a proper noun and takes a capital."),
      ],
      3: [
        week8Multi(
          "Which sentence has a collective noun for a group of ponies?",
          ["The herd waited at the trough.", "Waited quietly.", "Softly"],
          0,
          "Herd names a group. A word for a group is a collective noun."
        ),
      ],
    },
    "y-verbs": {
      1: [
        week8Multi("Which word is the verb in 'The pony grazes'?", ["pony", "grazes", "The"], 1, "Grazes is the doing word. That is the verb."),
        week8Multi("Which of these words is something a pony can do?", ["Graze", "Bucket", "Helmet"], 0, "Graze is something a pony can do. Bucket and helmet are things."),
      ],
      2: [
        week8Multi("Which sentence shows the bucket job is already done?", ["Bella filled the bucket.", "Bella fills the bucket.", "Bella filling"], 0, "Filled tells us the job is already done. That is the past tense."),
      ],
      3: [
        week8Multi(
          "Which sentence about the kart uses a powerful verb instead of a weak one?",
          ["The kart skidded on the wet line.", "The kart went on the wet line.", "Kart line"],
          0,
          "Skidded shows the reader what happened. Went is weaker."
        ),
      ],
    },
    "y-adj": {
      1: [
        week8Multi("Which word describes the bucket in 'a heavy bucket'?", ["heavy", "a", "bucket"], 0, "Heavy describes the bucket. A describing word is an adjective."),
        week8Multi("Which of these words describes how something looks or feels?", ["Muddy", "Gate", "Trot"], 0, "Muddy describes something. Gate is a thing. Trot is a doing word."),
      ],
      2: [
        week8Multi("Which word tells you how the field feels underfoot?", ["A soggy field", "A field", "The field"], 0, "Soggy tells you the feel. The other lines do not describe it."),
      ],
      3: [
        week8Multi(
          "Which pair of adjectives is in a sensible order for a rug?",
          ["a thick grey rug", "a grey thick rug", "rug thick grey a"],
          0,
          "Size or weight usually comes before colour. A thick grey rug sounds natural."
        ),
      ],
    },
    "y-join": {
      1: [
        week8Multi(
          "Which sentence uses and to join two pit-lane jobs?",
          ["George zipped the suit and tied his hair.", "George zipped the suit.", "Zipped and"],
          0,
          "And joins two jobs he did. Both parts belong in the same sentence."
        ),
        week8Multi("Which joining word shows that the second idea is different?", ["but", "visor", "slowly"], 0, "But joins ideas and shows a difference. Visor is a thing. Slowly tells how."),
      ],
      2: [
        week8Multi(
          "Which line uses because to explain the sour bucket?",
          ["Bella changed the bucket because the water smelled sour.", "Bella changed the bucket.", "Because"],
          0,
          "Because answers why. The water smelled sour, so she changed it."
        ),
      ],
      3: [
        week8Multi(
          "Which sentence uses when to name the moment the karts slowed?",
          ["When the red flag came out, the karts slowed.", "The karts slowed.", "When"],
          0,
          "When tells the reader the moment. The red flag coming out is that moment."
        ),
      ],
    },
    "y-spell": {
      1: [
        week8Multi("Which of these is the real spelling of the past of say?", ["said", "sed", "sayed"], 0, "Said is the usual spelling for the past of say."),
        week8Multi("Which spelling of should is the real word?", ["should", "shoud", "shuld"], 0, "The word should is spelled s-h-o-u-l-d."),
      ],
      2: [
        week8Multi("Which word means 'they are'?", ["they're", "their", "there"], 0, "They're is short for they are. Their shows belonging. There is a place."),
      ],
      3: [
        week8Multi("Which line uses the British spelling of favourite and colour?", ["My favourite colour is green.", "My favorite color is green.", "favourite colour is"], 0, "In Britain we write favourite and colour."),
      ],
    },
    "y-read": {
      1: [
        week8Multi(
          "Where had George left the helmet?",
          ["On the bench", "In the trough", "On the Moon"],
          0,
          "The passage says the helmet was on the bench.",
          "George left the helmet on the bench beside the pit wall."
        ),
        week8Multi(
          "What was empty?",
          ["The water bucket", "The sky", "The verb"],
          0,
          "The passage says the water bucket was empty.",
          "Bella saw that the water bucket was empty and went to the tap."
        ),
      ],
      2: [
        week8Multi(
          "Why did Bella wait at the gate?",
          ["The horses were still loose", "The gate wanted a story", "A comma fell off"],
          0,
          "The sentence gives the reason: the horses were still loose.",
          "The horses were still loose, so Bella waited at the gate."
        ),
      ],
      3: [
        week8Multi(
          "What can you tell about the pony that turns its ears towards a new sound?",
          ["It is listening", "It has already finished its feed", "It is a kart"],
          0,
          "Ears turning towards a sound means the pony is listening. That is a simple inference.",
          "When the wheelbarrow rattled, the pony turned its ears."
        ),
      ],
    },
    "y-sent": {
      1: [
        week8Multi("Which of these is a finished sentence about the visor?", ["The visor steamed.", "The visor", "Steamed softly"], 0, "A sentence has a who or what, and a doing word, and it finishes."),
        week8Multi("Which line tells someone to do something with the gate?", ["Shut the gate.", "The gate is heavy.", "Is the gate shut?"], 0, "A command tells someone to do something. It can end with a full stop."),
      ],
      2: [
        week8Multi("Which line shows a strong feeling about a clean lap?", ["What a tidy lap!", "The lap was tidy.", "Was the lap tidy?"], 0, "An exclamation shows a strong feeling and ends with an exclamation mark."),
      ],
      3: [
        week8Multi(
          "Which line joins two whole ideas about the chin strap?",
          ["The chin strap was loose and George fastened it.", "The chin strap.", "Fastened"],
          0,
          "A compound sentence joins two clauses that could each stand alone."
        ),
      ],
    },
  },
  science: {
    biology: {
      1: [
        week8Multi("Which one of these can grow?", ["A sunflower", "A plastic cone", "A metal bit"], 0, "A sunflower is a plant and can grow. A cone and a bit cannot."),
        week8Multi("Animals have to eat because they…", ["cannot make food the way a leaf can", "are the same as stones", "stop needing water by rule"], 0, "Animals eat food. Most plants use light to help make theirs."),
      ],
      2: [
        week8Multi("Which body part takes air in and out?", ["The lungs", "The hoof", "The mane"], 0, "The lungs sit in the chest and take air in and out."),
      ],
      3: [
        week8Multi("A herbivore, in a food chain, gets its food from…", ["plants", "only other animals", "only soil"], 0, "A herbivore eats plants. A carnivore eats other animals."),
      ],
    },
    chemistry: {
      1: [
        week8Multi("A puddle of water left overnight in a freezer will…", ["freeze into ice", "become a pony", "turn into a flag"], 0, "Cold can turn liquid water into solid ice. Warmth can melt it again."),
        week8Multi("Which material is a good choice for a bucket that must hold water?", ["Plastic that does not leak", "A paper tissue", "A biscuit"], 0, "A water bucket must hold water. Tissue goes soggy. The job picks the material."),
      ],
      2: [
        week8Multi("A square of chocolate kept in a warm pocket will…", ["soften and melt", "become a metal", "freeze harder"], 0, "Warmth can turn a solid into a liquid. Cooling can set it again."),
      ],
      3: [
        week8Multi("Salt stirred into warm water will…", ["dissolve, so you may not see the grains", "become a new animal", "turn the water into wood"], 0, "Salt dissolves. The salt is still there, even when you cannot see the grains."),
      ],
    },
    physics: {
      1: [
        week8Multi("A pull on a lead rope can make a horse…", ["step towards you", "turn into a plant", "lose its need for a force"], 0, "A pull is a force. It can start something moving towards you."),
        week8Multi("Which one of these is a push, not a pull?", ["Pressing a stable door shut", "A habitat", "A comma"], 0, "A push moves something away from you. It is a force."),
      ],
      2: [
        week8Multi("The Moon looks bright at night because it…", ["reflects light from the Sun", "eats hay like a pony", "is a type of verb"], 0, "The Moon is not a light source of its own. It reflects the Sun's light."),
      ],
      3: [
        week8Multi("Compared with a rough yard, a smoother path usually means…", ["less friction, so things slide further", "more friction, so things stop at once", "the object becomes a gas"], 0, "Smooth surfaces rub less. Less friction lets a thing slide further."),
      ],
    },
    method: {
      1: [
        week8Multi("In a fair test of two feeds, you change…", ["only the feed", "the pony, the time and the scoop all at once", "the date on the page instead of the test"], 0, "If you change two things, you cannot tell which one mattered."),
        week8Multi("In a science test, the result is…", ["what you measured, written after the test", "the guess you wrote first", "a type of saddle"], 0, "The prediction comes first. The result is what you then measure."),
      ],
      2: [
        week8Multi(
          "You test which bucket stays cooler in the sun. What should stay the same?",
          ["How much water you start with, and where you stand them", "The colour of the bucket, on purpose, as a second change", "The name of the test"],
          0,
          "The buckets can differ. The water and the place should be the same."
        ),
      ],
      3: [
        week8Multi(
          "If a measurement looks wildly different from the others, you should…",
          ["measure it again and keep every result", "rub it out and write the one you expected", "change the prediction so it matches"],
          0,
          "A strange number is a reason to check, not a reason to hide it."
        ),
      ],
    },
    "y-alive": {
      1: [
        week8Multi("Which one can move, grow and have young?", ["A robin", "A stone", "A helmet"], 0, "A robin is living. A stone and a helmet are not."),
        week8Multi("A non-living thing is one that…", ["does not grow, move by itself or have young", "always needs a drink", "turns into a flag"], 0, "Stones do not grow or have young. That is how you spot something non-living."),
      ],
      2: [
        week8Multi("A beetle is an invertebrate because it has…", ["no backbone", "a saddle", "lungs like a horse"], 0, "Invertebrates have no backbone. A beetle is an insect, so it has no backbone."),
      ],
      3: [
        week8Multi("A frog's life goes through which order?", ["Egg, then tadpole, then frog", "Only a helmet", "A pit stop"], 0, "The same animal, different stages. The egg comes before the tadpole."),
      ],
    },
    "y-plants": {
      1: [
        week8Multi("The roots of a plant usually…", ["take in water", "make the flower steer", "replace the Sun"], 0, "Roots take in water and hold the plant. The stem holds the leaves up."),
        week8Multi("A leaf is useful to a plant because it…", ["catches light", "is a shoe", "is a steering wheel"], 0, "The leaves catch the light that helps the plant make food."),
      ],
      2: [
        week8Multi("A seed given water and warmth may…", ["start to grow", "stay a stone forever by rule", "turn into a kart"], 0, "Many seeds need water and warmth before they germinate."),
      ],
      3: [
        week8Multi("Pollen carried from one flower to another can help a plant…", ["make seeds", "do a pit stop", "melt"], 0, "Pollination lets many plants make seeds. That is how they make the next plant."),
      ],
    },
    "y-body": {
      1: [
        week8Multi("The heart sits in which part of the body?", ["In the chest", "In a boot", "In a helmet"], 0, "The heart sits in the chest and pumps blood around the body."),
        week8Multi("The skeleton is useful because the bones…", ["hold the body up", "make food like a leaf", "replace water"], 0, "Bones make a skeleton that supports you. They do not make food."),
      ],
      2: [
        week8Multi("The knee is useful because it…", ["lets the leg bend", "pumps blood on its own as the heart", "melts"], 0, "A joint is where bones meet and can move. The knee is a joint."),
      ],
      3: [
        week8Multi("The job of the lungs is…", ["taking air in and out", "pumping blood as the only job", "making the skeleton green"], 0, "The lungs are for breathing. The heart is a different job."),
      ],
    },
    "y-mats": {
      1: [
        week8Multi("Which material keeps water out?", ["A rubber boot", "A sponge", "A paper towel"], 0, "Rubber keeps water out. A sponge soaks water up."),
        week8Multi("Wood is a good choice for a stable door because it…", ["can be strong and shaped", "is a liquid you drink", "is invisible and also soft like cloth"], 0, "The job needs something strong that can be made into a door. Wood can do that."),
      ],
      2: [
        week8Multi("A material that bends without snapping is…", ["flexible", "always magnetic", "a gas"], 0, "Flexible means it can bend. Rigid means it keeps its shape."),
      ],
      3: [
        week8Multi("A metal gate left in the sun feels hotter to the hand than a wooden gate because metal…", ["lets heat through more easily", "is a liquid", "turns into ice"], 0, "Heat travels more easily through metal than through wood."),
      ],
    },
    "y-push": {
      1: [
        week8Multi("To stop a ball that is already rolling you need…", ["a force", "a louder name", "no force at all"], 0, "A force can slow something down. A hand or the ground can be that force."),
        week8Multi("Two magnets can pull together when…", ["the ends that attract are facing", "they are made of paper", "you switch gravity off"], 0, "Some ends of magnets pull towards each other. That pull is a force."),
      ],
      2: [
        week8Multi("A hoof pick left on a shelf stays there until…", ["a force moves it", "a comma pushes it", "a yellow flag pulls it"], 0, "Things stay still until a force acts. Gravity is already balanced by the shelf."),
      ],
      3: [
        week8Multi("A boot sliding on a rough yard stops sooner than on ice because…", ["friction is bigger", "friction has been made smaller", "the yard is the same as ice"], 0, "A rough yard rubs more. More friction means the boot stops sooner."),
      ],
    },
    "y-home": {
      1: [
        week8Multi("A habitat is the place a living thing…", ["finds what it needs", "uses as a full stop", "uses as a steering wheel"], 0, "A habitat supplies food, water and shelter."),
        week8Multi("Which living thing could use a pond as the place it lives?", ["A frog", "A helmet", "A question mark"], 0, "Frogs can feed and shelter by ponds. A pond can be part of their habitat."),
      ],
      2: [
        week8Multi("In the chain grass → rabbit → fox, the rabbit eats the…", ["grass", "fox", "arrow"], 0, "The arrow means 'is eaten by'. The grass is eaten by the rabbit."),
      ],
      3: [
        week8Multi("A hedgehog's spines help it survive because they…", ["protect it", "make it photosynthesise", "replace the need for a habitat"], 0, "An adaptation is a feature that helps something survive where it lives. Spines protect a hedgehog."),
      ],
    },
    "y-sky": {
      1: [
        week8Multi("We get night and then day because…", ["the Earth keeps spinning", "the Moon switches the Sun off", "a flag tells the sky"], 0, "The Earth turns. Your side faces away from the Sun, then faces it again."),
        week8Multi("When your side of the Earth is facing away from the Sun, it is…", ["night", "always summer", "a new planet"], 0, "Facing away from the Sun is night. Facing the Sun is day."),
      ],
      2: [
        week8Multi("One year is about how long the Earth takes to…", ["go once around the Sun", "spin once", "fill a bucket"], 0, "One trip around the Sun is about a year. One spin is about a day."),
      ],
      3: [
        week8Multi("In our solar system, the Sun is…", ["the star in the middle", "a planet like Earth", "a moon of Mars"], 0, "The Sun is the star. Earth is a planet that goes around it."),
      ],
    },
  },
  horses: {
    care: {
      1: [
        week8Multi("You approach a horse at the shoulder because…", ["they can see you there", "heels are the friendliest place", "a shout from behind is kinder"], 0, "A horse sees well to the side. The shoulder is a calmer place to arrive than the heels."),
        week8Multi("A horse that lifts a hind leg and looks back at its belly is…", ["asking for space, so you fetch an adult", "asking for a hug around the heels", "ready for a child to climb on"], 0, "A lifted hind leg can be a warning or a pain sign. Step away and fetch an adult."),
      ],
      2: [
        week8Multi("You notice a horse standing away from the others, not eating. You…", ["tell the person who knows that horse", "offer a double scoop to cheer them up", "ignore it until next week"], 0, "Standing apart and leaving food can matter. The yard decides. You do not invent a treatment."),
      ],
      3: [
        week8Multi("A swollen leg is…", ["reported the same day", "wrapped in any bandage you find", "left until it matches a picture"], 0, "A swelling can need a grown-up. The yard or the vet decides the next step."),
      ],
    },
    water: {
      1: [
        week8Multi("An empty water bucket at evening check is…", ["filled before you leave", "left for the morning", "tipped over the bed"], 0, "Water is a daily need. Empty means you fill it on that visit."),
        week8Multi("A bucket with bits of hay floating in it should be…", ["tipped and refilled", "used as a feed scoop", "left, because hay is a drink"], 0, "Hay in the water makes it a poor drink. Tip it and refill."),
      ],
      2: [
        week8Multi("A trough the horses cannot reach because the ground is frozen hard needs…", ["an adult to decide a safe drink", "to be left, because ice is a drink", "a handful of feed on top"], 0, "If they cannot drink, tell an adult. Do not invent a fix with feed."),
      ],
      3: [
        week8Multi("Two buckets, where one is always empty by evening and the other is still full, means…", ["you tell the yard, rather than guessing the horse is fine", "the empty one was a style", "you stop offering water"], 0, "A change in drinking can matter. The yard knows that horse. You report what you saw."),
      ],
    },
    feeding: {
      1: [
        week8Multi("You read the feed chart before you scoop because…", ["the amount can be different for each horse", "every horse gets the nearest scoop", "charts are decorations"], 0, "The chart is the instruction. A guess can be too much or too little."),
        week8Multi("You put the scoop back in its bin so that…", ["the next person uses the right one", "feeds can mix on the floor", "the door can stay open"], 0, "The right scoop belongs with the right feed. Mixing them is not the plan."),
      ],
      2: [
        week8Multi("A feed that smells sharp and looks damp is…", ["not fed", "shaken and used", "dried on a radiator"], 0, "A sharp smell and dampness mean it may have gone off. Tell someone and do not feed it."),
      ],
      3: [
        week8Multi("A horse that rushes the feed and then stands and looks uncomfortable is…", ["a reason to tell an adult straight away", "a reason to add another scoop", "fine if you offer a sweet"], 0, "Discomfort after food can be urgent. You do not add more. You fetch a grown-up."),
      ],
    },
    grooming: {
      1: [
        week8Multi("You pick out a hoof with…", ["a hoof pick, working towards the toe", "a body brush used as a knife", "the metal curry comb on the frog"], 0, "The hoof pick is for the hoof. You work the pick away from yourself, towards the toe."),
        week8Multi("The face is cleaned with…", ["a soft cloth or a soft brush", "a metal curry comb", "the hoof pick"], 0, "The face is sensitive. Soft tools only. The curry comb stays off the face."),
      ],
      2: [
        week8Multi("A hoof that feels hot compared with the other three is…", ["shown to an adult", "painted over", "ignored if the pony still walks"], 0, "One hot hoof can mean a problem. An adult decides. You do not treat it yourself."),
      ],
      3: [
        week8Multi("You find a rub under the browband. You…", ["tell an adult before the bridle goes back on", "tighten the browband to hide it", "cover it with more mud"], 0, "A rub can mean the bridle does not fit. Riding in it can make it worse."),
      ],
    },
    stable: {
      1: [
        week8Multi("You say the horse's name before you slide the bolt so that…", ["the horse knows you are there", "you can rush in quietly", "the bolt opens by itself"], 0, "Look, speak, then open. A horse at the door needs a moment."),
        week8Multi("Droppings left in the straw are…", ["skipped out", "left as a warm patch", "fed back to the horse"], 0, "A clean bed is part of the visit. Skip the droppings out."),
      ],
      2: [
        week8Multi("A broken board at horse height is…", ["reported before a hoof or a knee finds it", "a new window", "mended with baler twine by a child"], 0, "A broken board can cut. Tell an adult. Do not invent a repair."),
      ],
      3: [
        week8Multi("A stable with no airflow on a hot day can…", ["become stuffy, so the yard decides how to open it", "replace water", "be fixed by stuffing the window shut"], 0, "Horses need air. How far to open a window is a yard choice, not a guess."),
      ],
    },
    riding: {
      1: [
        week8Multi("Your heels, if you have been shown the seat, stay…", ["down, not jammed up by the pony's shoulder", "up by your knees on purpose", "out of the stirrups at trot"], 0, "A lower heel is the usual lesson. An instructor watches the detail."),
        week8Multi("You look up and ahead because…", ["the pony follows your eyes", "the ground is the only view", "the reins do the looking"], 0, "Eyes lead. Looking down tends to tip you forward."),
      ],
      2: [
        week8Multi("To slow from trot you…", ["sit tall and ask, as you were taught", "haul both reins to your chin", "drop the reins and hope"], 0, "The sit and the quiet ask are the lesson. A haul is not."),
      ],
      3: [
        week8Multi("Passing another horse in the school means you…", ["leave room and pass on the inside only if the instructor said so", "squeeze past with the stirrups touching", "cut across the middle"], 0, "Room is the rule. The instructor sets who passes where."),
      ],
    },
    tack: {
      1: [
        week8Multi("The saddle sits…", ["just behind the shoulder, not on the neck", "up on the neck", "over the hips"], 0, "Too far forward or too far back makes a sore. An adult checks the place."),
        week8Multi("You fasten the girth…", ["in stages, not yanked tight in one go", "as tight as you can on the first try", "after you have already trotted"], 0, "A girth comes up gradually. An adult confirms it before you go."),
      ],
      2: [
        week8Multi("A bit that is too high in the mouth, so the lips are wrinkled hard, is…", ["lowered by an adult", "left because it looks smart", "pulled higher"], 0, "A harsh wrinkle is a poor fit. You do not tighten it. An adult adjusts it."),
      ],
      3: [
        week8Multi("A rein that is frayed through is…", ["shown to an adult before you mount", "fine if you walk gently", "a reason to leave the hat off"], 0, "A frayed rein can snap. Do not mount on it. A hat is a separate rule and it stays on."),
      ],
    },
    history: {
      1: [
        week8Multi("A blacksmith who shoes horses is often called a…", ["farrier", "marshal", "team principal"], 0, "Shoes are fitted by a farrier. A child does not shoe a horse."),
        week8Multi("Before tractors, many farms used horses to…", ["pull tools and carts", "fly", "race karts"], 0, "Farm horses pulled. That is history, not a job for a child's pony."),
      ],
      2: [
        week8Multi("A mail coach on the old roads was pulled by…", ["horses changed along the route", "a kart engine", "a single flag"], 0, "Teams of horses pulled the coaches, and fresh horses waited at stages."),
      ],
      3: [
        week8Multi("Pit ponies, in history, were horses that…", ["worked underground pulling carts", "flew as the first job", "drove racing cars"], 0, "Pit ponies hauled in the mines. Remembering them is history, not a game."),
      ],
    },
    "h-lead": {
      1: [
        week8Multi("You walk beside the horse's shoulder, not…", ["in front, where a stop would walk over you", "where they can see you", "with the rope folded in your hand"], 0, "Beside the shoulder you can halt with them. In front, a step forward meets you."),
        week8Multi("A loop of spare rope around your hand is…", ["a trap if the horse pulls", "the safest hold", "what the chart asks"], 0, "Fold the spare. Do not wrap it. A pull must be able to slide free."),
      ],
    },
    "h-field": {
      1: [
        week8Multi("You walk around a group of loose horses, not…", ["through the middle of them", "along the fence where they can see you", "with the gate shut behind you"], 0, "The middle of a group is hooves and surprise. The long way is kinder."),
        week8Multi("Calling horses in with a bucket of feed you were not asked to bring is…", ["a muddle, because they crowd the gate", "the safest habit", "how you shut the gate"], 0, "Feed at a gate makes a rush. Use the yard's way of bringing them in."),
      ],
    },
    "h-rug": {
      1: [
        week8Multi("You fasten the chest clips before the fillet string so that…", ["the rug cannot slip back while you work", "the order does not matter", "the rug works undone"], 0, "The chest holds the rug forward. Then the fillet string keeps the back down."),
        week8Multi("A rug twisted so it pulls under the belly is…", ["straightened, not left to rub", "a style", "a sign to add another rug on top"], 0, "A twist rubs. Undo it, smooth it, and tell an adult if it keeps twisting."),
      ],
    },
  },
  f1: {
    "f-teams": {
      1: [
        week8Multi("In Formula 1, the people who change the tyres are…", ["part of the team", "the marshals in the grandstand", "the people waving the chequered flag"], 0, "The pit crew is part of the team. The driver is still the person in the seat."),
        week8Multi("In Formula 1, a race engineer is…", ["the person who talks the driver through the car", "a flag colour", "a type of tyre"], 0, "The race engineer works with the driver. They are not the person in the seat."),
      ],
      2: [
        week8Multi("A mechanic who builds the car does not, in the race…", ["steer it from the crowd", "stay part of the team", "hand the car to the driver"], 0, "The driver steers. The team builds and runs the car. A child does not borrow the radio."),
      ],
      3: [
        week8Multi("In Formula 1, a reserve driver is…", ["ready if the race driver cannot start", "automatically the race winner", "a marshal"], 0, "A reserve is cover for the seat. Starting the race is a separate decision."),
      ],
    },
    "f-flags": {
      1: [
        week8Multi("A green flag in Formula 1 means…", ["the track is clear to go, as the rules say", "danger, so do not overtake", "you have won the championship"], 0, "Green is the all-clear. Yellow is the caution."),
        week8Multi("A chequered flag is waved at…", ["the end of the session", "the start of a danger zone", "a horse on the track"], 0, "Chequered finishes the session. It is not a yellow flag."),
      ],
      2: [
        week8Multi("A blue flag in Formula 1, shown to a car being lapped, asks that driver to…", ["let the leader through", "block the leader", "stop on the racing line"], 0, "Blue warns that a faster car is there to pass. You leave a way."),
      ],
      3: [
        week8Multi("A black and orange flag shown to one Formula 1 car means…", ["that car has a problem and should come in", "that car set the fastest lap", "the whole field takes lunch"], 0, "It is aimed at one car that may be unsafe. They come in. It is not a cheer."),
      ],
    },
    "f-pits": {
      1: [
        week8Multi("In Formula 1 the pit lane is separate from the track so that…", ["work on the car happens off the racing line", "cars can fly", "tyres become flags"], 0, "The pit lane is a workplace. It is not a place for a child to copy in a kart."),
        week8Multi("The crew steps back before the car leaves so that…", ["nobody is still in the way", "the car can guess", "a horse can be saddled"], 0, "The release waits until people are clear. A guess is not a release."),
      ],
      2: [
        week8Multi("Changing tyres in the middle of a corner is…", ["not how a stop works", "the usual plan", "the same as a yellow flag"], 0, "The stop happens in the pit lane. The corner is for driving."),
      ],
      3: [
        week8Multi("If a wheel gun has not finished, the car…", ["stays until the wheel is tight", "leaves for a bonus", "ignores it if the lap was quick"], 0, "A loose wheel is dangerous. The release waits until the work is finished."),
      ],
    },
    "f-car": {
      1: [
        week8Multi("The halo in a Formula 1 car is there to…", ["protect the driver's head", "replace the steering wheel", "wave as a flag"], 0, "The halo is a safety structure. It is part of the car, not a toy."),
        week8Multi("Slick tyres, with no grooves, are used when the track is…", ["dry", "deep in standing water", "a stable yard"], 0, "Slicks are for a dry track. Grooved wet tyres are for rain."),
      ],
      2: [
        week8Multi("A rear wing helps the car by…", ["pushing the back of the car down", "making it fly", "replacing the brakes"], 0, "The wing is for downforce. More grip is the idea. It is not flight."),
      ],
      3: [
        week8Multi("If the car loses power, the driver usually…", ["coasts to a safe place or pits, as the team says", "goes faster", "waves a chequered flag"], 0, "A car that will not pull is not a racing car. Coming in, or stopping safely, is the action."),
      ],
    },
    "f-history": {
      1: [
        week8Multi("Formula 1 cars have the wheels…", ["outside the body, not covered like a road car", "inside a horse box", "on a club kart chassis"], 0, "Open wheels are part of what makes it Formula 1. A club kart is a different sport."),
        week8Multi("A lap is…", ["one trip around the circuit, back to the line", "a visit to a stable", "a type of flag"], 0, "You start at the line and return to it. That is one lap."),
      ],
      2: [
        week8Multi("The Formula 1 world championship is…", ["the whole set of grands prix", "one single lap", "a flag colour"], 0, "Each grand prix is one round. The championship adds the rounds up."),
      ],
      3: [
        week8Multi("Which of these will still be a true Formula 1 fact next year?", ["The first championship was in 1950", "This weekend's winner", "Next year's tyre compound"], 0, "1950 stays true. A winner and a tyre choice are news, and news goes out of date."),
      ],
    },
    "f-sums": {
      1: [
        week8Typed("A story-lap is 91 seconds. Which is quicker, 91 seconds or 104 seconds?", "91", "Less time is faster. 91 is a shorter lap than 104."),
        week8Multi("Four equal story-laps of 25 seconds take…", ["100 seconds", "25 seconds altogether", "29 seconds"], 0, "25 four times is 100. A real race has many more laps."),
      ],
      2: [
        week8Typed("A story-car loses 4 seconds a lap for 5 laps. How many seconds is that?", "20", "4 × 5 = 20 seconds. A real gap depends on the cars and the track."),
      ],
      3: [
        week8Typed("A pit stop costs 22 seconds and the new tyres then save 4 seconds a lap. After 4 laps, how many seconds are still lost?", "6", "4 × 4 = 16 seconds saved. 22 − 16 = 6 still lost. This is a story sum, not a real stop."),
      ],
    },
  },
  horseworld: {
    "w-breeds": {
      1: [
        week8Multi("On the usual height rule, a horse measures…", ["over 14.2 hands", "always under 10 hands", "in racing laps"], 0, "Over 14.2 hands is the usual horse line. 14.2 and under is a pony. 14.2 means 14 hands and 2 inches, not a decimal."),
        week8Multi("A Shire horse is best described as…", ["a tall heavy horse", "a tiny pony like a Shetland", "a type of kart"], 0, "Shires are tall heavy horses. They are not Shetlands."),
      ],
      2: [
        week8Multi("An Arab, as a breed, is often recognised as…", ["a lighter riding horse with a fine head", "a horse with no legs", "a Formula 1 car"], 0, "Arabs are a light riding breed. One horse is still an individual."),
      ],
      3: [
        week8Multi("When a horse is described as 14.2 hands, that means…", ["14 hands and 2 extra inches", "14.2 as a decimal of a hand", "14 hands and 2 feet"], 0, "The point is inches, not a decimal. Two inches is half a hand, so 14.2 is not 14 and a fifth."),
      ],
    },
    "w-gaits": {
      1: [
        week8Multi("The trot, compared with the walk, is…", ["quicker, and it is two beats", "slower than halt", "a jump"], 0, "Trot is the two-beat gait. Walk is slower and has four beats."),
        week8Multi("If you listen to a trot, the sound is…", ["two beats", "four separate hoof falls like walk", "a car horn"], 0, "Diagonal pairs land together. That gives trot its two beats."),
      ],
      2: [
        week8Multi("Gallop, as a gait, is…", ["faster than canter", "the same as halt", "a four-beat walk"], 0, "Gallop is the fastest gait. Canter is slower and has a leading leg."),
      ],
      3: [
        week8Multi("A horse that changes leading leg by trotting in between has done…", ["a simple change, once it is taught", "a fall", "a flag"], 0, "A simple change goes through trot. A flying change stays in canter. Both are lessons."),
      ],
    },
    "w-famous": {
      1: [
        week8Multi("The Derby, at Epsom, is a race…", ["for horses, on the flat", "for Formula 1 cars", "inside a stable"], 0, "It is a famous flat race at Epsom. It is not a motor race."),
        week8Multi("Red Rum's Grand National record is three wins. A later horse winning it once has…", ["not matched that record", "also won it three times", "won a motor race in 1950"], 0, "Three wins is the record people remember. One win is not the same number."),
      ],
      2: [
        week8Multi("Dressage, in the arena, is a sport of…", ["accurate, calm movements in a set test", "who knocks the most poles", "the loudest pony"], 0, "Dressage is a set test of training. It is not showjumping."),
      ],
      3: [
        week8Multi("Cross-country, in eventing, is the test of…", ["jumping solid fences out in the country, in a set time", "only a spelling test", "a motor race and a pit stop"], 0, "Cross-country is one of the three eventing tests, with dressage and showjumping."),
      ],
    },
    "w-rules": {
      1: [
        week8Multi("You do not stand directly behind a horse because…", ["a kick travels backwards", "it is the safest path", "heels are handles"], 0, "Move wide, where they can see you. Straight behind is a poor place to pause."),
        week8Multi("A riding hat, if your lesson uses one, is…", ["on and fastened before you mount", "optional once you can canter", "a replacement for boots"], 0, "The hat is on before you get on. Boots are a separate part of the kit."),
      ],
      2: [
        week8Multi("A pole knocked down in a showjumping round usually means…", ["faults", "a bonus", "the round is deleted from history"], 0, "A pole down costs faults. The exact number can depend on the rules of that class."),
      ],
      3: [
        week8Multi("A hat that hits the ground in a fall is…", ["checked, and often replaced, before anyone rides in it again", "put straight back on with no look", "a type of feed"], 0, "A hat that has hit the ground may no longer protect. The instructor decides."),
      ],
    },
    "w-move": {
      1: [
        week8Multi("On a horse in Britain, the near side is…", ["the left side", "the right side", "the ears"], 0, "Near is left. Off is right. You still approach where the horse can see you."),
        week8Multi("A horse's ears pointed hard back, with a tight face, can mean…", ["give them space", "come closer for a hug at the heels", "offer a treat under the belly"], 0, "Ears and face together can be a warning. Give space. Heels are not a place for a treat."),
      ],
      2: [
        week8Multi("A swishing tail and a hind foot lifted together can mean…", ["the horse is irritated", "come and stand at the heels", "offer a treat under the belly"], 0, "Tail and hoof together are a warning. Step away. The belly is not a place for a treat."),
      ],
      3: [
        week8Multi("A horse that startles at a flapping bag is showing…", ["a flight reaction", "a reading habit", "a wish to discuss the bag"], 0, "Flight is the prey-animal habit. A folded bag and a quiet handler give them less to flee from."),
      ],
    },
    "w-sums": {
      1: [
        week8Typed("How many inches are in 8 hands?", "32", "A hand is 4 inches. Eight hands are 32 inches."),
        week8Multi("A height of 12 hands, with no extra inches, is…", ["48 inches", "12 inches", "12.2 inches"], 0, "12 × 4 = 48 inches. 12.2 would be 12 hands and 2 extra inches, and it is not a decimal."),
      ],
      2: [
        week8Typed("How many inches tall is a pony of 13 hands with no extra inches? A hand is 4 inches.", "52", "A hand is 4 inches, so 13 hands is 52 inches."),
      ],
      3: [
        week8Typed("14 hands is 56 inches. How many inches is 56 + 2?", "58", "56 and 2 more is 58 inches. 14 hands and 2 inches is 58 inches, which people write as 14.2."),
      ],
    },
  },
};

const WEEK8_KART = {
  safety: {
    1: [
      week8Row("The visor stays down…", ["before the kart moves", "so you can chat in the middle of a corner", "only if the sun is out"], 0, "You need to see, and you need the visor in place before you roll.", 2),
      week8Row("If a kart stops on the track you…", ["stay in the seat with hands in, unless a marshal says otherwise", "climb out and walk across the racing line", "wave your arms at the next corner"], 0, "Other karts are still coming. A still, predictable you is the safe you.", 3),
    ],
    2: [
      week8Row("Oil or water on the track is a reason to…", ["slow and tell a marshal", "aim for it to see if it is slippery", "close your eyes"], 0, "A wet patch can spit you off. You do not test it on purpose.", 3),
    ],
    3: [
      week8Row("A kart that will not stop when you brake is…", ["a reason to steer to a safe place and wait for a marshal", "a reason to jump out at speed", "fine if you aim at the pit wall"], 0, "You stay in the seat and get off the racing line if you can. You do not jump.", 4),
    ],
  },
  kit: {
    1: [
      week8Row("Gloves, if the club asks for them, go on…", ["before you take the kart out", "halfway round the first lap", "only if your hands look cold on the photos"], 0, "Gloves are part of the kit for that session. They are on before you roll.", 2),
      week8Row("A neck scarf that can catch is…", ["tucked in or left off", "left flapping on purpose", "a reason to leave the helmet off"], 0, "Anything that can catch stays out of the wheels. The helmet still goes on.", 3),
    ],
    2: [
      week8Row("A helmet that rocks when you shake your head is…", ["too loose, so you tell an adult", "faster, so you leave it", "fixed by undoing the strap"], 0, "A helmet that moves is not doing its job. The strap and the fit come first.", 3),
    ],
    3: [
      week8Row("A suit with a torn cuff that can reach a wheel is…", ["changed or taped as the club says, before you drive", "a reason to drive with the cuff loose", "fine if you tuck your hand out"], 0, "Cloth and wheels do not mix. Fix it before the session, not during it.", 4),
    ],
  },
  kart: {
    1: [
      week8Row("The seat is where…", ["you sit, strapped or held as the briefing showed", "you stand up to see better", "you keep a spare helmet"], 0, "You stay in the seat. Standing up is not how a kart is driven.", 2),
      week8Row("You do not lean on a side pod because…", ["it can crack, and it is not a seat", "it is the steering wheel", "marshals use it as a step"], 0, "Bodywork is not a bench. Look, do not climb.", 3),
    ],
    2: [
      week8Row("A bumper that is hanging off is…", ["reported before you go out", "a new racing line", "fine if it only scrapes sometimes"], 0, "Loose bodywork can fall onto the track. Tell the pit.", 3),
    ],
    3: [
      week8Row("A kart that smells of fuel in the seat is…", ["stopped and reported, not driven", "your new style", "fixed by going faster so the smell leaves"], 0, "Fuel where you sit is a problem for the mechanic. You do not hope it away.", 4),
    ],
  },
  pedals: {
    1: [
      week8Row("On most karts you will meet, the left pedal is…", ["the brake", "the radio", "a footrest you ignore"], 0, "Left is usually the brake. The briefing confirms it before you roll.", 2),
      week8Row("You come off the go pedal…", ["before you brake, as you were shown", "never, even in a corner", "only when a friend waves"], 0, "Ease off, then brake in a straight line. That is the usual order.", 3),
    ],
    2: [
      week8Row("Standing on the brake and the go pedal because you are unsure is…", ["a reason to slow and ask, not a driving plan", "how you steer", "what a green flag asks"], 0, "One foot asks to go. The other asks to stop. If you are unsure, you come in.", 3),
    ],
    3: [
      week8Row("A pedal that sticks down is…", ["a reason to come in and tell a marshal", "a reason to kick it harder at full speed", "normal if you ignore it"], 0, "A stuck pedal may not let you stop or go as you ask. Come in. Do not hope.", 4),
    ],
  },
  marshal: {
    1: [
      week8Row("A marshal pointing at the ground in front of you is…", ["an instruction to look and slow", "a wave hello you can ignore", "the start of a race you invent"], 0, "A point at the track means look and obey. It is not a greeting.", 2),
      week8Row("If you did not understand a marshal you…", ["look again and follow the clearest safe instruction", "guess and accelerate", "climb out to ask"], 0, "A second look is safer than a guess. Climbing out waits until you are told.", 3),
    ],
    2: [
      week8Row("A thumbs-up from you to a marshal means…", ["you have understood, if that is what the briefing said", "you are allowed to ignore the next flag", "the session is over"], 0, "A small signal shows you heard. It is not a new rule you invent.", 3),
    ],
    3: [
      week8Row("If two marshals signal and one of them is nearest your kart, you…", ["follow the nearest marshal's instruction", "pick the one you like", "stop on the racing line to think"], 0, "The person beside your kart is the one talking to you. The racing line is not a parking place.", 4),
    ],
  },
  flags: {
    1: [
      week8Row("A chequered flag at a kart track means…", ["the session is finished", "full speed for one more racing lap", "danger, stop on the track"], 0, "Chequered is the end. You finish the lap as you were shown and come in.", 2),
      week8Row("At a kart track, a red flag means…", ["stop the session, as the briefing explained", "you have won", "overtake as fast as you can"], 0, "Red means the session stops. You slow and follow the instruction.", 3),
    ],
    2: [
      week8Row("A yellow flag that is waving, not still, usually means…", ["the danger is closer, so you slow more", "you may race again", "the winner's colour"], 0, "A waving yellow is a stronger warning. You do not overtake.", 3),
    ],
    3: [
      week8Row("A flag you do not recognise is a reason to…", ["slow and follow the karts that are already slowing", "invent a meaning and go faster", "stop on the racing line"], 0, "Unknown means caution. You copy the careful karts and ask afterwards.", 4),
    ],
  },
  driving: {
    1: [
      week8Row("You hold the wheel at…", ["the places you were shown, not by the very centre only", "one hand, so the other can point", "the top, then you let go on purpose"], 0, "The briefing shows the hold. Letting go is not the plan.", 2),
      week8Row("Looking at the kart behind you for a whole corner means…", ["you miss the corner in front", "you steer better", "the kart follows your ears"], 0, "The kart follows your eyes. Look where you want to go.", 3),
    ],
    2: [
      week8Row("Crossing your arms over the wheel in a tight corner is…", ["a reason to slow earlier next time, not a new style", "how you steer", "what the briefing asks"], 0, "If your arms cross, you turned too much too late. Earlier and smoother is the lesson.", 3),
    ],
    3: [
      week8Row("A kart that weaves when you are tired is a reason to…", ["come in, rather than fight the last laps", "add a sudden yank", "stand up"], 0, "Tired hands make worse lines. Stopping is the safe choice.", 4),
    ],
  },
  corners: {
    1: [
      week8Row("You finish braking…", ["before you turn, as you were shown", "in the middle of the corner at full lock", "on the grass"], 0, "Slow first, then turn. That is the usual order.", 2),
      week8Row("The inside of a corner, if you were shown that line, is…", ["the shorter way, not a place to shove someone", "a shortcut across the grass", "a place to stop"], 0, "The inside is still the track. It is not a reason to squeeze another kart.", 3),
    ],
    2: [
      week8Row("Using the gravel to slow down on purpose is…", ["off the track", "the racing line", "what a green flag means"], 0, "The track is the tarmac. The gravel is off.", 3),
    ],
    3: [
      week8Row("A kart on your outside, already beside you, means you…", ["leave them the outside, rather than turning into them", "turn in anyway", "use the grass to make the corner"], 0, "Room is the rule. If they are beside you, the corner is shared.", 4),
    ],
  },
  pits: {
    1: [
      week8Row("You push a kart in the pit lane…", ["only where and how a marshal has shown you", "across the pit exit", "by the steering wheel while you face backwards"], 0, "Pushing has a place and a way. The exit is for karts that have been sent.", 2),
      week8Row("Sitting on a kart that has not been switched off and cleared is…", ["not a seat", "the quick way to rest", "what a marshal wants"], 0, "A kart can still move. You sit when you are told it is ready.", 3),
    ],
    2: [
      week8Row("Fuel stored in the pit is…", ["left to the adults, and you do not play near it", "a new kerb", "fine if you kick the can aside"], 0, "Fuel is not a toy. Tell an adult if a can is in the way. Do not kick it.", 3),
    ],
    3: [
      week8Row("You roll towards the pit exit…", ["only when a marshal has sent you", "when the gap looks small but exciting", "if you feel ready"], 0, "The marshal releases you. A feeling is not a release.", 4),
    ],
  },
  racing: {
    1: [
      week8Row("A kart practice session is for…", ["learning the track, not for barging", "settling an argument", "seeing how close you can tap another kart"], 0, "Practice is still driving with other people. Clean comes before brave.", 2),
      week8Row("If you spin, the next job is…", ["get going safely, or wait, as the marshal shows", "explain it on the racing line", "drive off without looking"], 0, "A spin ends with a safe rejoin. The story can wait until you are in.", 3),
    ],
    2: [
      week8Row("A gap that is one kart wide and closing is…", ["not a gap you own", "always a pass", "a reason to shut your eyes"], 0, "You need space that stays open. A gap that is vanishing is not a pass.", 3),
    ],
    3: [
      week8Row("Letting a faster kart through without weaving, then carrying on, is…", ["good racecraft while you learn", "a failure", "the same as giving up the session"], 0, "Leaving room is part of racing. Your own lap can still be tidy afterwards.", 4),
    ],
  },
  line: {
    1: [
      week8Row("White lines at the edge of the track are…", ["the edge, not a new lane on the grass", "the pit exit", "optional if you are quick"], 0, "Inside the lines is the track. Outside is off.", 2),
      week8Row("The pit exit line, if the track has one, is…", ["there so you rejoin without cutting across someone", "a shortcut", "a place to stop and watch"], 0, "The line shows the path back onto the track. You do not park on it.", 3),
    ],
    2: [
      week8Row("One wheel over the white line may be…", ["still on, if the briefing said so", "always a bonus", "the same as a pit stop"], 0, "The briefing sets the rule. You learn that rule before you test the paint.", 3),
    ],
    3: [
      week8Row("When you rejoin after a spin you…", ["look, wait for a gap, then steer back on", "aim at the nearest kart", "stay on the grass for the rest of the day"], 0, "Rejoining is a merge. You wait for space.", 4),
    ],
  },
  respect: {
    1: [
      week8Row("When someone lends you a kart you…", ["bring it back as you found it, and say thanks", "leave it on the track", "blame the pedals out loud"], 0, "The kart was someone else's work. Thanks and a tidy return are part of the day.", 2),
      week8Row("Telling a younger driver they are useless is…", ["unkind", "part of the points", "what a yellow flag asks"], 0, "A messy lap is a lesson for them. It is not a joke for the pit lane.", 3),
    ],
    2: [
      week8Row("After you have passed, you…", ["leave the other kart room to stay on the track", "move across into them", "brake-test them"], 0, "The pass ends when you are clear. Crowding afterwards is not a pass.", 3),
    ],
    3: [
      week8Row("Filming someone's mistake to share for a laugh is…", ["unkind", "part of the club notes", "what the briefing asks"], 0, "A mistake is a lesson, not content. You do not share it for a laugh.", 4),
    ],
  },
  "k-brief": {
    1: [
      week8Row("If you arrive after the briefing has finished you…", ["tell a marshal and ask what you missed before you drive", "guess the flags from last month", "join the track and hope"], 0, "The flags and the stopping places may have changed. You need them before you roll.", 2),
      week8Row("A question about where to stop belongs…", ["in the briefing, asked before you go out", "shouted from the kart on the racing line", "saved until you have already spun"], 0, "The stopping place is easier to learn while you are still standing still.", 2),
    ],
  },
  "k-rain": {
    1: [
      week8Row("A dry line starting to show on a wet track is often…", ["the grippier path, and you still leave a gap", "a reason to brake later than on a dry day", "the grass"], 0, "The used line can have more grip. It is not a reason to shrink the gap.", 2),
      week8Row("Spray from the kart in front means you…", ["leave more room so you can see", "tuck in closer to stay brave", "move onto the grass"], 0, "If you cannot see, you cannot choose a gap. Space is how you see.", 2),
    ],
  },
  "k-cheer": {
    1: [
      week8Row("A place the track has marked for spectators is…", ["where you watch", "the pit exit if it has a better view", "the kerb on the last corner"], 0, "The marked place is the place. The exit and the kerb are not spectator places.", 2),
      week8Row("Holding a camera over the pit wall is…", ["still your side of the wall, not over a kart", "how you get a better photo", "what the briefing asks of visitors"], 0, "A kart can move. Hands, and cameras, stay your side of the wall.", 2),
    ],
  },
};

const WEEK8_INVEST = {
  compound: {
    1: [
      week8Row("£3 added to a story pot, then another £3 the next week, with nothing taken out, is…", ["£6", "£3", "£0"], 0, "3 and 3 make 6. This is a story pot, not a promise about a real bank.", 2),
      week8Row("Coins you leave in the pot are…", ["still there next week", "spent as well", "turned into flags"], 0, "The pot keeps what you leave in it.", 3),
    ],
    2: [
      week8Row("A story pot of £20 that gains £2, which you then leave in, can next gain on…", ["£22", "only the original £20, by a rule that ignores the £2", "nothing, because gains are deleted"], 0, "The new total is what sits there. That is the snowball idea. It is not a promise.", 3),
    ],
    3: [
      week8Row("Spending the gain and also spending the original coins means the snowball…", ["is gone", "must grow faster", "becomes a promise"], 0, "Nothing is left to grow on. Nothing here promises a profit.", 4),
    ],
  },
  spend: {
    1: [
      week8Row("School shoes that have worn through are…", ["a need", "a want you skip if a poster is nicer", "interest"], 0, "Shoes you can walk to school in are a need. The poster can wait.", 2),
      week8Row("Money already counted for a riding lesson stays…", ["with that lesson", "in a story about coins", "in a stranger's message"], 0, "A lesson has a date. It is not the long pot.", 3),
    ],
    2: [
      week8Row("A toy at the till that was not on the list is…", ["a want the list did not include", "always a need", "interest"], 0, "The list was the plan. The till is where extra wants appear.", 3),
    ],
    3: [
      week8Row("A want you have forgotten after a month of waiting is…", ["a useful clue that you can leave it", "a rule that you must buy it", "interest"], 0, "The month was a test. Forgetting is allowed to be the answer.", 4),
    ],
  },
  twenty: {
    1: [
      week8Row("If you have £10 of birthday money and you set aside the 20% idea, you set aside…", ["£2", "£10", "20 pence"], 0, "A fifth of £10 is £2. The other £8 still has jobs. A parent chooses the real amount.", 2),
      week8Row("The coins you do not set aside are…", ["still there for the jobs you planned", "lost", "a tax you invent"], 0, "Saving is a slice. The rest still pays for the things you planned.", 3),
    ],
    2: [
      week8Row("A week you set aside a bit less, you…", ["write the smaller number and leave the old pot alone", "empty the pot to make the number look right", "skip the note"], 0, "A smaller week is a smaller week. The old savings stay.", 3),
    ],
    3: [
      week8Row("£2 out of every £10, in this lesson, is…", ["the same idea as a fifth", "the whole £10", "a fine"], 0, "£2 is a fifth of £10. The lesson calls that 20%. A parent chooses the real amount.", 4),
    ],
  },
  time: {
    1: [
      week8Row("Money you will not need until next summer has…", ["more weeks to sit than money for this Friday", "less time than a day", "no calendar"], 0, "The date chooses the pot. Friday's money stays easy to reach.", 2),
      week8Row("Refreshing a screen does not…", ["add pounds by itself", "tell you what is in the pot", "count as leaving it alone"], 0, "Looking is not the same as adding. Growth, when it happens, takes time.", 3),
    ],
    2: [
      week8Row("A goal that is for a holiday next year can sit in…", ["a pot you do not need for this week's bus fare", "the envelope for the bus fare", "a stranger's link"], 0, "Near money and far money have different homes.", 3),
    ],
    3: [
      week8Row("Leaving a small add untouched for a long time is…", ["the lesson, not a promise of profit", "a rule that the number only rises", "a rule that children must buy shares"], 0, "The habit is the lesson. Nothing here promises a profit.", 4),
    ],
  },
  metals: {
    1: [
      week8Row("In this money story, a silver coin is…", ["a thing you can hold, whose price can still fall", "a guarantee of more coins", "a flag"], 0, "Metal is a thing. The price in pounds can fall. A parent holds any real coin.", 2),
      week8Row("Gold can fall in a month when silver…", ["rises, or falls, or stays still", "must do the exact same thing, by a rule", "turns into interest"], 0, "They are both metals. They do not have to move together.", 3),
    ],
    2: [
      week8Row("In this money story, a shiny coin is not…", ["a promise that the price will rise", "a thing you can look at", "something to ask a parent about"], 0, "Shiny is the look. The price is what someone will pay later.", 3),
    ],
    3: [
      week8Row("A story pot that is a little silver and mostly a bag of shops means…", ["a fall in the silver price hurts a small slice", "the silver cannot fall", "the shops turn into coins overnight"], 0, "The mix is the point. One price does not own the whole pot.", 4),
    ],
  },
  bitcoin: {
    1: [
      week8Row("A price that jumps about is…", ["a poor home for the riding lesson you need on Saturday", "the same as coins in a jar", "interest"], 0, "The lesson has a date. A wild price does not care about the date.", 2),
      week8Row("This lesson about internet money does not ask a child to…", ["send coins to a stranger", "learn that prices can crash", "tell a parent"], 0, "The idea is the lesson. Sending anything is not a homework task.", 3),
    ],
    2: [
      week8Row("A chart that only shows the years a price rose is…", ["half a story", "a plan for your pocket money", "the 20% slice"], 0, "The missing years may be the falls. One picture is not a forecast.", 3),
    ],
    3: [
      week8Row("A message that says a parent must pay to unlock a child's account is…", ["shown to a parent, and not paid", "paid quickly so the account does not vanish", "interest arriving"], 0, "A lock that needs a fee is a common trick. Do not pay. Fetch a grown-up.", 4),
    ],
  },
  etf: {
    1: [
      week8Row("A bag of many shops means…", ["one shop having a bad week is not the whole bag", "the whole bag must close", "the bag cannot fall"], 0, "The mix is the idea. One shop is not the whole bag. The bag can still fall.", 2),
      week8Row("An advert claiming a bag of shops 'cannot fall' is…", ["not a lesson you trust", "a rule of maths", "the same as reading the list"], 0, "No honest bag can promise it cannot fall.", 3),
    ],
    2: [
      week8Row("The yearly charge on the bag matters as well as…", ["which shops are inside", "the picture on the advert", "a stranger's hurry"], 0, "The list and the charge are both knowable. A parent still decides.", 3),
    ],
    3: [
      week8Row("A wide bag can rise for a year and then fall the next, even when…", ["you left it alone", "you did the habit", "you read the list"], 0, "A habit is not a shield. Markets wobble. The habit is still the lesson.", 4),
    ],
  },
  stocks: {
    1: [
      week8Row("Owning one share, in this story, means…", ["a small slice of that one business", "the keys to the shop", "a gold coin"], 0, "A share is a slice of the business. It is not the door key."),
      week8Row("If that shop does well, in this story the slice can…", ["rise, and it can still fall later", "only rise for ever", "turn into a bag of many shops by itself"], 0, "One business is one story. A good year is not a promise about the next one.", 3),
    ],
    2: [
      week8Row("A bag of many shops can fall. It does not…", ["end only because one shop had a bad week", "have to match that one shop exactly", "become a promise"], 0, "A wider story can fall too. One shop does not write the whole of it.", 3),
    ],
    3: [
      week8Row("A child does not buy a share because a video said a shop was 'the one' …", ["a parent would have to decide, and a video is not a plan", "the lesson says to", "videos are the same as a bank"], 0, "A video's excitement is not an instruction.", 4),
    ],
  },
  risk: {
    1: [
      week8Row("Money for a bus pass belongs in…", ["a calm place you can reach", "a pot that might fall by half", "a stranger's link"], 0, "A bus pass is a need with a date. The wobbly pot is a poor home for it.", 2),
      week8Row("In this money lesson, 'it might rise' means…", ["the number of pounds can be bigger later, and it might not", "it rises every single day on a timetable", "the pot is a gift"], 0, "Might is not a promise. The number is not fixed.", 3),
    ],
    2: [
      week8Row("A story that can halve and can also double is…", ["a wild one", "a calm cash pot", "a free gift"], 0, "The wild ones swing both ways. That is the trade.", 3),
    ],
    3: [
      week8Row("You do not put the money for a school trip in a wild pot because…", ["the trip has a date, and the pot might be smaller that day", "school trips are an investment", "a fall is illegal"], 0, "The trip is a need. Needs stay out of the wobbly pot.", 4),
    ],
  },
  mix: {
    1: [
      week8Row("Splitting a story pot between cash and a bag of shops means…", ["the cash is still there if the bag falls", "both parts are the same thing", "the cash becomes a share overnight"], 0, "The calm part does not vanish with the bag. That is why a mix is softer.", 2),
      week8Row("Putting every pound in the shop that rose last month means…", ["that shop decides the whole story", "you are safer", "the pot cannot fall"], 0, "One basket is one risk. Last month is not a promise.", 3),
    ],
    2: [
      week8Row("If the wobbly part is half the pot and that half falls by half, the whole pot…", ["falls by a quarter", "must fall by half as well", "is deleted"], 0, "Only the wobbly half is cut in half. The cash half is still there, so the whole pot falls by a quarter.", 3),
    ],
    3: [
      week8Row("Rewriting the mix because of one frightening week is…", ["letting a noisy week write the plan", "the calm plan", "free"], 0, "The mix was chosen on a quiet day. One frightening week is not that day.", 4),
    ],
  },
  fees: {
    1: [
      week8Row("A charge taken every year, even when you add nothing, is…", ["a fee", "interest arriving", "a badge"], 0, "A fee leaves the pot. It is not growth.", 2),
      week8Row("In this story, a fee of 50p on a £10 pot is…", ["5p in every pound of that pot", "nothing", "interest of 50p"], 0, "50p is a twentieth of £10, which is 5p in every pound. You can see it without a formula.", 3),
    ],
    2: [
      week8Row("A bag that charges more each year, for the same shops, leaves you…", ["less than the cheaper bag, if nothing else differs", "the same, by a rule", "a promise the dearer one grows faster"], 0, "The shops may match. The charge does not. The dearer bag keeps less.", 3),
    ],
    3: [
      week8Row("Asking 'what does this cost each year?' is…", ["a useful question for a parent", "rude", "the same as picking a winner"], 0, "The cost can be known. The future price cannot.", 4),
    ],
  },
  patience: {
    1: [
      week8Row("Reading the plan you wrote on a quiet day is for…", ["a noisy week", "throwing away", "a stranger in a link"], 0, "You wrote it so a noisy week would not write a new plan. Read it first.", 2),
      week8Row("The money lessons in this lab still do not…", ["tell a child which coin to buy", "explain that prices can fall", "mention fees"], 0, "Ideas only. A parent decides about real money.", 3),
    ],
    2: [
      week8Row("Two bad years in a row are…", ["hard, and still not the whole of a long plan", "proof the habit was wrong", "the same as spending the pot"], 0, "The plan expected bad years. Two of them are not an instruction to panic.", 3),
    ],
    3: [
      week8Row("Changing the long pot because a friend was excited…", ["lets the friend write the plan", "is required by this lesson", "removes fees"], 0, "A friend is allowed to be excited. It is not an instruction. A parent decides.", 4),
    ],
  },
  "i-need": {
    1: [
      week8Row("A bus pass for school, and a sticker book, are…", ["a need and a want", "both needs", "both savings"], 0, "Getting to school is a need. The sticker book can wait.", 2),
      week8Row("The money for a club fee that is already due stays…", ["with that fee", "in a story about coins", "in a link a stranger sent"], 0, "A fee that is due has a date. It is not the long pot.", 2),
    ],
  },
  "i-wait": {
    1: [
      week8Row("Sleeping on a want, and looking again in the morning, means…", ["you can see if you still want it", "the shop must reserve it", "you have broken a rule"], 0, "A night is a fair test. You can still say yes in the morning.", 2),
      week8Row("A countdown clock on a website is…", ["the shop hurrying you", "an order", "a bank"], 0, "Hurry is a selling trick. You can still close the page and wait.", 2),
    ],
  },
  "i-ask": {
    1: [
      week8Row("A text that says a parent must click a link to claim a prize is…", ["shown to a parent, and not clicked", "clicked, to be polite", "interest"], 0, "A prize that needs a surprise link is a common trick. Do not tap it.", 2),
      week8Row("The code that opens a grown-up's phone is…", ["not yours to say out loud", "a handy thing to tell a friend", "the same as pocket money"], 0, "The code is not yours. You do not say it, and you do not type it for someone else.", 2),
    ],
  },
};

function installWeek8() {
  if (installWeek8.done) return;
  installWeek8.done = true;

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
    Object.keys(WEEK8_KART).forEach((skill) => {
      if (!GEORGE_KART_BANK[skill]) return;
      Object.keys(WEEK8_KART[skill]).forEach((stage) => {
        pushRows(GEORGE_KART_BANK, skill, Number(stage), WEEK8_KART[skill][stage]);
      });
    });
  }
  if (typeof GEORGE_INVEST_BANK !== "undefined") {
    Object.keys(WEEK8_INVEST).forEach((skill) => {
      if (!GEORGE_INVEST_BANK[skill]) return;
      Object.keys(WEEK8_INVEST[skill]).forEach((stage) => {
        pushRows(GEORGE_INVEST_BANK, skill, Number(stage), WEEK8_INVEST[skill][stage]);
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
      if (q && q.week === 8 && typeof q.ramp !== "number") q.ramp = ramp;
      mod.practice.push(q);
      have.add(key);
    });
  }

  Object.keys(WEEK8_CORE).forEach((subject) => {
    Object.keys(WEEK8_CORE[subject]).forEach((skill) => {
      Object.keys(WEEK8_CORE[subject][skill]).forEach((stage) => {
        pushModuleQuestions(subject, skill, stage, WEEK8_CORE[subject][skill][stage]);
      });
    });
  });

  ["k-brief", "k-rain", "k-cheer"].forEach((skill) => {
    const pack = WEEK8_KART[skill] && WEEK8_KART[skill][1];
    if (!pack) return;
    pushModuleQuestions(
      "karting",
      skill,
      1,
      pack.map((row) => week8Multi(row[0], row[1], row[2], row[3]))
    );
  });
  ["i-need", "i-wait", "i-ask"].forEach((skill) => {
    const pack = WEEK8_INVEST[skill] && WEEK8_INVEST[skill][1];
    if (!pack) return;
    pushModuleQuestions(
      "investing",
      skill,
      1,
      pack.map((row) => week8Multi(row[0], row[1], row[2], row[3]))
    );
  });
}

installWeek8();

