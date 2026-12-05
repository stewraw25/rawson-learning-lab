/**
 * Week of 5 December 2026 — fresh questions.
 * First steps stays easy. Intermediate is one step up.
 * Secure is still primary school: no letters standing for numbers,
 * and no secondary-school science.
 * Nothing here repeats a question the children already have.
 * Saved ticks, stars and badges are left alone.
 */
function week7Multi(q, options, answer, explain, passage) {
  const item = {
    q: q,
    type: "multi",
    options: options,
    answer: answer,
    explain: explain,
    stage: "both",
    week: 7,
  };
  if (passage) item.passage = passage;
  return item;
}

function week7Typed(q, answer, explain) {
  return {
    q: q,
    type: "typed",
    answer: String(answer),
    explain: explain,
    stage: "both",
    week: 7,
  };
}

function week7Row(q, options, answer, explain, diff) {
  return [q, options, answer, explain, diff || 2, 7];
}

const WEEK7_CORE = {
  maths: {
    number: {
      1: [
        week7Typed("What number comes after 67?", "68", "Count on one step: 67, then 68."),
        week7Multi("Of 51, 15, 50 and 5, which count is the greatest?", ["51", "15", "50", "5"], 0, "51 is greater than 50, 15 and 5."),
      ],
      2: [
        week7Typed("What is 100 less than 730?", "630", "Taking away 100 changes the hundreds digit: 730 − 100 = 630."),
      ],
      3: [
        week7Typed("What number is 2000 + 700 + 30 + 6?", "2736", "2 thousands, 7 hundreds, 3 tens and 6 ones make 2736."),
      ],
    },
    operations: {
      1: [
        week7Typed("What is 15 − 7?", "8", "Start at 15 and count back 7. You land on 8."),
        week7Typed("What is 2 × 9?", "18", "Two groups of 9 make 18. Count 9, 18."),
      ],
      2: [
        week7Typed("What is 54 ÷ 6?", "9", "Six nines are 54, so 54 ÷ 6 = 9."),
      ],
      3: [
        week7Typed("What is 8 × 7?", "56", "Eight sevens are 56. You can add 7 eight times if you prefer."),
      ],
    },
    fractions: {
      1: [
        week7Typed("What is half of 42?", "21", "Half means two equal parts. 42 ÷ 2 = 21."),
        week7Typed("What is a quarter of 44?", "11", "A quarter is 4 equal parts. 44 ÷ 4 = 11."),
      ],
      2: [
        week7Typed("What is 1/4 of 48?", "12", "One quarter means divide by 4. 48 ÷ 4 = 12."),
      ],
      3: [
        week7Typed("What is 1/10 of 60?", "6", "One tenth means divide by 10. 60 ÷ 10 = 6."),
      ],
    },
    algebra: {
      1: [
        week7Typed("How many more do you need if you have 4 and you want 12?", "8", "4 and 8 more make 12. Count on if you want to."),
        week7Typed("How many more do you need if you have 5 and you want 14?", "9", "5 and 9 more make 14. No letter is needed."),
      ],
      2: [
        week7Typed("What is 8 × 4?", "32", "Eight groups of 4 make 32. Count 4, 8, 12, 16, 20, 24, 28, 32."),
      ],
      3: [
        week7Typed("Count in twos: 14, 16, 18, 20. What comes next?", "22", "The pattern adds 2 each time. 20 and 2 more is 22."),
      ],
    },
    geometry: {
      1: [
        week7Typed("Count the corners on a pentagon.", "5", "A pentagon has 5 corners. Touch each one as you count."),
        week7Multi("Which of these shapes has eight sides?", ["An octagon", "A triangle", "A square"], 0, "An octagon has 8 sides. A triangle has 3. A square has 4."),
      ],
      2: [
        week7Typed("A rectangle is 9 cm long and 4 cm wide. What is the perimeter in cm?", "26", "Go all the way round: 9 + 4 + 9 + 4 = 26 cm."),
      ],
      3: [
        week7Typed("A square stable mat has sides of 9 cm. What is the area in square centimetres?", "81", "Area of this square is side times side. 9 × 9 = 81."),
      ],
    },
    data: {
      1: [
        week7Multi("Four full tally gates, with no extra marks, count as…", ["4", "20", "16"], 1, "Each gate is 5. Four gates are 20."),
        week7Typed("There are 8 blue pens and 7 red pens. How many pens altogether?", "15", "8 and 7 more is 15 pens."),
      ],
      2: [
        week7Typed("The numbers are 3, 18 and 5. What is the range?", "15", "Range is biggest minus smallest. 18 − 3 = 15."),
      ],
      3: [
        week7Typed("The numbers are 4, 9, 4, 6 and 4. What is the mode?", "4", "4 appears three times. The others appear once, so 4 is the mode."),
      ],
    },
    "y-place": {
      1: [
        week7Typed("In 47, how many tens are there?", "4", "The 4 is in the tens place, so there are 4 tens."),
        week7Typed("What number is 8 tens and 6 ones?", "86", "8 tens is 80, and 6 more is 86."),
      ],
      2: [
        week7Typed("What number is 800 + 20 + 4?", "824", "8 hundreds, 2 tens and 4 ones make 824."),
      ],
      3: [
        week7Typed("In 5400, what is the thousands digit?", "5", "5400 is 5 thousands and 4 hundreds. The thousands digit is 5."),
      ],
    },
    "y-bonds": {
      1: [
        week7Typed("What do you add to 12 to make 20?", "8", "12 and 8 make 20. Count on from 12 if you want to."),
        week7Multi("Which of these number pairs adds up to 20?", ["12 and 8", "12 and 7", "11 and 8"], 0, "12 and 8 make 20. 12 and 7 make 19. 11 and 8 make 19."),
      ],
      2: [
        week7Typed("What do you add to 55 to make 100?", "45", "55 and 45 make 100. Count on from 55 if that helps."),
      ],
      3: [
        week7Typed("What do you add to 225 to make 1000?", "775", "225 and 775 make 1000. Count on from 225 if you want to."),
      ],
    },
    "y-add": {
      1: [
        week7Typed("What is 4 + 9?", "13", "4 and 9 more is 13. You can count on from 9."),
        week7Typed("What is 8 + 6?", "14", "8 and 2 make 10, and 4 more is 14."),
      ],
      2: [
        week7Typed("What is 37 + 40?", "77", "37 and 4 tens is 77."),
      ],
      3: [
        week7Typed("What is 429 + 50?", "479", "The tens go from 2 to 7. 429 + 50 = 479."),
      ],
    },
    "y-sub": {
      1: [
        week7Typed("What is 12 − 5?", "7", "Count back 5 from 12. You land on 7."),
        week7Typed("What is 17 − 8?", "9", "17 take away 8 is 9."),
      ],
      2: [
        week7Typed("What is 110 − 40?", "70", "11 tens take away 4 tens is 7 tens, which is 70."),
      ],
      3: [
        week7Typed("What is 4000 − 500?", "3500", "40 hundreds take away 5 hundreds is 35 hundreds, which is 3500."),
      ],
    },
    "y-count": {
      1: [
        week7Typed("Six groups of 2. How many is that?", "12", "Six groups of 2 make 12. Count 2, 4, 6, 8, 10, 12."),
        week7Multi("Which of these counts splits into pairs with none left over?", ["13", "16", "19"], 1, "16 splits into pairs. 13 and 19 each leave one over."),
      ],
      2: [
        week7Typed("What is 6 × 7?", "42", "Six sevens are 42. Count on in sevens if you want to."),
      ],
      3: [
        week7Typed("What is 16 × 2?", "32", "16 and 16 is 32. Two groups of 16."),
      ],
    },
    "y-share": {
      1: [
        week7Typed("15 carrots shared between 5 ponies. How many each?", "3", "5 equal groups in 15 is 3 each. 15 ÷ 5 = 3."),
        week7Typed("24 shared into 6 equal groups. How many in each?", "4", "Twenty-four shared into 6 equal groups is 4 each. 24 ÷ 6 = 4."),
      ],
      2: [
        week7Typed("What is 45 ÷ 9?", "5", "Nine fives are 45, so 45 ÷ 9 = 5."),
      ],
      3: [
        week7Typed("What is 56 ÷ 8?", "7", "Eight sevens are 56, so 56 ÷ 8 = 7."),
      ],
    },
    "y-money": {
      1: [
        week7Typed("How many pence are in £7?", "700", "£1 is 100 pence, so £7 is 700 pence."),
        week7Multi("5p and 20p together make…", ["25p", "15p", "£25"], 0, "5 and 20 more is 25 pence. That is not £25."),
      ],
      2: [
        week7Typed("You pay 65p with £1. How many pence change?", "35", "100 pence take away 65 pence is 35 pence."),
      ],
      3: [
        week7Typed("What is half of £14?", "7", "Half of 14 pounds is 7 pounds. This is a practice sum."),
      ],
    },
    "y-time": {
      1: [
        week7Multi("Quarter past 7 is…", ["7:15", "7:45", "6:45"], 0, "Quarter past means 15 minutes after the hour, so 7:15."),
        week7Typed("How many minutes are in 4 hours?", "240", "One hour is 60 minutes, so 4 hours is 240 minutes."),
      ],
      2: [
        week7Typed("Quarter past the hour is how many minutes after that hour?", "15", "A quarter of 60 minutes is 15 minutes. Quarter past means those 15 minutes."),
      ],
      3: [
        week7Typed("A stable check starts at 8:05 and ends at 8:35. How many minutes is that?", "30", "From 8:05 to 8:35 is 30 minutes."),
      ],
    },
    "y-measure": {
      1: [
        week7Typed("How many centimetres are in 6 metres?", "600", "One metre is 100 centimetres, so 6 metres is 600 centimetres."),
        week7Multi("Which bottle holds more, if the labels are honest?", ["4 litres of water", "400 millilitres of water", "They hold the same"], 0, "4 litres is 4000 millilitres, which is much more than 400 millilitres."),
      ],
      2: [
        week7Typed("How many millilitres are in 3 litres?", "3000", "One litre is 1000 millilitres, so 3 litres is 3000 millilitres."),
      ],
      3: [
        week7Typed("A rectangle is 9 cm long and 3 cm wide. What is the area in square centimetres?", "27", "Area here is length times width. 9 × 3 = 27."),
      ],
    },
    "y-shape2": {
      1: [
        week7Multi("Which shape has 8 sides?", ["An octagon", "A pentagon", "A triangle"], 0, "An octagon has 8 sides. A pentagon has 5. A triangle has 3."),
        week7Typed("Count the sides on an octagon.", "8", "An octagon has 8 sides. You can count them around the shape."),
      ],
      2: [
        week7Typed("A triangle has sides of 7 cm, 3 cm and 6 cm. What is the perimeter in cm?", "16", "Add every side. 7 + 3 + 6 = 16 cm."),
      ],
      3: [
        week7Multi("Which name belongs to an angle larger than a square corner?", ["Obtuse", "A pictogram", "A kilogram"], 0, "A square corner is a right angle. A larger opening is called obtuse."),
      ],
    },
  },
  english: {
    grammar: {
      1: [
        week7Multi("Which word is the verb in 'George steers the kart smoothly'?", ["George", "steers", "kart"], 1, "Steers is the doing word. Smoothly tells how. That doing word is the verb."),
        week7Multi("Which line about the poodle is ready to stand as a sentence?", ["The poodle sat.", "Sat down", "Poodle"], 0, "It starts with a capital, ends with a full stop, and can stand on its own."),
      ],
      2: [
        week7Multi("Which sentence has the verb that matches ponies?", ["The ponies was quiet.", "The ponies were quiet.", "The ponies is quiet."], 1, "Ponies is plural, so the verb is were, not was."),
      ],
      3: [
        week7Multi("Which word is the adjective in 'the muddy boot'?", ["muddy", "the", "boot"], 0, "Muddy describes the boot. A describing word is an adjective."),
      ],
    },
    punctuation: {
      1: [
        week7Multi("Which of these lines asks a question about the bucket?", ["Who filled the water bucket?", "Bella filled the water bucket.", "Water bucket on the hook"], 0, "A question asks something and ends with a question mark."),
        week7Multi("Which spelling of because is the real English word?", ["because", "becos", "becuase"], 0, "Because is spelled b-e-c-a-u-s-e."),
      ],
      2: [
        week7Multi(
          "Which line separates the grooming kit with commas?",
          ["She packed a sponge, brush and hoof pick.", "She packed a sponge brush and hoof pick.", "She packed, a sponge brush and hoof pick"],
          0,
          "Commas separate the items. The last pair can use and."
        ),
      ],
      3: [
        week7Multi(
          "Which sentence shows that the lead rope belongs to one poodle?",
          ["The poodle's lead rope is blue.", "The poodles lead rope is blue.", "The poodle lead rope is blue?"],
          0,
          "The lead rope belongs to the poodle, so poodle's takes an apostrophe."
        ),
      ],
    },
    vocabulary: {
      1: [
        week7Multi("What does gentle mean?", ["Kind and soft", "Very loud", "Very late"], 0, "Gentle means kind and soft, like a quiet hand on a pony's neck."),
        week7Multi("Which word means the opposite of noisy?", ["Quiet", "Loud", "Shouting"], 0, "Quiet is the opposite of noisy. Loud and shouting are still noisy words."),
      ],
      2: [
        week7Multi("Which word means the same as tiny?", ["Small", "Huge", "Heavy"], 0, "Small and tiny mean almost the same thing. They are synonyms."),
      ],
      3: [
        week7Multi("In 'the yard was hushed', hushed means…", ["very quiet", "a type of feed", "a capital letter"], 0, "Here hushed means very quiet. Read the word in the sentence."),
      ],
    },
    reading: {
      1: [
        week7Multi(
          "What did the poodle chew?",
          ["A rope toy", "A horseshoe", "A newspaper"],
          0,
          "The passage says the poodle chewed a rope toy. That is the fact to find.",
          "The miniature poodle sat on the rug and chewed a rope toy."
        ),
        week7Multi(
          "Who waved the yellow flag?",
          ["The marshal", "The poodle", "The piggy bank"],
          0,
          "The passage says the marshal waved the yellow flag.",
          "At the corner, the marshal waved the yellow flag and George slowed."
        ),
      ],
      2: [
        week7Multi(
          "Why did Bella close the stable?",
          ["The rain had started", "She wanted a new name", "The door was a noun"],
          0,
          "The sentence gives the reason: the rain had started.",
          "The rain had started, so Bella closed the stable and checked the rugs."
        ),
      ],
      3: [
        week7Multi(
          "What can you tell from the empty hay net, even though nobody says it?",
          ["The pony still needs hay", "The net can drive a kart", "The net is a verb"],
          0,
          "An empty hay net means the hay has not been given. That is a simple inference.",
          "Bella looked at the hay net. It was empty."
        ),
      ],
    },
    writing: {
      1: [
        week7Multi("Which line can stand alone as a sentence about a visor?", ["The visor clicked.", "Clicked on the grid", "Visor"], 0, "It can stand on its own. It has a what and a doing word."),
        week7Multi(
          "Which opening about the buckets is written correctly for the start of a sentence?",
          ["After breakfast I checked the buckets.", "after breakfast I checked the buckets.", "after breakfast"],
          0,
          "A sentence starts with a capital letter, including the first word."
        ),
      ],
      2: [
        week7Multi(
          "Which sentence tells you why Bella's rug went on?",
          ["Bella put the rug on because the wind was cold.", "Bella put the rug on.", "Rug wind"],
          0,
          "Because tells the reader the reason."
        ),
      ],
      3: [
        week7Multi(
          "Which is the best topic sentence for a paragraph about water buckets?",
          ["Filling the buckets is the first job of the morning.", "Anyway.", "Bucket"],
          0,
          "A topic sentence says what the whole paragraph is about."
        ),
      ],
    },
    "y-caps": {
      1: [
        week7Multi(
          "Which line about the poodle is a finished statement?",
          ["the poodle barked", "The poodle barked.", "The poodle barked"],
          1,
          "A statement starts with a capital letter and ends with a full stop."
        ),
        week7Multi("Which race name is written with the right capitals?", ["the british grand prix", "The British Grand Prix", "race"], 1, "The British Grand Prix is a name, so the main words start with capitals."),
      ],
      2: [
        week7Multi("Which line writes the word I as a capital letter?", ["Then I clipped the lead rope.", "Then i clipped the lead rope.", "clipped the lead rope i"], 0, "The word I is always a capital, even when it is not the first word."),
      ],
      3: [
        week7Multi(
          "Which line uses capitals for the month names, not for ordinary words?",
          ["In January and February the field is muddy.", "In january and february The Field is muddy.", "in January And february the field is muddy"],
          0,
          "Months take a capital. Ordinary words in the middle do not."
        ),
      ],
    },
    "y-nouns": {
      1: [
        week7Multi("Which word is a noun in 'The bridle is clean'?", ["bridle", "is", "clean"], 0, "Bridle is a thing you can name. That is the noun."),
        week7Multi("Which of these words is a noun you can touch?", ["Lead rope", "Softly", "But"], 0, "A lead rope is a thing. Softly tells how. But joins words."),
      ],
      2: [
        week7Multi("Which word in this list is the proper noun?", ["bella", "Bella", "rider"], 1, "Bella is a person's name, so it is a proper noun and takes a capital."),
      ],
      3: [
        week7Multi(
          "Which sentence has a collective noun for a group of horses?",
          ["The herd stood by the gate.", "Stood quietly.", "Softly"],
          0,
          "Herd names a group of horses. A word for a group is a collective noun."
        ),
      ],
    },
    "y-verbs": {
      1: [
        week7Multi("Which word is the verb in 'The kart stops'?", ["kart", "stops", "The"], 1, "Stops is the doing word. That is the verb."),
        week7Multi("Which of these words is a verb, a doing word?", ["Skid", "Hay", "Visor"], 0, "Skid is something the kart can do. Hay and visor are things."),
      ],
      2: [
        week7Multi("Which sentence uses the past tense for a job that is finished?", ["George checked the strap.", "George checks the strap.", "George checking"], 0, "Checked tells us the job is already done. That is the past tense."),
      ],
      3: [
        week7Multi(
          "Which sentence about the pony uses a powerful verb instead of a weak one?",
          ["The pony bolted across the field.", "The pony went across the field.", "Pony field"],
          0,
          "Bolted shows the reader what happened. Went is weaker."
        ),
      ],
    },
    "y-adj": {
      1: [
        week7Multi("Which word describes the driver in 'a brave driver'?", ["brave", "a", "driver"], 0, "Brave describes the driver. A describing word is an adjective."),
        week7Multi("Which of these words is an adjective, a describing word?", ["Warm", "Bucket", "Trot"], 0, "Warm describes something. Bucket is a thing. Trot is a doing word."),
      ],
      2: [
        week7Multi("Which word tells you how big the stable is?", ["A huge stable", "A stable", "The stable"], 0, "Huge tells you the size. The other lines do not describe it."),
      ],
      3: [
        week7Multi(
          "Which pair of adjectives is in a sensible order for a mane?",
          ["a long black mane", "a black long mane", "mane long black a"],
          0,
          "Size usually comes before colour. A long black mane sounds natural."
        ),
      ],
    },
    "y-join": {
      1: [
        week7Multi(
          "Which sentence uses and to join two yard jobs?",
          ["Bella filled the bucket and shut the door.", "Bella filled the bucket.", "Filled and"],
          0,
          "And joins two jobs she did. Both parts belong in the same sentence."
        ),
        week7Multi("Which word can join two ideas by showing a difference?", ["but", "bucket", "quietly"], 0, "But joins ideas and shows a difference. Bucket is a thing. Quietly tells how."),
      ],
      2: [
        week7Multi(
          "Which sentence gives a reason with the word because?",
          ["George pitted because the visor was fogged.", "George pitted.", "Because"],
          0,
          "Because answers why. The visor was fogged, so he came in."
        ),
      ],
      3: [
        week7Multi(
          "Which sentence uses when to say the moment something happened?",
          ["When the lights went out, the karts moved.", "The karts moved.", "When"],
          0,
          "When tells the reader the moment. The lights going out is that moment."
        ),
      ],
    },
    "y-spell": {
      1: [
        week7Multi("Which spelling of were is the real word?", ["were", "wur", "where"], 0, "Were is the usual spelling when you mean the past of are. Where asks about a place."),
        week7Multi("Which spelling of people is the real word?", ["people", "peple", "peeple"], 0, "The word people is spelled p-e-o-p-l-e."),
      ],
      2: [
        week7Multi("Which word means 'it is'?", ["it's", "its", "its'"], 0, "It's is short for it is. Its shows belonging, with no apostrophe."),
      ],
      3: [
        week7Multi("Which line uses the British spelling of colour and grey?", ["The colour of the rug is grey.", "The color of the rug is gray.", "colour grey is"], 0, "In Britain we write colour and grey."),
      ],
    },
    "y-read": {
      1: [
        week7Multi(
          "Where was the poodle?",
          ["On the rug", "In the trough", "On the Moon"],
          0,
          "The passage says the poodle was on the rug.",
          "Bella found the miniature poodle on the rug by the stove."
        ),
        week7Multi(
          "What was open?",
          ["The stable door", "The sky", "The verb"],
          0,
          "The passage says the stable door was still open.",
          "George noticed the stable door was still open and called Bella."
        ),
      ],
      2: [
        week7Multi(
          "Why did George pit?",
          ["He could not see through the visor", "The kart wanted a story", "A comma fell off"],
          0,
          "The sentence gives the reason: he could not see through the visor.",
          "George could not see through the visor, so he pitted and asked for help."
        ),
      ],
      3: [
        week7Multi(
          "What can you tell about the driver who lifts off early before the corner?",
          ["They are leaving room to slow down", "They have already won", "They are a pony"],
          0,
          "Lifting off early means they want time to slow. That is a simple inference.",
          "Before the hairpin, the driver lifted off early."
        ),
      ],
    },
    "y-sent": {
      1: [
        week7Multi("Which of these is a finished sentence about the bucket?", ["The bucket steamed.", "The bucket", "Steamed softly"], 0, "A sentence has a who or what, and a doing word, and it finishes."),
        week7Multi("Which line tells someone to do something with the lead rope?", ["Pick up the lead rope.", "The lead rope is long.", "Is the lead rope long?"], 0, "A command tells someone to do something. It can end with a full stop."),
      ],
      2: [
        week7Multi("Which line shows a strong feeling about a lap?", ["What a quick lap!", "The lap was quick.", "Was the lap quick?"], 0, "An exclamation shows a strong feeling and ends with an exclamation mark."),
      ],
      3: [
        week7Multi(
          "Which line joins two whole ideas about the hay net?",
          ["The hay net was empty and Bella refilled it.", "The hay net.", "Refilled"],
          0,
          "A compound sentence joins two clauses that could each stand alone."
        ),
      ],
    },
  },
  science: {
    biology: {
      1: [
        week7Multi("Which one of these can have young?", ["A mouse", "A plastic cone", "A metal bit"], 0, "A mouse is an animal and can have young. A cone and a bit cannot."),
        week7Multi("Plants need light because they…", ["use it to help make food", "are the same as stones", "stop needing water by rule"], 0, "Most plants use light to help make food. Animals eat food instead."),
      ],
      2: [
        week7Multi("Which body part pumps blood around the body?", ["The heart", "The hoof", "The mane"], 0, "The heart pumps blood around the body. That is its job."),
      ],
      3: [
        week7Multi("In a food chain, a carnivore eats…", ["other animals", "only sunlight as a solid meal", "only soil"], 0, "A carnivore eats other animals. A herbivore eats plants."),
      ],
    },
    chemistry: {
      1: [
        week7Multi("A cube of ice left in a warm kitchen will…", ["melt into water", "become a pony", "turn into a flag"], 0, "Warmth can turn solid ice into liquid water. Cold can freeze it again."),
        week7Multi("Which material is a good choice for a rain coat?", ["Cloth that keeps water out", "A paper tissue", "A biscuit"], 0, "A rain coat must keep water out. Tissue goes soggy. The job picks the material."),
      ],
      2: [
        week7Multi("Butter left beside a warm stove will…", ["melt", "become a metal", "freeze harder"], 0, "Warmth can turn a solid into a liquid. Cooling can set it again."),
      ],
      3: [
        week7Multi("Sugar stirred into warm tea will…", ["dissolve, so you may not see the grains", "become a new animal", "turn the tea into wood"], 0, "Sugar dissolves. The sugar is still there, even when you cannot see the grains."),
      ],
    },
    physics: {
      1: [
        week7Multi("A push can make a kart…", ["start to roll", "turn into a plant", "lose its need for a force"], 0, "A push is a force. It can start something moving."),
        week7Multi("Which one of these is a pull, not a push?", ["Tugging a lead rope towards you", "A habitat", "A comma"], 0, "A pull moves something towards you. It is a force."),
      ],
      2: [
        week7Multi("The Sun shines because it…", ["gives out light", "eats hay like a pony", "is a type of verb"], 0, "The Sun is a light source. The Moon is not. The Moon reflects light."),
      ],
      3: [
        week7Multi("A rougher surface usually means…", ["more friction, so things stop sooner", "no friction at all", "the object becomes a gas"], 0, "Rough surfaces rub more. More friction makes a thing stop sooner."),
      ],
    },
    method: {
      1: [
        week7Multi("In a fair test, you change…", ["only one thing", "every part at once", "the date on the page instead of the test"], 0, "If you change two things, you cannot tell which one mattered."),
        week7Multi("A prediction is…", ["what you think will happen, written before you measure", "the result you wish you had", "a type of saddle"], 0, "You write the prediction first. The result is what you then measure."),
      ],
      2: [
        week7Multi(
          "You test which brush cleans a muddy hoof better. What should stay the same?",
          ["How muddy each hoof starts, and how long you brush", "The type of brush, on purpose, as a second change", "The name of the test"],
          0,
          "The brushes can differ. The mud and the time should be the same."
        ),
      ],
      3: [
        week7Multi(
          "If two repeats of a measurement do not match, you should…",
          ["measure a third time and keep every result", "keep only the one you like", "change the prediction so it matches"],
          0,
          "A mismatch is a reason to check, not a reason to hide a number."
        ),
      ],
    },
    "y-alive": {
      1: [
        week7Multi("Which one does not move, grow or have young?", ["A stone", "A beetle", "A daisy"], 0, "A stone does not move, grow or have young. A beetle and a daisy are living."),
        week7Multi("You can sometimes spot living things because they…", ["respond to what is around them", "turn into flags", "stop needing water by rule"], 0, "Living things respond to the world around them. That is one of the signs of life."),
      ],
      2: [
        week7Multi("A robin is a vertebrate because it has…", ["a backbone", "six legs", "a saddle"], 0, "Vertebrates have a backbone. Insects do not."),
      ],
      3: [
        week7Multi("A butterfly grows through which order?", ["Egg, then caterpillar, then butterfly", "Only a helmet", "A pit stop"], 0, "The same animal, different stages. The egg comes before the caterpillar."),
      ],
    },
    "y-plants": {
      1: [
        week7Multi("A plant's stem usually…", ["holds the leaves up", "makes the flower steer", "replaces the Sun"], 0, "The stem holds the plant up. Roots take in water. Leaves catch the light."),
        week7Multi("Most plants make their food in the…", ["leaves", "shoes", "steering wheel"], 0, "The leaves catch the light that helps the plant make food."),
      ],
      2: [
        week7Multi("A seed left in a cold, dry tin may…", ["not start growing", "grow without water by rule", "turn into a kart"], 0, "Many seeds need water and warmth before they germinate."),
      ],
      3: [
        week7Multi("A flower making seeds after pollen arrives is part of…", ["how many plants reproduce", "a pit stop", "melting"], 0, "Pollination lets many plants make seeds. That is how they make the next plant."),
      ],
    },
    "y-body": {
      1: [
        week7Multi("Where in the body are the lungs?", ["In the chest", "In a boot", "In a helmet"], 0, "The lungs sit in the chest and take air in and out."),
        week7Multi("Muscles are useful because they…", ["help the body move", "make food like a leaf", "replace water"], 0, "Muscles pull on bones so you can move. They do not make food."),
      ],
      2: [
        week7Multi("Joints are useful because they…", ["let bones bend, as at the knee", "pump blood on their own as the heart", "melt"], 0, "A joint is where bones meet and can move. The knee is a joint."),
      ],
      3: [
        week7Multi("The job of the heart is…", ["pumping blood around the body", "breathing in the lungs only", "making the skeleton green"], 0, "The heart pushes blood to the body. The lungs are a different job."),
      ],
    },
    "y-mats": {
      1: [
        week7Multi("Which material soaks up water?", ["A sponge", "A rubber boot", "A metal bit"], 0, "A sponge soaks water up. Rubber keeps water out."),
        week7Multi("Glass is a good choice for a window because it…", ["lets you see through it", "is a liquid you drink", "is invisible and also soft like cloth"], 0, "The job needs something you can see through. Glass can do that."),
      ],
      2: [
        week7Multi("A material that keeps its shape when you try to bend it is…", ["rigid", "always magnetic", "a gas"], 0, "Rigid means it keeps its shape. Flexible means it can bend."),
      ],
      3: [
        week7Multi("A wooden spoon in a hot drink stays cooler in the hand than a metal spoon because wood…", ["does not let heat through as well", "is a liquid", "turns into ice"], 0, "Heat travels more easily through metal than through wood."),
      ],
    },
    "y-push": {
      1: [
        week7Multi("To start a ball that is sitting still you need…", ["a force", "a louder name", "no force at all"], 0, "A force can start something moving. A push or a kick can be that force."),
        week7Multi("Two magnets can push apart when…", ["the ends that repel are facing", "they are made of paper", "you switch gravity off"], 0, "Some ends of magnets push away. That push is a force."),
      ],
      2: [
        week7Multi("A dropped hoof pick falls because of…", ["gravity", "a comma", "a yellow flag"], 0, "Gravity pulls things towards the Earth. That is why the pick falls."),
      ],
      3: [
        week7Multi("On ice, a sliding boot travels further because…", ["friction is smaller", "friction has been made bigger", "ice means the same as a rough yard"], 0, "Ice is smooth. Less friction means the boot slides further."),
      ],
    },
    "y-home": {
      1: [
        week7Multi("A good habitat gives a living thing food, shelter and…", ["water", "a full stop", "a steering wheel"], 0, "A habitat is the place that supplies those needs, including water."),
        week7Multi("Which animal could use a hedge as its habitat?", ["A hedgehog", "A helmet", "A question mark"], 0, "Hedgehogs can feed and shelter in hedges. A hedge can be part of their habitat."),
      ],
      2: [
        week7Multi("In the chain grass → rabbit → fox, the fox eats the…", ["rabbit", "grass, as the only food", "arrow"], 0, "The arrow means 'is eaten by'. The rabbit is eaten by the fox."),
      ],
      3: [
        week7Multi("A duck's webbed feet are an adaptation because they…", ["help it swim", "make it photosynthesise", "replace the need for a habitat"], 0, "An adaptation is a feature that helps something survive where it lives."),
      ],
    },
    "y-sky": {
      1: [
        week7Multi("We get day and then night because…", ["the Earth spins", "the Sun switches off at tea time", "a flag tells the sky"], 0, "The Earth turns. Your side faces the Sun, then faces away. That is day and night."),
        week7Multi("When your side of the Earth is facing the Sun, it is…", ["day", "always winter", "a new planet"], 0, "Facing the Sun is day. Facing away is night."),
      ],
      2: [
        week7Multi("A day is about the time the Earth takes to…", ["spin once", "go once around the Sun", "fill a bucket"], 0, "One spin is about a day. One trip around the Sun is about a year."),
      ],
      3: [
        week7Multi("In the solar system, Earth is…", ["a planet that goes around the Sun", "the star in the middle", "a moon of Mars"], 0, "Earth is a planet. The Sun is the star in the middle."),
      ],
    },
  },
  horses: {
    care: {
      1: [
        week7Multi("You keep your voice quiet near a horse's head because…", ["a shout can startle them", "horses only hear whispers from the heels", "a loud voice is the same as a treat"], 0, "Horses hear well. A quiet voice is kinder. A shout can send them forward."),
        week7Multi("A horse that pins its ears flat and swishes its tail is…", ["warning you to give space", "asking for a hug around the heels", "ready for a child to climb on"], 0, "Pinned ears and a swishing tail are a warning. Step away and fetch an adult."),
      ],
      2: [
        week7Multi("You notice a horse not drinking on a hot afternoon. You…", ["tell the person who knows that horse", "add a double feed to cheer them up", "ignore it until next week"], 0, "A change in drinking can matter. The yard decides. You do not invent a treatment."),
      ],
      3: [
        week7Multi("A cut on a heel is…", ["reported the same day", "covered with any cream you find", "left until it matches a picture"], 0, "A cut can need a grown-up. The yard or the vet decides the next step."),
      ],
    },
    water: {
      1: [
        week7Multi("A bucket that is only half full at morning check is…", ["refilled on that visit", "left until the evening", "tipped over the bed"], 0, "Water is a daily need. Half full still means you top it up."),
        week7Multi("A bucket left in full sun all day should be…", ["checked, not assumed to be fresh", "used as a feed scoop", "thrown over the horse"], 0, "Warm water can go stale. Look, tip it if the yard says so, and refill."),
      ],
      2: [
        week7Multi("A trough with a thin lid of ice needs…", ["the ice broken so the horse can drink", "to be left, because ice is a drink", "a handful of feed on top"], 0, "A lid of ice stops them drinking. Break it and look again later."),
      ],
      3: [
        week7Multi("A bucket that smells sour is…", ["emptied and refilled", "stirred and left", "a sign to add salt"], 0, "Sour water is not the drink you want. Empty it, refill, and tell an adult if it keeps happening."),
      ],
    },
    feeding: {
      1: [
        week7Multi("You scoop the feed the chart names because…", ["each horse can have a different amount", "every horse gets the biggest scoop", "charts are only for people to ignore"], 0, "The chart is the instruction. A guess can be too much."),
        week7Multi("You shut the feed-room door so that…", ["a loose horse cannot help themselves", "the door is a toy", "feeds mix on purpose"], 0, "An open feed room is an invitation. Shut it."),
      ],
      2: [
        week7Multi("A feed that is dusty and crawling is…", ["not fed", "shaken and used", "dried on a radiator"], 0, "Dust and mites mean it has gone off. Tip it out where the yard says, and tell someone."),
      ],
      3: [
        week7Multi("A horse that leaves half the feed may be…", ["unwell, so you tell an adult", "asking for a bigger scoop", "fine if you add sweets"], 0, "Leaving food can be a sign. You do not invent a treat. You tell the yard."),
      ],
    },
    grooming: {
      1: [
        week7Multi("Mud on the legs is brushed with…", ["a soft brush, not the hoof pick", "a hoof pick used as a scraper on the skin", "the metal curry comb on the face"], 0, "The hoof pick is for the hoof. Skin needs a brush. The face stays on a soft cloth."),
        week7Multi("You pick up a dropped brush by…", ["stepping to the side, not kneeling behind the heels", "kneeling under the belly", "reaching between the hind legs"], 0, "Heels are not a place to kneel. Step to the shoulder side, or ask the horse to move."),
      ],
      2: [
        week7Multi("A hoof that smells strongly and looks black in the frog is…", ["shown to an adult", "painted over", "left as a grip"], 0, "A strong smell can mean a problem in the frog. An adult decides. You do not treat it yourself."),
      ],
      3: [
        week7Multi("You find a rub mark under the girth. You…", ["tell an adult before the saddle goes back on", "tighten the girth to hide it", "cover it with more mud"], 0, "A rub can mean the girth or the saddle does not fit. Riding over it can make it worse."),
      ],
    },
    stable: {
      1: [
        week7Multi("Before you slide a stable bolt you…", ["look over the door", "shout and rush in", "throw the bucket in first"], 0, "Look, speak, then open. A horse standing at the door needs a moment."),
        week7Multi("Wet patches in the bed are…", ["skipped out with the droppings", "left as a cool patch", "fed back to the horse"], 0, "A wet bed is not a dry bed. Skip it out."),
      ],
      2: [
        week7Multi("A loose screw on a door bolt is…", ["reported before a hoof finds the gap", "a new window", "tightened with baler twine by a child"], 0, "A loose bolt can fail. Tell an adult. Do not invent a repair."),
      ],
      3: [
        week7Multi("Bedding stuffed into a shut window can…", ["stop fresh air, so the yard decides how much bank to leave", "replace water", "be piled over the door"], 0, "Horses need air. Banks are a yard choice. They are not a reason to block the window."),
      ],
    },
    riding: {
      1: [
        week7Multi("In the saddle you sit…", ["in the middle, not tipped onto one hip", "as far forward as the ears", "standing in the stirrups at walk on purpose"], 0, "The middle is the balanced place. An instructor watches the detail."),
        week7Multi("At walk the reins stay…", ["with a little slack, as you were taught", "hauled tight the whole way", "dropped on the neck"], 0, "A quiet contact is the lesson. A haul is not."),
      ],
      2: [
        week7Multi("To turn you…", ["look where you want to go and ask with the rein, as you were taught", "pull as hard as you can", "drop the reins and hope"], 0, "Eyes lead the turn. The rein is a quiet ask."),
      ],
      3: [
        week7Multi("In the school you leave…", ["a horse's length behind the horse in front", "no gap, so the tails touch", "the track by cutting across"], 0, "Room is the rule. The instructor sets the distance."),
      ],
    },
    tack: {
      1: [
        week7Multi("The numnah under the saddle should be…", ["smooth, not bunched", "twisted into a rope", "left in the wheelbarrow"], 0, "A bunch under the saddle becomes a sore. Smooth it before you girth up."),
        week7Multi("If you have been shown the throatlash, you leave room for…", ["a fist, rather than choking it tight", "no gap at all", "the whole hat"], 0, "Too tight is uncomfortable. An adult confirms the fit. The hat is a separate rule and it stays on."),
      ],
      2: [
        week7Multi("A noseband that pinches the skin is…", ["loosened by an adult", "pulled tighter", "left because it looks smart"], 0, "Pinched skin is a poor fit. You do not tighten it. An adult adjusts it."),
      ],
      3: [
        week7Multi("A stirrup leather that is cracked is…", ["shown to an adult before you mount", "fine if you trot gently", "a reason to leave the hat off"], 0, "A crack can snap. Do not mount on it. A hat is a separate rule and it stays on."),
      ],
    },
    history: {
      1: [
        week7Multi("A farrier's job with horses is often…", ["fitting shoes", "driving Formula 1 cars", "writing the feed chart in Latin only"], 0, "Shoes are still fitted by a farrier. A child does not shoe a horse."),
        week7Multi("A plough horse was used to…", ["pull a plough", "fly", "replace a tractor in a race"], 0, "Plough horses pulled farm tools. That is history, not a job for a child's pony."),
      ],
      2: [
        week7Multi("A stagecoach was pulled by…", ["a team of horses", "a kart engine", "a single flag"], 0, "Teams of horses pulled coaches along the roads. The work was hard."),
      ],
      3: [
        week7Multi("Cavalry, in history, means soldiers who…", ["rode horses", "flew as the first job", "drove tanks as the only job"], 0, "Cavalry rode. Remembering them is history, not a game."),
      ],
    },
    "h-lead": {
      1: [
        week7Multi("You hold the lead rope…", ["near the clip, with the spare folded, not wrapped around your hand", "only at the very end, so you get dragged", "in your teeth"], 0, "Near the clip you can ask the horse to halt. A wrap around a hand can trap you."),
        week7Multi("If the horse pulls forward you…", ["stop and ask again, rather than being dragged", "run to keep up and laugh", "drop the rope and chase"], 0, "A pull is a moment to stop and reset. Chasing makes it a game."),
      ],
    },
    "h-field": {
      1: [
        week7Multi("You shut the field gate…", ["behind you, even for a short visit", "only if a grown-up is watching", "by leaving it on the latch"], 0, "An open gate is how horses get onto the lane. Shut it."),
        week7Multi("Sitting down to eat a snack among loose horses is…", ["a poor idea, because feet and food get mixed", "the safest place", "how you call them in"], 0, "Food in a pocket and a person on the ground is a muddle. Eat outside the gate."),
      ],
    },
    "h-rug": {
      1: [
        week7Multi("The fillet string under the tail is fastened so that…", ["the rug cannot blow up over the back", "the rug works undone", "the order does not matter"], 0, "The string keeps the back of the rug down. Ask to be shown if you forget."),
        week7Multi("A rug that pulls tight across the chest is…", ["too small, so you change it rather than forcing the clips", "a style", "a sign to add another rug on top"], 0, "A tight chest rubs. Tell an adult and use the size that fits."),
      ],
    },
  },
  f1: {
    "f-teams": {
      1: [
        week7Multi("In Formula 1, the driver is…", ["the person in the seat", "the whole team", "the person waving the flag"], 0, "The driver is one person. The team is everyone who builds and runs the car."),
        week7Multi("In Formula 1, a team principal is…", ["the person who leads the team", "a flag colour", "a type of tyre"], 0, "The team principal leads. The driver is still the person in the seat."),
      ],
      2: [
        week7Multi("The people on the pit wall can…", ["talk to the driver by radio", "drive the car from the crowd", "change the flag colours mid-lap"], 0, "The radio is how the wall and the driver speak. A child does not borrow that radio."),
      ],
      3: [
        week7Multi("A driver who only runs a test is…", ["not automatically in the race", "the race winner", "a marshal"], 0, "A test is practice for the team. The race entry is a separate decision."),
      ],
    },
    "f-flags": {
      1: [
        week7Multi("A yellow flag in Formula 1 means…", ["danger, so slow down and do not overtake", "you have won", "the track is clear to race on"], 0, "Yellow is caution. You slow down. Overtaking waits."),
        week7Multi("When a chequered flag is waved in Formula 1, it means…", ["the session is finished", "danger on the next bend", "one more racing lap at full speed"], 0, "Chequered is the finish of the session. It is not a yellow flag."),
      ],
      2: [
        week7Multi("A white flag, in the usual warning, can mean…", ["a slow car is ahead", "you have won the championship", "the pit lane is a picnic"], 0, "White warns of something much slower. You do not charge up to it."),
      ],
      3: [
        week7Multi("A black flag shown to one Formula 1 car means…", ["that car must come in", "that car set the fastest lap", "the whole field takes lunch"], 0, "It is aimed at one car. They come in. It is not a cheer."),
      ],
    },
    "f-pits": {
      1: [
        week7Multi("Formula 1 gives the pit lane a speed limit so that…", ["people working there stay safer", "the cars can fly", "the tyres become flags"], 0, "A speed limit is a safety rule. It is not a suggestion to a child with a kart."),
        week7Multi("The light or the sign at a stop tells the driver…", ["when the car may leave", "which horse to saddle", "the winner of next year"], 0, "The release is a signal. The car does not leave on a guess."),
      ],
      2: [
        week7Multi("A stop for fresh tyres is…", ["a plan the team makes", "a surprise the driver invents in the middle of a corner", "the same as a yellow flag"], 0, "The stop is decided. The driver does not invent it halfway round a bend."),
      ],
      3: [
        week7Multi("A wheel that is not tight must…", ["stop the car being released", "count as a bonus", "be ignored if the lap was quick"], 0, "A loose wheel is dangerous. The release waits until the work is finished."),
      ],
    },
    "f-car": {
      1: [
        week7Multi("The steering wheel in a Formula 1 car…", ["has buttons the driver uses", "is a flag", "comes off so a child can play with it"], 0, "The wheel is part of the car. The buttons are for the driver, not a toy."),
        week7Multi("Formula 1 wet-weather tyres have grooves so they can…", ["clear water", "work best on a dry track with no rain", "replace the brakes"], 0, "Grooves help move water. Slicks, with no grooves, are for a dry track."),
      ],
      2: [
        week7Multi("A front wing helps the car by…", ["pushing it down onto the track", "making it fly", "replacing the steering"], 0, "The wing is for downforce. More grip is the idea. It is not flight."),
      ],
      3: [
        week7Multi("If a tyre punctures, the driver usually…", ["pits or stops, rather than racing on a flat tyre", "goes faster", "waves a chequered flag"], 0, "A flat tyre is unsafe. Coming in is the sensible action."),
      ],
    },
    "f-history": {
      1: [
        week7Multi("Formula 1 is a championship for…", ["open-wheel racing cars", "horses", "go-karts at a club"], 0, "Formula 1 cars are open-wheel racing cars. A club kart is a different sport."),
        week7Multi("On a circuit, the start line and the finish line are often…", ["the same place", "in different countries", "inside a stable"], 0, "You start and finish at the line. One lap brings you back to it."),
      ],
      2: [
        week7Multi("In Formula 1, a grand prix is…", ["one race in the championship", "a single lap only", "a type of flag"], 0, "Each grand prix is one round. The championship is the whole set of rounds."),
      ],
      3: [
        week7Multi("Which Formula 1 fact will still be true next year?", ["Silverstone held a round of the first championship in 1950", "This weekend's tyre choice", "The name of next year's champion"], 0, "1950 stays true. A tyre choice is news, and news goes out of date."),
      ],
    },
    "f-sums": {
      1: [
        week7Typed("A story-lap is 73 seconds. Which is quicker, 73 seconds or 88 seconds?", "73", "Less time is faster. 73 is a shorter lap than 88."),
        week7Multi("Five equal story-laps of 20 seconds take…", ["100 seconds", "20 seconds altogether", "25 seconds"], 0, "20 five times is 100. A real race has many more laps."),
      ],
      2: [
        week7Typed("A story-car loses 5 seconds a lap for 3 laps. How many seconds is that?", "15", "5 × 3 = 15 seconds. A real gap depends on the cars and the track."),
      ],
      3: [
        week7Typed("A pit stop costs 18 seconds and the new tyres then save 3 seconds a lap. After 4 laps, how many seconds are still lost?", "6", "4 × 3 = 12 seconds saved. 18 − 12 = 6 still lost. This is a story sum, not a real stop."),
      ],
    },
  },
  horseworld: {
    "w-breeds": {
      1: [
        week7Multi("A pony, on the usual height rule, measures…", ["14.2 hands or under", "always over 18 hands", "in racing laps"], 0, "14.2 hands and under is the usual pony line. Over that is a horse. 14.2 means 14 hands and 2 inches, not a decimal."),
        week7Multi("A Shetland is best described as…", ["a small pony", "a tall heavy horse like a Shire", "a type of kart"], 0, "Shetlands are small ponies. They are not Shires."),
      ],
      2: [
        week7Multi("A cob is often recognised as…", ["a sturdy riding horse, shorter and strong", "a horse with no legs", "a Formula 1 car"], 0, "Cobs are sturdy riding types. One horse is still an individual."),
      ],
      3: [
        week7Multi("A hand is 4 inches. Counting height at the withers means you measure…", ["where the neck meets the back", "at the ears", "at the frog of the hoof"], 0, "The withers are the point. Ears would make the number silly."),
      ],
    },
    "w-gaits": {
      1: [
        week7Multi("The walk, compared with the trot, is…", ["slower, and it is four beats", "faster than gallop", "a jump"], 0, "Walk is the slow four-beat gait. Trot is quicker and has two beats."),
        week7Multi("The sound of walk is…", ["four beats", "one long whistle", "a car horn"], 0, "Each footfall can be heard. That gives walk its four beats."),
      ],
      2: [
        week7Multi("The canter, as a gait, is…", ["slower than gallop, with a leading leg", "the same as halt", "a four-beat walk"], 0, "Canter has a leading leg. Gallop is the faster gait."),
      ],
      3: [
        week7Multi("A flying change, once it is taught, is…", ["a change of leading leg in canter while the horse stays in canter", "the horse falling", "a flag"], 0, "The leading leg changes. It is a lesson, not an accident you ignore."),
      ],
    },
    "w-famous": {
      1: [
        week7Multi("The Grand National, at Aintree, is a race…", ["for horses, over fences", "for Formula 1 cars", "inside a stable"], 0, "It is a famous jump race at Aintree. It is not a motor race."),
        week7Multi("Red Rum's three wins in the Grand National were in…", ["1973, 1974 and 1977", "last weekend only", "1950 as a motor race"], 0, "Three wins: 1973, 1974 and 1977. That history does not change."),
      ],
      2: [
        week7Multi("Showjumping, in the ring, is a sport of…", ["knocking as few poles as you can, in the time allowed", "who writes the longest sentence", "the loudest pony"], 0, "Poles down cost faults. It is not a flat race."),
      ],
      3: [
        week7Multi("Eventing is three tests. Which set is the usual one?", ["Dressage, showjumping and cross-country", "Only a spelling test", "A motor race and a pit stop"], 0, "The three tests are dressage, showjumping and cross-country. Time and faults matter."),
      ],
    },
    "w-rules": {
      1: [
        week7Multi("You do not walk under a horse's belly because…", ["they may move, and you are in the way", "it is the safest path", "bellies are handles"], 0, "Go the long way, where they can see you. Under the belly is a poor shortcut."),
        week7Multi("Riding boots, if your lesson uses them, are…", ["on before you mount", "optional once you can trot", "a replacement for a hat"], 0, "Boots are kit for the lesson. The hat is separate and it still goes on."),
      ],
      2: [
        week7Multi("In a showjumping round, a refusal usually means…", ["faults", "a bonus", "the round is deleted from history"], 0, "A refusal costs faults. The exact number can depend on the rules of that class."),
      ],
      3: [
        week7Multi("Falling off and then catching the horse is…", ["a moment to stop, check, and wait for the instructor", "a reason to jump straight back without looking", "a type of feed"], 0, "People and tack get checked. The instructor says when you remount."),
      ],
    },
    "w-move": {
      1: [
        week7Multi("In Britain, the off side means…", ["the right side", "the left side", "the ears"], 0, "Off is right. Near is left. You still approach where the horse can see you."),
        week7Multi("A horse sees a wide view, so a hand appearing from nowhere…", ["can startle them", "is the same as a quiet voice at the shoulder", "is how you lead"], 0, "Let them see the hand. A sudden appearance can send a horse forward."),
      ],
      2: [
        week7Multi("A lifted head and a tight mouth, together, can mean…", ["the horse is worried", "come closer for a hug at the heels", "offer a treat under the belly"], 0, "A tight mouth can be worry. Give space. Heels and the belly are not places for a treat."),
      ],
      3: [
        week7Multi("A horse that spins away from a flapping coat is showing…", ["a flight reaction", "a reading habit", "a wish to discuss the coat"], 0, "Flight is the prey-animal habit. A folded coat and a quiet handler give them less to flee from."),
      ],
    },
    "w-sums": {
      1: [
        week7Typed("How many inches are in 6 hands?", "24", "A hand is 4 inches. Six hands are 24 inches."),
        week7Multi("9 hands, with no extra inches, is…", ["36 inches", "9 inches", "9.2 inches"], 0, "9 × 4 = 36 inches. 9.2 would be 9 hands and 2 extra inches, and it is not a decimal."),
      ],
      2: [
        week7Typed("A pony of 11 hands, with no extra inches, is how many inches? A hand is 4 inches.", "44", "A hand is 4 inches, so 11 hands is 44 inches."),
      ],
      3: [
        week7Typed("15 hands is 60 inches. How many inches is 60 + 4?", "64", "60 and 4 more is 64 inches. 16 hands, with no extra inches, is 64 inches."),
      ],
    },
  },
};

