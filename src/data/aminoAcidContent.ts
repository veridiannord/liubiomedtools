import { AminoAcid } from '../types';

export interface AminoAcidContent {
  name: string;
  abbreviation: string;
  intro: string;
  foods: string[];
  message: string;
}

export const aminoAcidContentData: Record<string, AminoAcidContent> = {
  'Ala': {
    name: 'Alanine',
    abbreviation: 'Ala',
    intro: 'Alanine is a small, nonessential, nonpolar amino acid with a simple methyl side chain—compact, steady, and everywhere in muscle. It\'s central to the glucose–alanine cycle: muscles transaminate pyruvate to alanine, ship it to the liver, and the liver turns it back into glucose—an elegant energy shuttle when you\'re fasting or exercising. Alanine also buffers nitrogen by carrying amino groups safely to the liver for urea formation, helping keep metabolism tidy during long days and hard training.',
    foods: [
      'Chicken breast – Approximately 2.4 g alanine per 100 g of cooked chicken breast.',
      'Firm tofu – About 1.12 g alanine per 100 g of firm tofu.',
      'Eggs – Around 1.07 g alanine per 100 g of whole egg (roughly two large eggs).',
      'Quinoa – ~0.98 g alanine per 100 g of dry quinoa.',
      'Almonds – Approximately 0.86 g alanine per 100 g of almonds.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Arg': {
    name: 'Arginine',
    abbreviation: 'Arg',
    intro: 'Arginine is a basic, positively charged, conditionally essential amino acid—especially important during growth, wound healing, and stress. It\'s the gateway to nitric oxide (NO), a gas that dilates blood vessels and smooths circulation, and it\'s a key stop on the urea-cycle highway for clearing ammonia. Arginine also feeds creatine synthesis (energy for fast contractions) and supports immune signaling—an "open gate" molecule for flow and recovery.',
    foods: [
      'Pumpkin seeds – ~4.7 g arginine per 100 g of seeds.',
      'Soybeans (boiled) – ~4.6 g arginine per 100 g of mature boiled soybeans.',
      'Peanuts – ~3.1 g arginine per 100 g of dry-roasted peanuts.',
      'Turkey breast – ~2.0 g arginine per 100 g of roasted turkey.',
      'Salmon (Atlantic) – ~1.7 g arginine per 100 g of salmon fillet.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Asn': {
    name: 'Asparagine',
    abbreviation: 'Asn',
    intro: 'Asparagine—polar and uncharged—is the amide twin of aspartate and was first isolated from asparagus (its namesake). It\'s a quiet specialist in protein quality control: many secreted and membrane proteins carry N-linked glycans attached at asparagine, which helps them fold, travel, and be recognized by cells. Asparagine also supports nervous-system function and acts as a nitrogen "buffer," helping balance amino-group traffic during protein turnover.',
    foods: [
      'Asparagus – About 616 mg of asparagine per cup of cooked asparagus.',
      'Russet potato – Roughly 94 mg of free asparagine per 100 g raw potato.',
      'Dairy milk – Present in milk and dairy (~≈ 240 mg per cup, estimated).',
      'Chicken – High-protein meats like chicken provide asparagine (≈ 200–300 mg/100 g in protein-bound form).',
      'Legumes (lentils) – Legumes such as lentils/beans/soy provide a few hundred mg per cooked cup (varies).'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Asp': {
    name: 'Aspartic Acid',
    abbreviation: 'Asp',
    intro: 'Aspartate is an acidic amino acid (negatively charged at physiological pH) and a high-throughput player in energy metabolism. It\'s vital in the malate–aspartate shuttle (moving reducing equivalents into mitochondria), contributes nitrogen to nucleotide (DNA/RNA) synthesis, and supplies a rung in the urea-cycle ladder. Aspartate also acts as an excitatory neurotransmitter and supports gluconeogenesis during prolonged effort.',
    foods: [
      'Soybeans (raw) – Approximately 9.51 g aspartic acid per 100 g raw soybeans.',
      'Lean beef – ~2.18 g aspartic acid per 100 g lean ground beef (95% lean).',
      'Chicken breast – ~2.12 g aspartic acid per 100 g raw chicken breast.',
      'Eggs – ~1.30 g aspartic acid per 100 g of whole eggs.',
      'Pinto beans – ~2.0 g aspartic acid per cup cooked (~1.0 g/100 g).'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Cys': {
    name: 'Cysteine',
    abbreviation: 'Cys',
    intro: 'Cysteine bears a reactive sulfur (thiol) that forges disulfide bridges—molecular "handshakes" that lock proteins into working shapes. Two cysteines join as cystine; both feed glutathione, a master antioxidant for redox balance and detox. Cysteine strengthens keratin in hair/skin/nails, supports immune cells, and underpins clinical tools like N-acetylcysteine (NAC) for mucous thinning and antioxidant support.',
    foods: [
      'Lean pork chops – ~0.35 g cystine per 100 g cooked lean pork.',
      'Beef (skirt steak) – ~0.345 g cystine per 100 g grilled steak.',
      'Chicken breast – ~0.336 g cystine per 100 g roasted chicken.',
      'Tuna (bluefin) – ~0.321 g cystine per 100 g tuna fillet.',
      'Lentils (cooked) – ~0.12 g cystine per 100 g boiled lentils (~0.234 g per cup).'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Glu': {
    name: 'Glutamic Acid',
    abbreviation: 'Glu',
    intro: 'Glutamate is the most abundant dietary amino acid and the brain\'s major excitatory neurotransmitter—central to learning and memory. It provides the savory "umami" taste in aged cheeses, soy sauce, and mushrooms, and it\'s a metabolic hub that can be transaminated to many other amino acids. Glutamate is also the precursor to GABA, the brain\'s principal calming neurotransmitter, keeping excitation and inhibition in delicate balance.',
    foods: [
      'Parmesan cheese – ~1.68 g free glutamate per 100 g aged Parmesan.',
      'Soy sauce – Up to ~1.8 g free glutamate per 100 g.',
      'Chicken (cooked) – ~3.3 g total glutamic acid per 100 g chicken (protein-bound).',
      'Lean beef – ~3.6 g total glutamic acid per 100 g lean beef.',
      'Mushrooms (shiitake) – Naturally high in free glutamate (~0.1–0.2 g/100 g dried).'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Gln': {
    name: 'Glutamine',
    abbreviation: 'Gln',
    intro: 'Glutamine is the most abundant amino acid in blood and becomes "conditionally essential" during illness, injury, or heavy training. It\'s a premier nitrogen courier and a preferred fuel for rapidly dividing cells—intestinal lining, immune cells, and kidney cells—supporting gut integrity, immunity, and acid–base balance. In metabolism, glutamine shuttles carbon into the TCA cycle (anaplerosis) and helps detoxify ammonia by ferrying it as glutamine between tissues.',
    foods: [
      'Lean beef – ~1.2 g glutamine per 100 g beef.',
      'Skim milk – ~0.3 g glutamine per 100 g milk.',
      'Firm tofu – ~0.6 g glutamine per 100 g tofu.',
      'Eggs – ~0.6 g glutamine per 100 g eggs.',
      'White rice – ~0.3 g glutamine per 100 g cooked rice.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Gly': {
    name: 'Glycine',
    abbreviation: 'Gly',
    intro: 'Glycine is the tiniest amino acid—flexible, soothing, and packed into collagen\'s triple helix (about a third of collagen is glycine). In the nervous system it\'s an inhibitory neurotransmitter; in the liver it helps conjugate bile acids; and in bone marrow it supports heme (porphyrin) synthesis. Glycine\'s calm shows up in sleep quality and connective-tissue support, making it a gentle ally for joints, skin, and steady nights.',
    foods: [
      'Gelatin (dry powder) – ≈ 12.3 g glycine per 100 g.',
      'Pork rinds (fried pork skin) – ~7.26 g glycine per 100 g.',
      'Parmesan cheese – ~4.86 g glycine per 100 g shredded Parmesan.',
      'Chicken breast – ~0.996 g glycine per 100 g raw chicken.',
      'Firm tofu – ~1.85 g glycine per cup (~0.93 g/100 g).'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'His': {
    name: 'Histidine',
    abbreviation: 'His',
    intro: 'Histidine is essential and carries an imidazole ring that can grab or release protons—nature\'s built-in pH fine-tuner. It\'s the direct precursor to histamine (immune, gastric acid, and wakefulness signaling) and helps hemoglobin coordinate iron and carry oxygen. Histidine supports myelin maintenance and tissue repair, making it critical in growth and recovery.',
    foods: [
      'Lean beef – ~0.95 g histidine per 100 g lean beef (approx.).',
      'Chicken breast – ~0.84 g histidine per 100 g raw chicken.',
      'Parmesan cheese – ~0.80 g histidine per 100 g hard Parmesan.',
      'Soybeans (mature) – ~0.55 g histidine per 100 g raw soybeans (est.).',
      'Eggs – ~0.64 g histidine per 100 g eggs.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Ile': {
    name: 'Isoleucine',
    abbreviation: 'Ile',
    intro: 'Isoleucine is an essential branched-chain amino acid (BCAA) metabolized largely in muscle rather than liver. It\'s both ketogenic and glucogenic, helping with glucose uptake, endurance, and immune support during long efforts. Alongside leucine and valine, it cushions fatigue and supports repair, especially around training windows.',
    foods: [
      'Chicken (meat) – ~1.5 g isoleucine per 100 g chicken meat.',
      'Firm tofu – ~0.53 g isoleucine per 100 g tofu.',
      'Parmesan cheese – ~1.2 g isoleucine per 100 g Parmesan.',
      'Edamame (boiled soybeans) – ~1.3–1.4 g isoleucine per 100 g boiled edamame.',
      'Sesame seeds – ~0.8–0.9 g isoleucine per 100 g sesame seeds.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Leu': {
    name: 'Leucine',
    abbreviation: 'Leu',
    intro: 'Leucine is the BCAA signal flare for muscle building—hitting the "leucine threshold" activates mTOR and flips on protein synthesis. It\'s purely ketogenic and heavily used by muscle, helping preserve lean mass during caloric deficits and accelerating recovery post-training. Leucine also cross-talks with blood-sugar control and wound healing, making it a cornerstone of athletic nutrition.',
    foods: [
      'Swiss cheese – ~3.906 g leucine per 1 cup (~132 g) of Swiss (~2.96 g/100 g).',
      'Yellowtail fish – ~3.520 g leucine per ½ fillet (~170 g) (~2.07 g/100 g).',
      'Black beans – ~3.347 g leucine per cup (~172 g) cooked (~1.94 g/100 g).',
      'Lean ham – ~3.186 g leucine per cup (~140 g) diced (~2.28 g/100 g).',
      'Dark-meat chicken – ~3.046 g leucine per cup (~140 g) cooked (~2.18 g/100 g).'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Lys': {
    name: 'Lysine',
    abbreviation: 'Lys',
    intro: 'Lysine is essential and often limiting in cereal-heavy diets, which is why legumes pair so well with grains. It\'s crucial for collagen cross-linking, carnitine synthesis (fat transport into mitochondria), and calcium absorption, and it supports immune antibodies. Lysine has a long folklore in cold-sore care and remains a backbone for tissue repair and growth.',
    foods: [
      'Lean beef (steak) – ~3.3 g lysine per 100 g grilled steak.',
      'Chicken breast – ~3.08 g lysine per 100 g cooked chicken.',
      'Lean pork – ~2.76 g lysine per 100 g braised pork chop.',
      'Tuna (bluefin) – ~2.75 g lysine per 100 g tuna fillet.',
      'Lentils (cooked) – ~0.7 g lysine per 100 g (~2 g per cup).'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Met': {
    name: 'Methionine',
    abbreviation: 'Met',
    intro: 'Methionine is an essential sulfur amino acid and the classic "start" signal in protein synthesis (AUG). Through S-adenosylmethionine (SAM), it donates methyl groups for epigenetic marking, neurotransmitter synthesis, and phospholipid metabolism. Methionine also feeds the transsulfuration pathway to make cysteine and glutathione, and it assists the liver in handling fats.',
    foods: [
      'Tuna (cooked) – ~1.22 g methionine per 100 g tuna steak.',
      'Brazil nuts – ~1.54 g methionine per 100 g Brazil nuts.',
      'Lean beef – ~1.0 g methionine per 100 g lean beef (est.).',
      'Egg whites – ~0.39 g methionine per 100 g egg white.',
      'Lentils – ~0.2 g methionine per 100 g cooked lentils.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Phe': {
    name: 'Phenylalanine',
    abbreviation: 'Phe',
    intro: 'Phenylalanine is an essential aromatic amino acid and a doorway to tyrosine, which then becomes dopamine, norepinephrine, and epinephrine—keys for focus, drive, and mood. It also weaves into thyroid hormone pathways via tyrosine. Note: in phenylketonuria (PKU), phenylalanine must be restricted because the enzyme that converts it to tyrosine is deficient.',
    foods: [
      'Lean beef – ~1.54 g phenylalanine per 100 g beef.',
      'Firm tofu – ~0.95 g phenylalanine per 100 g tofu.',
      'Pumpkin seeds – High in phenylalanine (100 g contributes a large portion of daily needs).',
      'Milk & yogurt – Dairy is rich in phenylalanine (~0.5 g per cup of milk).',
      'Peanuts – ~1.3 g phenylalanine per 100 g peanuts.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Pro': {
    name: 'Proline',
    abbreviation: 'Pro',
    intro: 'Proline is a cyclic "imino" acid that stiffens peptide backbones and is fundamental to collagen\'s triple helix. Hydroxylation of proline (vitamin C–dependent) stabilizes collagen—hence scurvy when vitamin C is lacking. Proline supports wound repair, vessel integrity, and connective-tissue resilience from skin to tendons.',
    foods: [
      'Gelatin (dry powder) – ~12.3 g proline per 100 g.',
      'Fried pork skins (chicharrón) – ~7.262 g proline per 100 g.',
      'Parmesan cheese – ~4.86 g proline per 100 g shredded Parmesan.',
      'Egg white powder – ~3.15 g proline per 100 g dried egg white.',
      'Soy protein isolate – ~4.96 g proline per 100 g isolate powder.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Ser': {
    name: 'Serine',
    abbreviation: 'Ser',
    intro: 'Serine is polar and versatile—born from 3-phosphoglycerate—and feeds one-carbon metabolism via serine→glycine transfer (SHMT). It\'s a major phosphorylation site in proteins (Ser/Thr kinases), shapes membranes through phosphatidylserine, and supports sphingolipid synthesis for neural insulation. Adequate B-vitamins keep serine metabolism humming.',
    foods: [
      'Chicken breast – ~0.858 g serine per 100 g raw chicken.',
      'Firm tofu – ~0.669 g serine per 100 g firm tofu.',
      'Yogurt (plain) – ~0.3 g per cup (varies with protein content).',
      'Wheat gluten (seitan) – ~2.7 g serine per 100 g (estimated).',
      'Pinto beans – ~0.57 g serine per 100 g cooked.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Thr': {
    name: 'Threonine',
    abbreviation: 'Thr',
    intro: 'Threonine is essential, polar, and often phosphorylated like serine—another control knob in enzymes and signaling proteins. It\'s crucial for mucin production (gut and airway protective coats), collagen/elastin maintenance, and balanced fat metabolism in the liver. Adequate threonine supports immune proteins and smooth connective-tissue repair.',
    foods: [
      'Lean beef or lamb – ~1.3 g threonine per 100 g.',
      'Roasted soybeans – ~1.3 g threonine per 100 g.',
      'Almonds – ~0.85 g threonine per 100 g.',
      'Parmesan cheese – ~0.80 g threonine per 100 g.',
      'Cashews – ~0.70 g threonine per 100 g.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Trp': {
    name: 'Tryptophan',
    abbreviation: 'Trp',
    intro: 'Tryptophan is an essential aromatic amino acid that threads into serotonin (mood), melatonin (sleep), and—through the kynurenine pathway—vitamin B3 (niacin) when B6 is adequate (≈ 60 mg Trp → 1 mg niacin). Its fate is sensitive to overall protein/carbohydrate balance and micronutrients, which influence whether it leans toward serotonin or kynurenine. Think rhythm, rest, and bright mornings after good nights.',
    foods: [
      'Pumpkin seeds – ~0.57 g tryptophan per 100 g.',
      'Mozzarella cheese (low-fat) – ~0.55 g tryptophan per 100 g.',
      'Turkey (roasted) – ~0.30 g tryptophan per 100 g.',
      'Black walnuts – ~0.32 g tryptophan per 100 g.',
      'Peanuts – ~0.23 g tryptophan per 100 g roasted peanuts.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Tyr': {
    name: 'Tyrosine',
    abbreviation: 'Tyr',
    intro: 'Tyrosine is "conditionally essential" (you make it from phenylalanine) and fuels catecholamine neurotransmitters—dopamine, norepinephrine, epinephrine—so it often shows up in focus and stress-resilience research. It also forms thyroid hormones (T3/T4) and melanin pigments. In PKU, tyrosine becomes essential because phenylalanine can\'t be converted—one amino acid\'s doorway is another\'s lifeline.',
    foods: [
      'Dried spirulina – ~2.584 g tyrosine per 100 g.',
      'Parmesan cheese – ~2.32 g tyrosine per 100 g.',
      'Soybeans (raw) – ~1.54 g tyrosine per 100 g.',
      'Almonds – ~1.4 g tyrosine per 100 g.',
      'Chicken breast – ~1.3 g tyrosine per 100 g.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  },
  'Val': {
    name: 'Valine',
    abbreviation: 'Val',
    intro: 'Valine is an essential BCAA, glucogenic (feeds glucose production), and metabolized primarily in muscle. With leucine and isoleucine, it provides a portable energy pool during effort, blunts central fatigue, and supports repair. Inborn errors of BCAA metabolism (like MSUD) highlight how central these three are to healthy energy handling.',
    foods: [
      'Red meat (beef) – ~1.6 g valine per 100 g lean beef.',
      'Nonfat yogurt – ~0.26 g valine per 100 g (≈ 1.5 g per 6 oz cup).',
      'Soy protein isolate – ~2.75 g valine per 100 g.',
      'Peanuts – ~1.2 g valine per 100 g.',
      'Chicken breast – ~1.62 g valine per 100 g cooked chicken breast.'
    ],
    message: 'Savor a little more of a food rich in this amino acid; invite the lucky molecule in, and let fortune lean your way today.'
  }
};