const WEEK7_KART = {
  safety: {
    1: [
      week7Row("You fasten the chin strap…", ["before the kart moves", "after the first corner", "only if it looks tidy"], 0, "The strap is what keeps the helmet on. It is done up before you roll.", 2),
      week7Row("Hands and feet stay inside the kart…", ["until a marshal says the session is over", "so you can touch the tyres", "when you want to point at a friend"], 0, "Inside means inside. A moving kart is not a place to reach out.", 3),
    ],
    2: [
      week7Row("A kart spinning ahead of you is a reason to…", ["slow and leave room", "dive past while it is sideways", "close your eyes"], 0, "A spinning kart needs space. You do not fill that space.", 3),
    ],
    3: [
      week7Row("If the steering stops working, you…", ["stay in the seat, hands in, and wait", "climb onto the engine cover", "undo the strap to look braver"], 0, "Other karts are coming. A still, predictable you is the safe you.", 4),
    ],
  },
  kit: {
    1: [
      week7Row("The race suit is zipped up so that…", ["it stays on you", "it can flap in the wheels", "you can leave it in the pits"], 0, "A zipped suit stays where it should. Flapping cloth and wheels do not mix.", 2),
      week7Row("Long hair is tied away so that…", ["it cannot catch", "it looks faster", "the helmet can be left off"], 0, "Loose hair can catch. Tie it. The helmet still goes on.", 3),
    ],
    2: [
      week7Row("A visor so scratched you cannot see the corner is…", ["a reason to stop or change it", "cleared by going faster", "a new racing line"], 0, "Seeing is the rule. A scratched visor that hides the corner is not a joke.", 3),
    ],
    3: [
      week7Row("Boots that slip off the pedal are…", ["reported before you drive", "a reason to drive in socks", "fine if you press harder"], 0, "A boot that slips is a boot that misses the pedal. Tell an adult.", 4),
    ],
  },
  kart: {
    1: [
      week7Row("The steering wheel turns…", ["the front wheels", "the rear bumper only", "the flag"], 0, "You turn the wheel, and the front wheels turn. That is how the kart points.", 2),
      week7Row("You do not touch a hot engine because…", ["it can burn", "it is a seat", "marshals like fingerprints"], 0, "Hot metal burns. Look, do not grab. A marshal or a mechanic handles it.", 3),
    ],
    2: [
      week7Row("On a kart, a chain guard is there so that…", ["clothing stays out of the chain", "the chain looks pretty", "you can rest a hand on it"], 0, "A chain can catch cloth. The guard is the barrier. Leave it on.", 3),
    ],
    3: [
      week7Row("A kart that pulls to one side is…", ["reported, not fought for the whole session", "your new style", "fixed by leaning out"], 0, "A pull can be a mechanical problem. Tell the pit. Do not wrestle it in silence.", 4),
    ],
  },
  pedals: {
    1: [
      week7Row("On most karts you will meet, the right pedal is…", ["the go pedal", "the radio", "a footrest you ignore"], 0, "Right is usually go. The briefing confirms it before you roll.", 2),
      week7Row("On a kart you brake…", ["in a straight line, before the corner, as you were shown", "in the middle of the turn at full lock", "never"], 0, "Straight-line braking is the usual lesson. The corner is for turning.", 3),
    ],
    2: [
      week7Row("Pressing the go pedal and the brake together is…", ["not a plan", "how you steer", "what a green flag asks"], 0, "One foot asks to go. The other asks to stop. Together they fight.", 3),
    ],
    3: [
      week7Row("A brake that feels soft is…", ["a reason to come in and tell a marshal", "a reason to go faster", "normal if you ignore it"], 0, "Soft brakes may not stop you. Come in. Do not hope.", 4),
    ],
  },
  marshal: {
    1: [
      week7Row("A marshal's raised hand is…", ["an instruction", "a wave hello you can ignore", "the start of a race you invent"], 0, "A raised hand means look and obey. It is not a greeting.", 2),
      week7Row("You answer a marshal…", ["with a nod or a thumb, as the briefing said", "by shouting across the track", "by climbing out"], 0, "A small signal shows you heard. Shouting and climbing wait.", 3),
    ],
    2: [
      week7Row("Arguing with a marshal on a live track is…", ["not the moment", "how points are scored", "what a yellow flag asks"], 0, "The live track is for driving the instruction. The conversation can wait.", 3),
    ],
    3: [
      week7Row("If a marshal points you into the pit lane, you…", ["go in", "take one more racing lap", "stop on the racing line"], 0, "Pointing in means in. The racing line is not a parking place.", 4),
    ],
  },
  flags: {
    1: [
      week7Row("A yellow flag at a kart track means…", ["slow down and no overtaking", "full speed, the corner is a game", "you have won"], 0, "Yellow is caution. You slow down. You do not overtake.", 2),
      week7Row("A green flag at a kart track means…", ["you may go, as the briefing explained", "danger, stop on the track", "the session is finished"], 0, "Green is the all-clear to go. It is not a yellow flag.", 3),
    ],
    2: [
      week7Row("A red flag at a kart track means…", ["the session stops", "one more racing lap", "the winner's colour only"], 0, "Red means stop. You slow and follow the instruction.", 3),
    ],
    3: [
      week7Row("A blue flag at a kart track means…", ["let a faster kart past without weaving", "you must block them", "the pit lane is shut forever"], 0, "Blue is a warning that someone quicker is there. You leave a way past.", 4),
    ],
  },
  driving: {
    1: [
      week7Row("When you drive a kart you look…", ["where you want the kart to go", "at your boots", "at the crowd"], 0, "The kart follows your eyes. Look through the corner.", 2),
      week7Row("Both hands stay on the wheel…", ["unless you were shown otherwise", "so one hand can wave", "only on the straight at full speed, then you let go"], 0, "Two hands is the usual hold. Waving waits until you are out of the kart.", 3),
    ],
    2: [
      week7Row("Resting a hand on a tyre is…", ["a way to get a hand caught", "how you steer", "what the briefing asks"], 0, "A tyre is not a handhold. Keep hands on the wheel.", 3),
    ],
    3: [
      week7Row("A kart that is sliding is a reason to…", ["be smoother, not to yank the wheel", "add a sudden yank", "stand up"], 0, "A slide wants a calm hand. A yank makes it worse.", 4),
    ],
  },
  corners: {
    1: [
      week7Row("You turn in…", ["after you have slowed, not while you are still flat out", "at full speed, then brake", "on the grass"], 0, "Slow first, then turn. That is the usual order.", 2),
      week7Row("The outside of a corner, if you were shown that line, gives you…", ["more room", "a shortcut across the grass", "a place to stop"], 0, "The outside is space. The grass is not the track.", 3),
    ],
    2: [
      week7Row("Cutting across the grass to save time is…", ["off the track", "the racing line", "what a green flag means"], 0, "The track is the tarmac. The grass is off.", 3),
    ],
    3: [
      week7Row("Two karts side by side need…", ["a kart's width each", "to touch the whole way", "one of them to use the grass"], 0, "Room is the rule. You do not squeeze someone off.", 4),
    ],
  },
  pits: {
    1: [
      week7Row("In the pit lane you wait…", ["behind the line the briefing showed", "on the racing line", "in the middle of the exit"], 0, "The line is the place. The exit is for karts that have been sent.", 2),
      week7Row("Running in the pit lane is…", ["how people get hurt", "the quick way to the kart", "what a marshal wants"], 0, "You walk. A pit lane has karts and tools.", 3),
    ],
    2: [
      week7Row("A tool left on the ground is…", ["a trip, so you tell an adult", "a new kerb", "fine if you kick it aside"], 0, "Tools are not yours to kick. Tell the person whose pit it is.", 3),
    ],
    3: [
      week7Row("You drive out of the pits…", ["only when a marshal has sent you", "when you feel ready", "if the gap looks small"], 0, "The marshal releases you. A feeling is not a release.", 4),
    ],
  },
  racing: {
    1: [
      week7Row("The start is when…", ["the lights or the flag say go", "you feel ready", "the kart in front moves a centimetre"], 0, "The signal starts the session. Jumping it is a false start.", 2),
      week7Row("You race…", ["the kart in front, not a person you are cross with", "the argument from the paddock", "with your visor up"], 0, "The job is the kart and the track. A cross mood is not a plan.", 3),
    ],
    2: [
      week7Row("A gap that is closing is…", ["not automatically yours", "always a pass", "a reason to shut your eyes"], 0, "A closing gap can disappear. You pass when there is room.", 3),
    ],
    3: [
      week7Row("Finishing a session without a bump, on a first season, is…", ["a good result", "a failure", "not worth mentioning"], 0, "Clean is the aim while you learn. Fast can come after clean.", 4),
    ],
  },
  line: {
    1: [
      week7Row("The track is…", ["the tarmac inside the white lines", "the grass and the gravel", "wherever the kart fits"], 0, "Inside the lines is the track. Outside is off.", 2),
      week7Row("A kerb is…", ["not a shortcut you ride for the whole corner", "the racing line for every lap", "a place to stop"], 0, "A kerb can be used as the briefing says. It is not a new road.", 3),
    ],
    2: [
      week7Row("All four wheels over the white line can mean…", ["you are off the track, if the briefing said so", "a bonus", "the same as a pit stop"], 0, "The briefing sets the rule. Four wheels out is often off.", 3),
    ],
    3: [
      week7Row("When you rejoin the track you…", ["wait for a gap, rather than darting across someone's nose", "aim at the nearest kart", "stay on the grass for the rest of the lap"], 0, "Rejoining is a merge. You wait for space.", 4),
    ],
  },
  respect: {
    1: [
      week7Row("At the end you…", ["say thanks, as the club does", "leave the kart on the track", "blame the pedals out loud"], 0, "People gave up their time. Thanks is part of the day.", 2),
      week7Row("Laughing at a spin is…", ["unkind", "part of the points", "what a yellow flag asks"], 0, "A spin is a lesson for them. It is not a joke for the pit lane.", 3),
    ],
    2: [
      week7Row("When you pass a slower kart you…", ["leave them room", "crowd them onto the grass", "brake-test them after"], 0, "A pass needs space. Crowding is not a pass.", 3),
    ],
    3: [
      week7Row("A story about someone's crash, posted for a laugh, is…", ["unkind", "part of the club notes", "what the briefing asks"], 0, "A crash is a lesson, not content. You do not share it for a laugh.", 4),
    ],
  },
  "k-brief": {
    1: [
      week7Row("You arrive for the briefing…", ["in time to hear all of it", "halfway through, and guess the rest", "after the session has started"], 0, "The flags and the stopping places are in the briefing. You need the whole thing.", 2),
      week7Row("A phone during the briefing is…", ["away, so you hear the flags", "a good notepad if you film the marshal", "how you learn the track"], 0, "Eyes and ears are on the marshal. The phone waits.", 2),
    ],
  },
  "k-rain": {
    1: [
      week7Row("On a kart track, painted white lines in the wet are often…", ["slipperier than the rest of the track", "the grippiest place", "a reason to brake later"], 0, "Paint can be slick when it is wet. Treat the lines with care.", 2),
      week7Row("In the rain you leave…", ["a bigger gap than on a dry track", "no gap, to stay brave", "the track and use the grass"], 0, "Less grip means more space. The gap is part of the lap.", 2),
    ],
  },
  "k-cheer": {
    1: [
      week7Row("At a kart track you watch from…", ["behind the barrier the track has put there", "the pit exit", "the kerb"], 0, "The barrier is the line. The exit and the kerb are not spectator places.", 2),
      week7Row("Leaning over the pit wall to touch a kart is…", ["not allowed", "how you congratulate a driver", "what the briefing asks of visitors"], 0, "A kart can move. Hands stay your side of the wall.", 2),
    ],
  },
};

const WEEK7_INVEST = {
  compound: {
    1: [
      week7Row("£4 put in a story pot, and £4 the next week, with nothing taken out, is…", ["£8", "£4", "£0"], 0, "4 and 4 make 8. This is a story pot, not a promise about a real bank.", 2),
      week7Row("Coins you tip out to spend are…", ["no longer in the pot", "still in the pot as well", "turned into flags"], 0, "The pot only keeps what you leave in it.", 3),
    ],
    2: [
      week7Row("A story pot of £10 that gains £1, which you then leave in, can next gain on…", ["£11", "only the original £10, by a rule that ignores the £1", "nothing, because gains are deleted"], 0, "The new total is what sits there. That is the snowball idea. It is not a promise.", 3),
    ],
    3: [
      week7Row("Taking the gain out every time means the snowball…", ["stays small", "must grow faster", "becomes a promise"], 0, "The gain has to stay if you want growth on growth. Nothing here promises a profit.", 4),
    ],
  },
  spend: {
    1: [
      week7Row("A bus fare you need on Monday is…", ["a need", "a want you can skip if a toy is nicer", "interest"], 0, "Getting there is a need. The toy can wait.", 2),
      week7Row("Money already promised for a school trip stays…", ["with that trip", "in a story about coins", "in a stranger's message"], 0, "A trip has a date. It is not the long pot.", 3),
    ],
    2: [
      week7Row("Buying the brightest thing by the till is…", ["a hurry, not a plan", "always a need", "interest"], 0, "A plan was written before the shop. The bright thing by the till is not the plan.", 3),
    ],
    3: [
      week7Row("A want you still like after a month of waiting is…", ["a fairer choice than one you grabbed", "a rule that you must buy it", "interest"], 0, "The month was a test. You can still say yes, or you can still say no.", 4),
    ],
  },
  twenty: {
    1: [
      week7Row("If you have £5 of pocket money and you set aside the 20% idea, you set aside…", ["£1", "£5", "20 pence"], 0, "A fifth of £5 is £1. The other £4 still has jobs. A parent chooses the real amount.", 2),
      week7Row("In this saving lesson, the slice you set aside is…", ["a habit, and the rest still has jobs", "every coin you have", "a tax you invent"], 0, "Saving is a slice. The rest still pays for the things you planned.", 3),
    ],
    2: [
      week7Row("A week you can set aside nothing, you…", ["leave the old pot alone", "empty the pot to make the number look right", "skip the note"], 0, "A missed week is a missed week. The old savings stay.", 3),
    ],
    3: [
      week7Row("20p out of every pound of birthday money, in this lesson, is…", ["the same idea as a fifth", "the whole pound", "a fine"], 0, "20p is a fifth of £1. The lesson calls that 20%. A parent chooses the real amount.", 4),
    ],
  },
  time: {
    1: [
      week7Row("A pot you will not need until next Christmas has…", ["more weeks to sit than a pot for tomorrow", "less time than a day", "no calendar"], 0, "The date chooses the pot. Tomorrow's money stays easy to reach.", 2),
      week7Row("Checking the number every hour does not…", ["add pounds by itself", "tell you what is in the pot", "count as leaving it alone"], 0, "Looking is not the same as adding. Growth, when it happens, takes time.", 3),
    ],
    2: [
      week7Row("A goal that is a year away can sit in…", ["a pot you do not need for the school shoes", "the envelope for this week's shoes", "a stranger's link"], 0, "Near money and far money have different homes.", 3),
    ],
    3: [
      week7Row("Many small adds, left for years, are…", ["the lesson, not a promise of profit", "a rule that the number only rises", "a rule that children must buy shares"], 0, "The habit is the lesson. Nothing here promises a profit.", 4),
    ],
  },
  metals: {
    1: [
      week7Row("In this money story, a gold coin is…", ["a thing you can hold, whose price can still fall", "a guarantee of more coins", "a flag"], 0, "Metal is a thing. The price in pounds can fall. A parent holds any real coin.", 2),
      week7Row("Silver and gold, in the same month, can…", ["both fall", "only rise together, by a rule", "turn into interest"], 0, "They are both metals. They can fall in the same month. They do not have to.", 3),
    ],
    2: [
      week7Row("A heavy coin is not…", ["a promise that the price will rise", "a thing you can look at", "something to ask a parent about"], 0, "Heavy is the feel. The price is what someone will pay later.", 3),
    ],
    3: [
      week7Row("A story pot that is mostly a bag of shops, with a little metal, means…", ["a fall in the metal price hurts a small slice", "the metal cannot fall", "the shops turn into coins overnight"], 0, "The mix is the point. One price does not own the whole pot.", 4),
    ],
  },
  bitcoin: {
    1: [
      week7Row("A price that can double and then halve is…", ["a poor home for the shoes you need in May", "the same as coins in a jar", "interest"], 0, "The shoes have a date. A wild price does not care about the date.", 2),
      week7Row("This internet-money lesson does not ask a child to…", ["download an app", "learn that prices can crash", "tell a parent"], 0, "The idea is the lesson. An app is not a homework task.", 3),
    ],
    2: [
      week7Row("A story of someone who got rich is…", ["not a plan for your pocket money", "a rule for next year", "the 20% slice"], 0, "One story is not a forecast. It can be followed by a fall.", 3),
    ],
    3: [
      week7Row("A message that says a grown-up must pay a fee to unlock a prize is…", ["shown to a parent, and not paid", "paid quickly so the prize does not vanish", "interest arriving"], 0, "A prize that needs a fee is a common trick. Do not pay. Fetch a grown-up.", 4),
    ],
  },
  etf: {
    1: [
      week7Row("Ten shops in one bag means…", ["one quiet shop does not delete the other nine", "the whole bag is deleted", "the bag cannot fall"], 0, "The mix is the idea. One quiet shop is not the whole bag. The bag can still fall.", 2),
      week7Row("An advert that says a bag of shops 'always rises' is…", ["not a lesson you trust", "a rule of maths", "the same as reading the list"], 0, "No honest bag can promise it always rises.", 3),
    ],
    2: [
      week7Row("The list of what is inside the bag matters more than…", ["the picture on the advert", "a parent's question", "the fee"], 0, "The picture is not the contents. The list is. A parent still decides.", 3),
    ],
    3: [
      week7Row("The price of a wide bag can fall for a whole year even when…", ["you left it alone", "you did the habit", "you read the list"], 0, "A habit is not a shield. Markets wobble. The habit is still the lesson.", 4),
    ],
  },
  stocks: {
    1: [
      week7Row("A share, in this story, is…", ["a slice of one business, not the shop's till", "the shop's door key", "a gold coin"], 0, "A share is a slice of the business. It is not the money in the till."),
      week7Row("If that one shop has a bad year, in this story the slice can…", ["fall a lot", "only rise", "turn into a bag of many shops by itself"], 0, "One business is one story. A bad year can shrink the slice.", 3),
    ],
    2: [
      week7Row("One shop can close. A bag of many shops…", ["does not close for that same single reason", "must close too", "is a promise"], 0, "A wider story can fall too. It does not end because one shop does.", 3),
    ],
    3: [
      week7Row("A child does not buy a share because a friend said a shop was 'the one' …", ["a parent would have to decide, and a friend is not a plan", "the lesson says to", "friends are the same as a bank"], 0, "A friend's excitement is not an instruction.", 4),
    ],
  },
  risk: {
    1: [
      week7Row("Money for a school coat belongs in…", ["a calm place you can reach", "a pot that might fall by half", "a stranger's link"], 0, "A coat is a need with a date. The wobbly pot is a poor home for it.", 2),
      week7Row("In this money lesson, 'it might fall' means…", ["the number of pounds can be smaller later", "it falls every single day on a timetable", "the pot is illegal"], 0, "Might is a warning. The number is not fixed.", 3),
    ],
    2: [
      week7Row("A story that can double and can also halve is…", ["a wild one", "a calm cash pot", "a free gift"], 0, "The wild ones swing both ways. That is the trade.", 3),
    ],
    3: [
      week7Row("You do not put the money for a dentist visit in a wild pot because…", ["the visit has a date, and the pot might be smaller that day", "dentist visits are an investment", "a fall is illegal"], 0, "The visit is a need. Needs stay out of the wobbly pot.", 4),
    ],
  },
  mix: {
    1: [
      week7Row("A story pot split between cash and one shop means…", ["the cash is still there if the shop falls", "both parts are the same thing", "the cash becomes a share overnight"], 0, "The calm part does not vanish with the shop. That is why a mix is softer.", 2),
      week7Row("Putting every pound in the coin that rose last month means…", ["that coin decides the whole story", "you are safer", "the pot cannot fall"], 0, "One basket is one risk. Last month is not a promise.", 3),
    ],
    2: [
      week7Row("If the wobbly part falls by half and the cash does not, the whole pot…", ["falls by less than half", "must fall by half as well", "is deleted"], 0, "The cash is still there. That is why a mix is a softer landing.", 3),
    ],
    3: [
      week7Row("Rewriting the mix because of one exciting week is…", ["letting a noisy week write the plan", "the calm plan", "free"], 0, "The mix was chosen on a quiet day. One exciting week is not that day.", 4),
    ],
  },
  fees: {
    1: [
      week7Row("A charge taken every time you add money is…", ["a fee", "interest arriving", "a badge"], 0, "A fee leaves the pot. It is not growth.", 2),
      week7Row("In this story, a fee of £1 on a £10 pot is…", ["a tenth of that pot", "nothing", "interest of £1"], 0, "£1 is 10p in every pound of that pot. You can see it without a formula.", 3),
    ],
    2: [
      week7Row("Two bags that hold the same shops, where one charges more each year, are…", ["not the same deal", "identical", "a promise the dearer one grows faster"], 0, "The shops may match. The charge does not. The dearer bag keeps less.", 3),
    ],
    3: [
      week7Row("Asking 'what leaves the pot?' is…", ["a useful question for a parent", "rude", "the same as picking a winner"], 0, "The cost can be known. The future price cannot.", 4),
    ],
  },
  patience: {
    1: [
      week7Row("The plan you wrote before a wobble is for…", ["the wobble", "throwing away", "a stranger in a link"], 0, "You wrote it so a wobble would not write a new plan. Read it first.", 2),
      week7Row("These money lessons still do not…", ["name a shop you must buy", "explain that prices can fall", "mention fees"], 0, "Ideas only. A parent decides about real money.", 3),
    ],
    2: [
      week7Row("A good year followed by a bad year is…", ["two years, not a ruined plan", "proof the habit was wrong", "the same as spending the pot"], 0, "The plan expected a bad year. One bad year is not the whole story.", 3),
    ],
    3: [
      week7Row("Changing the long pot because a video was exciting…", ["lets the video write the plan", "is required by this lesson", "removes fees"], 0, "A video is allowed. It is not an instruction. A parent decides.", 4),
    ],
  },
  "i-need": {
    1: [
      week7Row("A winter coat that no longer fits, and a poster, are…", ["a need and a want", "both needs", "both savings"], 0, "A coat you can wear to school is a need. The poster can wait.", 2),
      week7Row("The money for a lesson that is already booked stays…", ["with that lesson", "in a story about coins", "in a link a stranger sent"], 0, "A booking has a date. It is not the long pot.", 2),
    ],
  },
  "i-wait": {
    1: [
      week7Row("Waiting until after tea before a want means…", ["you can see if you still want it", "the shop must reserve it", "you have broken a rule"], 0, "A few hours is a fair test. You can still say yes afterwards.", 2),
      week7Row("A sign that says 'only two left' is…", ["the shop hurrying you", "an order", "a bank"], 0, "Hurry is a selling trick. You can still ask and wait.", 2),
    ],
  },
  "i-ask": {
    1: [
      week7Row("A pop-up that says your parent has won a prize, and asks for a card number, is…", ["shown to a parent, and not filled in", "filled in, to be polite", "interest"], 0, "A prize that needs a card is a common trick. Do not type the number.", 2),
      week7Row("A password for a grown-up's bank is…", ["not yours to say out loud", "a handy thing to tell a friend", "the same as pocket money"], 0, "The password is not yours. You do not say it, and you do not type it.", 2),
    ],
  },
};

function installWeek7() {
  if (installWeek7.done) return;
  installWeek7.done = true;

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
    Object.keys(WEEK7_KART).forEach((skill) => {
      if (!GEORGE_KART_BANK[skill]) return;
      Object.keys(WEEK7_KART[skill]).forEach((stage) => {
        pushRows(GEORGE_KART_BANK, skill, Number(stage), WEEK7_KART[skill][stage]);
      });
    });
  }
  if (typeof GEORGE_INVEST_BANK !== "undefined") {
    Object.keys(WEEK7_INVEST).forEach((skill) => {
      if (!GEORGE_INVEST_BANK[skill]) return;
      Object.keys(WEEK7_INVEST[skill]).forEach((stage) => {
        pushRows(GEORGE_INVEST_BANK, skill, Number(stage), WEEK7_INVEST[skill][stage]);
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
      if (q && q.week === 7 && typeof q.ramp !== "number") q.ramp = ramp;
      mod.practice.push(q);
      have.add(key);
    });
  }

  Object.keys(WEEK7_CORE).forEach((subject) => {
    Object.keys(WEEK7_CORE[subject]).forEach((skill) => {
      Object.keys(WEEK7_CORE[subject][skill]).forEach((stage) => {
        pushModuleQuestions(subject, skill, stage, WEEK7_CORE[subject][skill][stage]);
      });
    });
  });

  ["k-brief", "k-rain", "k-cheer"].forEach((skill) => {
    const pack = WEEK7_KART[skill] && WEEK7_KART[skill][1];
    if (!pack) return;
    pushModuleQuestions(
      "karting",
      skill,
      1,
      pack.map((row) => week7Multi(row[0], row[1], row[2], row[3]))
    );
  });
  ["i-need", "i-wait", "i-ask"].forEach((skill) => {
    const pack = WEEK7_INVEST[skill] && WEEK7_INVEST[skill][1];
    if (!pack) return;
    pushModuleQuestions(
      "investing",
      skill,
      1,
      pack.map((row) => week7Multi(row[0], row[1], row[2], row[3]))
    );
  });
}

installWeek7();
