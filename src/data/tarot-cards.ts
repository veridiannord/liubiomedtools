export interface TarotCard {
  id: string;
  name: string;
  suit: 'major' | 'cups' | 'wands' | 'swords' | 'pentacles';
  rank?: string;
  keywords: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  imageUrl: string;
  element?: string;
  numerology?: number;
  astrology?: string;
}

export const majorArcana: TarotCard[] = [
  {
    id: '0-fool',
    name: 'The Fool',
    suit: 'major',
    rank: '0',
    keywords: ['New beginnings', 'Innocence', 'Spontaneity', 'Free spirit'],
    uprightMeaning: 'The Fool represents new beginnings, having faith in the future, being inexperienced, not knowing what to expect, having beginner\'s luck, improvisation and believing in the universe.',
    reversedMeaning: 'When reversed, The Fool indicates recklessness, taking foolish risks, behaving in a foolish manner, indecision and lack of direction.',
    imageUrl: '/tarot/fool.jpg',
    element: 'Air',
    numerology: 0,
    astrology: 'Uranus'
  },
  {
    id: '1-magician',
    name: 'The Magician',
    suit: 'major',
    rank: 'I',
    keywords: ['Manifestation', 'Resourcefulness', 'Power', 'Inspired action'],
    uprightMeaning: 'The Magician represents manifestation, resourcefulness, power and inspired action. You have the tools and abilities to make your dreams reality.',
    reversedMeaning: 'When reversed, The Magician warns of manipulation, poor planning, untapped talents and illusion.',
    imageUrl: '/tarot/magician.jpg',
    element: 'Air',
    numerology: 1,
    astrology: 'Mercury'
  },
  {
    id: '2-high-priestess',
    name: 'The High Priestess',
    suit: 'major',
    rank: 'II',
    keywords: ['Intuitive', 'Unconscious', 'Inner voice', 'Mystical'],
    uprightMeaning: 'The High Priestess represents intuition, sacred knowledge, divine feminine, and the subconscious mind. Trust your inner voice.',
    reversedMeaning: 'When reversed, The High Priestess suggests secrets, withdrawal, silence and lack of personal harmony.',
    imageUrl: '/tarot/high-priestess.jpg',
    element: 'Water',
    numerology: 2,
    astrology: 'Moon'
  },
  {
    id: '3-empress',
    name: 'The Empress',
    suit: 'major',
    rank: 'III',
    keywords: ['Femininity', 'Beauty', 'Nature', 'Nurturing'],
    uprightMeaning: 'The Empress represents femininity, beauty, nature, nurturing, and abundance. A time of growth and creativity.',
    reversedMeaning: 'When reversed, The Empress indicates creative block, dependence on others, and emptiness.',
    imageUrl: '/tarot/empress.jpg',
    element: 'Earth',
    numerology: 3,
    astrology: 'Venus'
  },
  {
    id: '4-emperor',
    name: 'The Emperor',
    suit: 'major',
    rank: 'IV',
    keywords: ['Authority', 'Structure', 'Control', 'Father-figure'],
    uprightMeaning: 'The Emperor represents authority, structure, control, and fatherhood. A time for taking charge and establishing order.',
    reversedMeaning: 'When reversed, The Emperor suggests tyranny, rigidity, coldness and lack of discipline.',
    imageUrl: '/tarot/emperor.jpg',
    element: 'Fire',
    numerology: 4,
    astrology: 'Aries'
  },
  {
    id: '5-hierophant',
    name: 'The Hierophant',
    suit: 'major',
    rank: 'V',
    keywords: ['Spiritual wisdom', 'Religious beliefs', 'Conformity', 'Tradition'],
    uprightMeaning: 'The Hierophant represents spiritual wisdom, religious beliefs, conformity, tradition, and institutions.',
    reversedMeaning: 'When reversed, The Hierophant indicates personal beliefs, freedom, challenging the status quo.',
    imageUrl: '/tarot/hierophant.jpg',
    element: 'Earth',
    numerology: 5,
    astrology: 'Taurus'
  },
  {
    id: '6-lovers',
    name: 'The Lovers',
    suit: 'major',
    rank: 'VI',
    keywords: ['Love', 'Harmony', 'Relationships', 'Values alignment'],
    uprightMeaning: 'The Lovers represents love, harmony, relationships, and values alignment. Making important choices about relationships.',
    reversedMeaning: 'When reversed, The Lovers suggests disharmony, imbalance, misalignment of values.',
    imageUrl: '/tarot/lovers.jpg',
    element: 'Air',
    numerology: 6,
    astrology: 'Gemini'
  },
  {
    id: '7-chariot',
    name: 'The Chariot',
    suit: 'major',
    rank: 'VII',
    keywords: ['Control', 'Willpower', 'Success', 'Determination'],
    uprightMeaning: 'The Chariot represents control, willpower, success, and determination. Victory through maintaining focus and direction.',
    reversedMeaning: 'When reversed, The Chariot indicates lack of control, lack of direction, and aggression.',
    imageUrl: '/tarot/chariot.jpg',
    element: 'Water',
    numerology: 7,
    astrology: 'Cancer'
  },
  {
    id: '8-strength',
    name: 'Strength',
    suit: 'major',
    rank: 'VIII',
    keywords: ['Courage', 'Bravery', 'Confidence', 'Compassion'],
    uprightMeaning: 'Strength represents inner strength, bravery, compassion, and focus. Gentle control and overcoming challenges.',
    reversedMeaning: 'When reversed, Strength indicates self-doubt, lack of confidence, and lack of self-discipline.',
    imageUrl: '/tarot/strength.jpg',
    element: 'Fire',
    numerology: 8,
    astrology: 'Leo'
  },
  {
    id: '9-hermit',
    name: 'The Hermit',
    suit: 'major',
    rank: 'IX',
    keywords: ['Introspection', 'Searching', 'Guidance', 'Solitude'],
    uprightMeaning: 'The Hermit represents introspection, searching for truth, inner guidance, and contemplation.',
    reversedMeaning: 'When reversed, The Hermit suggests isolation, loneliness, and withdrawal from others.',
    imageUrl: '/tarot/hermit.jpg',
    element: 'Earth',
    numerology: 9,
    astrology: 'Virgo'
  },
  {
    id: '10-wheel-of-fortune',
    name: 'Wheel of Fortune',
    suit: 'major',
    rank: 'X',
    keywords: ['Change', 'Cycles', 'Destiny', 'Turning point'],
    uprightMeaning: 'Wheel of Fortune represents good luck, karma, life cycles, and turning points.',
    reversedMeaning: 'When reversed, Wheel of Fortune indicates bad luck, lack of control, and clinging to control.',
    imageUrl: '/tarot/wheel-of-fortune.jpg',
    element: 'Fire',
    numerology: 10,
    astrology: 'Jupiter'
  },
  {
    id: '11-justice',
    name: 'Justice',
    suit: 'major',
    rank: 'XI',
    keywords: ['Fairness', 'Truth', 'Cause and effect', 'Law'],
    uprightMeaning: 'Justice represents fairness, truth, cause and effect, and law. Seeking the truth and fair outcomes.',
    reversedMeaning: 'When reversed, Justice indicates unfairness, lack of accountability, and dishonesty.',
    imageUrl: '/tarot/justice.jpg',
    element: 'Air',
    numerology: 11,
    astrology: 'Libra'
  },
  {
    id: '12-hanged-man',
    name: 'The Hanged Man',
    suit: 'major',
    rank: 'XII',
    keywords: ['Suspension', 'Restriction', 'Letting go', 'Sacrifice'],
    uprightMeaning: 'The Hanged Man represents suspension, restriction, letting go, and sacrifice. A period of waiting and surrender.',
    reversedMeaning: 'When reversed, The Hanged Man indicates delays, resistance, stalling, and indecision.',
    imageUrl: '/tarot/hanged-man.jpg',
    element: 'Water',
    numerology: 12,
    astrology: 'Neptune'
  },
  {
    id: '13-death',
    name: 'Death',
    suit: 'major',
    rank: 'XIII',
    keywords: ['Endings', 'Beginnings', 'Change', 'Transformation'],
    uprightMeaning: 'Death represents endings, beginnings, change, and transformation. The end of one phase and beginning of another.',
    reversedMeaning: 'When reversed, Death indicates resistance to change, personal transformation, and inner purging.',
    imageUrl: '/tarot/death.jpg',
    element: 'Water',
    numerology: 13,
    astrology: 'Scorpio'
  },
  {
    id: '14-temperance',
    name: 'Temperance',
    suit: 'major',
    rank: 'XIV',
    keywords: ['Balance', 'Moderation', 'Patience', 'Purpose'],
    uprightMeaning: 'Temperance represents balance, moderation, patience, and purpose. Finding the right balance in life.',
    reversedMeaning: 'When reversed, Temperance indicates imbalance, excess, self-healing, and re-alignment.',
    imageUrl: '/tarot/temperance.jpg',
    element: 'Fire',
    numerology: 14,
    astrology: 'Sagittarius'
  },
  {
    id: '15-devil',
    name: 'The Devil',
    suit: 'major',
    rank: 'XV',
    keywords: ['Bondage', 'Addiction', 'Sexuality', 'Materialism'],
    uprightMeaning: 'The Devil represents bondage, addiction, sexuality, and materialism. Being trapped by material desires.',
    reversedMeaning: 'When reversed, The Devil indicates releasing limiting beliefs, exploring dark thoughts, and detachment.',
    imageUrl: '/tarot/devil.jpg',
    element: 'Earth',
    numerology: 15,
    astrology: 'Capricorn'
  },
  {
    id: '16-tower',
    name: 'The Tower',
    suit: 'major',
    rank: 'XVI',
    keywords: ['Sudden change', 'Upheaval', 'Chaos', 'Revelation'],
    uprightMeaning: 'The Tower represents sudden change, upheaval, chaos, and revelation. Sudden changes that shake foundations.',
    reversedMeaning: 'When reversed, The Tower indicates personal transformation, fear of change, and averting disaster.',
    imageUrl: '/tarot/tower.jpg',
    element: 'Fire',
    numerology: 16,
    astrology: 'Mars'
  },
  {
    id: '17-star',
    name: 'The Star',
    suit: 'major',
    rank: 'XVII',
    keywords: ['Hope', 'Faith', 'Purpose', 'Renewal'],
    uprightMeaning: 'The Star represents hope, faith, purpose, and renewal. A time of healing and positive energy.',
    reversedMeaning: 'When reversed, The Star indicates lack of faith, despair, self-trust, and disconnection.',
    imageUrl: '/tarot/star.jpg',
    element: 'Air',
    numerology: 17,
    astrology: 'Aquarius'
  },
  {
    id: '18-moon',
    name: 'The Moon',
    suit: 'major',
    rank: 'XVIII',
    keywords: ['Illusion', 'Fear', 'Anxiety', 'Subconscious'],
    uprightMeaning: 'The Moon represents illusion, fear, anxiety, and subconscious. Things are not as they seem.',
    reversedMeaning: 'When reversed, The Moon indicates releasing fear, repressed memory, inner confusion, and self-deception.',
    imageUrl: '/tarot/moon.jpg',
    element: 'Water',
    numerology: 18,
    astrology: 'Pisces'
  },
  {
    id: '19-sun',
    name: 'The Sun',
    suit: 'major',
    rank: 'XIX',
    keywords: ['Happiness', 'Joy', 'Success', 'Celebration'],
    uprightMeaning: 'The Sun represents happiness, joy, success, and celebration. A time of optimism and abundance.',
    reversedMeaning: 'When reversed, The Sun indicates inner child, feeling down, and overly optimistic.',
    imageUrl: '/tarot/sun.jpg',
    element: 'Fire',
    numerology: 19,
    astrology: 'Sun'
  },
  {
    id: '20-judgement',
    name: 'Judgement',
    suit: 'major',
    rank: 'XX',
    keywords: ['Judgement', 'Rebirth', 'Inner calling', 'Absolution'],
    uprightMeaning: 'Judgement represents judgement, rebirth, inner calling, and absolution. A time of spiritual awakening.',
    reversedMeaning: 'When reversed, Judgement indicates self-doubt, inner critic, lacking self-awareness, and harsh judgement.',
    imageUrl: '/tarot/judgement.jpg',
    element: 'Fire',
    numerology: 20,
    astrology: 'Pluto'
  },
  {
    id: '21-world',
    name: 'The World',
    suit: 'major',
    rank: 'XXI',
    keywords: ['Completion', 'Integration', 'Accomplishment', 'Travel'],
    uprightMeaning: 'The World represents completion, integration, accomplishment, and travel. The end of a cycle and cosmic consciousness.',
    reversedMeaning: 'When reversed, The World indicates seeking personal closure, stagnation, and lack of progress.',
    imageUrl: '/tarot/world.jpg',
    element: 'Earth',
    numerology: 21,
    astrology: 'Saturn'
  }
];

// Minor Arcana - Cups
export const cupsCards: TarotCard[] = [
  {
    id: 'ace-cups',
    name: 'Ace of Cups',
    suit: 'cups',
    rank: 'Ace',
    keywords: ['Love', 'New relationships', 'Compassion', 'Creativity'],
    uprightMeaning: 'New love, emotional awakening, creativity, and spiritual experience.',
    reversedMeaning: 'Blocked creativity, emptiness, emotional loss, and repressed emotions.',
    imageUrl: '/tarot/ace-cups.jpg',
    element: 'Water',
    numerology: 1
  },
  {
    id: 'two-cups',
    name: 'Two of Cups',
    suit: 'cups',
    rank: 'Two',
    keywords: ['Partnership', 'Unity', 'Mutual attraction', 'Connection'],
    uprightMeaning: 'Unified love, partnership, mutual attraction, and relationships.',
    reversedMeaning: 'Self-love, break-ups, disharmony, and distrust.',
    imageUrl: '/tarot/two-cups.jpg',
    element: 'Water',
    numerology: 2
  },
  {
    id: 'three-cups',
    name: 'Three of Cups',
    suit: 'cups',
    rank: 'Three',
    keywords: ['Celebration', 'Friendship', 'Creativity', 'Community'],
    uprightMeaning: 'Celebration, friendship, creativity, and community support.',
    reversedMeaning: 'Independence, alone time, hardcore partying, and three\'s a crowd.',
    imageUrl: '/tarot/three-cups.jpg',
    element: 'Water',
    numerology: 3
  },
  {
    id: 'four-cups',
    name: 'Four of Cups',
    suit: 'cups',
    rank: 'Four',
    keywords: ['Meditation', 'Contemplation', 'Apathy', 'Reevaluation'],
    uprightMeaning: 'Meditation, contemplation, apathy, and reevaluation.',
    reversedMeaning: 'Retreat, withdrawal, and checking in with yourself.',
    imageUrl: '/tarot/four-cups.jpg',
    element: 'Water',
    numerology: 4
  },
  {
    id: 'five-cups',
    name: 'Five of Cups',
    suit: 'cups',
    rank: 'Five',
    keywords: ['Regret', 'Failure', 'Disappointment', 'Pessimism'],
    uprightMeaning: 'Regret, failure, disappointment, and pessimism.',
    reversedMeaning: 'Personal setbacks, self-forgiveness, and moving on.',
    imageUrl: '/tarot/five-cups.jpg',
    element: 'Water',
    numerology: 5
  },
  {
    id: 'six-cups',
    name: 'Six of Cups',
    suit: 'cups',
    rank: 'Six',
    keywords: ['Revisiting the past', 'Childhood memories', 'Innocence', 'Joy'],
    uprightMeaning: 'Revisiting the past, childhood memories, innocence, and joy.',
    reversedMeaning: 'Living in the past, forgiveness, and lacking playfulness.',
    imageUrl: '/tarot/six-cups.jpg',
    element: 'Water',
    numerology: 6
  },
  {
    id: 'seven-cups',
    name: 'Seven of Cups',
    suit: 'cups',
    rank: 'Seven',
    keywords: ['Opportunities', 'Choices', 'Wishful thinking', 'Illusion'],
    uprightMeaning: 'Opportunities, choices, wishful thinking, and illusion.',
    reversedMeaning: 'Alignment, personal values, overwhelmed by choices.',
    imageUrl: '/tarot/seven-cups.jpg',
    element: 'Water',
    numerology: 7
  },
  {
    id: 'eight-cups',
    name: 'Eight of Cups',
    suit: 'cups',
    rank: 'Eight',
    keywords: ['Disappointment', 'Abandonment', 'Withdrawal', 'Escapism'],
    uprightMeaning: 'Disappointment, abandonment, withdrawal, and escapism.',
    reversedMeaning: 'Trying one more time, indecision, and aimless drifting.',
    imageUrl: '/tarot/eight-cups.jpg',
    element: 'Water',
    numerology: 8
  },
  {
    id: 'nine-cups',
    name: 'Nine of Cups',
    suit: 'cups',
    rank: 'Nine',
    keywords: ['Satisfaction', 'Contentment', 'Gratitude', 'Wish come true'],
    uprightMeaning: 'Satisfaction, contentment, gratitude, and wish come true.',
    reversedMeaning: 'Inner happiness, materialism, and dissatisfaction.',
    imageUrl: '/tarot/nine-cups.jpg',
    element: 'Water',
    numerology: 9
  },
  {
    id: 'ten-cups',
    name: 'Ten of Cups',
    suit: 'cups',
    rank: 'Ten',
    keywords: ['Divine love', 'Blissful relationships', 'Harmony', 'Alignment'],
    uprightMeaning: 'Divine love, blissful relationships, harmony, and alignment.',
    reversedMeaning: 'Disconnection, misaligned values, and struggling relationships.',
    imageUrl: '/tarot/ten-cups.jpg',
    element: 'Water',
    numerology: 10
  },
  {
    id: 'page-cups',
    name: 'Page of Cups',
    suit: 'cups',
    rank: 'Page',
    keywords: ['Creative opportunities', 'Intuitive messages', 'Curiosity', 'Possibility'],
    uprightMeaning: 'Creative opportunities, intuitive messages, curiosity, and possibility.',
    reversedMeaning: 'New ideas, doubting intuition, and creative blocks.',
    imageUrl: '/tarot/page-cups.jpg',
    element: 'Water'
  },
  {
    id: 'knight-cups',
    name: 'Knight of Cups',
    suit: 'cups',
    rank: 'Knight',
    keywords: ['Creativity', 'Romance', 'Charm', 'Imagination'],
    uprightMeaning: 'Creativity, romance, charm, and imagination.',
    reversedMeaning: 'Overactive imagination, unrealistic, and jealousy.',
    imageUrl: '/tarot/knight-cups.jpg',
    element: 'Water'
  },
  {
    id: 'queen-cups',
    name: 'Queen of Cups',
    suit: 'cups',
    rank: 'Queen',
    keywords: ['Compassionate', 'Caring', 'Emotionally stable', 'Intuitive'],
    uprightMeaning: 'Compassionate, caring, emotionally stable, and intuitive.',
    reversedMeaning: 'Inner feelings, self-care, and emotional immaturity.',
    imageUrl: '/tarot/queen-cups.jpg',
    element: 'Water'
  },
  {
    id: 'king-cups',
    name: 'King of Cups',
    suit: 'cups',
    rank: 'King',
    keywords: ['Emotional balance', 'Compassion', 'Diplomacy', 'Calmness'],
    uprightMeaning: 'Emotional balance, compassion, diplomacy, and calmness.',
    reversedMeaning: 'Self-compassion, inner feelings, and moodiness.',
    imageUrl: '/tarot/king-cups.jpg',
    element: 'Water'
  }
];

// Minor Arcana - Wands
export const wandsCards: TarotCard[] = [
  {
    id: 'ace-wands',
    name: 'Ace of Wands',
    suit: 'wands',
    rank: 'Ace',
    keywords: ['Inspiration', 'New opportunities', 'Growth', 'Potential'],
    uprightMeaning: 'Inspiration, new opportunities, growth, and potential.',
    reversedMeaning: 'An emerging idea, lack of direction, and distractions.',
    imageUrl: '/tarot/ace-wands.jpg',
    element: 'Fire',
    numerology: 1
  },
  {
    id: 'two-wands',
    name: 'Two of Wands',
    suit: 'wands',
    rank: 'Two',
    keywords: ['Future planning', 'Making decisions', 'Leaving comfort zone', 'Personal power'],
    uprightMeaning: 'Future planning, making decisions, leaving comfort zone, and personal power.',
    reversedMeaning: 'Personal goals, inner alignment, and fear of unknown.',
    imageUrl: '/tarot/two-wands.jpg',
    element: 'Fire',
    numerology: 2
  },
  {
    id: 'three-wands',
    name: 'Three of Wands',
    suit: 'wands',
    rank: 'Three',
    keywords: ['Expansion', 'Foresight', 'Overseas opportunities', 'Leadership'],
    uprightMeaning: 'Expansion, foresight, overseas opportunities, and leadership.',
    reversedMeaning: 'Playing small, lack of foresight, and unexpected delays.',
    imageUrl: '/tarot/three-wands.jpg',
    element: 'Fire',
    numerology: 3
  },
  {
    id: 'four-wands',
    name: 'Four of Wands',
    suit: 'wands',
    rank: 'Four',
    keywords: ['Celebration', 'Joy', 'Harmony', 'Relaxation'],
    uprightMeaning: 'Celebration, joy, harmony, and relaxation.',
    reversedMeaning: 'Personal celebration, inner harmony, and conflict with others.',
    imageUrl: '/tarot/four-wands.jpg',
    element: 'Fire',
    numerology: 4
  },
  {
    id: 'five-wands',
    name: 'Five of Wands',
    suit: 'wands',
    rank: 'Five',
    keywords: ['Conflict', 'Disagreements', 'Competition', 'Tension'],
    uprightMeaning: 'Conflict, disagreements, competition, and tension.',
    reversedMeaning: 'Inner conflict, conflict avoidance, and tension release.',
    imageUrl: '/tarot/five-wands.jpg',
    element: 'Fire',
    numerology: 5
  },
  {
    id: 'six-wands',
    name: 'Six of Wands',
    suit: 'wands',
    rank: 'Six',
    keywords: ['Success', 'Public recognition', 'Progress', 'Self-confidence'],
    uprightMeaning: 'Success, public recognition, progress, and self-confidence.',
    reversedMeaning: 'Private achievement, personal definition of success, and fall from grace.',
    imageUrl: '/tarot/six-wands.jpg',
    element: 'Fire',
    numerology: 6
  },
  {
    id: 'seven-wands',
    name: 'Seven of Wands',
    suit: 'wands',
    rank: 'Seven',
    keywords: ['Challenge', 'Competition', 'Perseverance', 'Maintaining control'],
    uprightMeaning: 'Challenge, competition, perseverance, and maintaining control.',
    reversedMeaning: 'Exhaustion, giving up, and overwhelmed.',
    imageUrl: '/tarot/seven-wands.jpg',
    element: 'Fire',
    numerology: 7
  },
  {
    id: 'eight-wands',
    name: 'Eight of Wands',
    suit: 'wands',
    rank: 'Eight',
    keywords: ['Swiftness', 'Speed', 'Progress', 'Movement'],
    uprightMeaning: 'Swiftness, speed, progress, and movement.',
    reversedMeaning: 'Delays, frustration, and resisting change.',
    imageUrl: '/tarot/eight-wands.jpg',
    element: 'Fire',
    numerology: 8
  },
  {
    id: 'nine-wands',
    name: 'Nine of Wands',
    suit: 'wands',
    rank: 'Nine',
    keywords: ['Resilience', 'Courage', 'Persistence', 'Test of faith'],
    uprightMeaning: 'Resilience, courage, persistence, and test of faith.',
    reversedMeaning: 'Inner resources, struggle, and overwhelm.',
    imageUrl: '/tarot/nine-wands.jpg',
    element: 'Fire',
    numerology: 9
  },
  {
    id: 'ten-wands',
    name: 'Ten of Wands',
    suit: 'wands',
    rank: 'Ten',
    keywords: ['Burden', 'Extra responsibility', 'Hard work', 'Completion'],
    uprightMeaning: 'Burden, extra responsibility, hard work, and completion.',
    reversedMeaning: 'Doing it all, carrying the burden, and delegation.',
    imageUrl: '/tarot/ten-wands.jpg',
    element: 'Fire',
    numerology: 10
  },
  {
    id: 'page-wands',
    name: 'Page of Wands',
    suit: 'wands',
    rank: 'Page',
    keywords: ['Inspiration', 'Ideas', 'Discovery', 'Limitless potential'],
    uprightMeaning: 'Inspiration, ideas, discovery, and limitless potential.',
    reversedMeaning: 'Newly formed ideas, redirecting energy, and self-limiting beliefs.',
    imageUrl: '/tarot/page-wands.jpg',
    element: 'Fire'
  },
  {
    id: 'knight-wands',
    name: 'Knight of Wands',
    suit: 'wands',
    rank: 'Knight',
    keywords: ['Adventure', 'Impulsiveness', 'Energy', 'Fearless'],
    uprightMeaning: 'Adventure, impulsiveness, energy, and fearless.',
    reversedMeaning: 'Passion project, haste, and scattered energy.',
    imageUrl: '/tarot/knight-wands.jpg',
    element: 'Fire'
  },
  {
    id: 'queen-wands',
    name: 'Queen of Wands',
    suit: 'wands',
    rank: 'Queen',
    keywords: ['Courage', 'Confidence', 'Independence', 'Social butterfly'],
    uprightMeaning: 'Courage, confidence, independence, and social butterfly.',
    reversedMeaning: 'Self-respect, self-confidence, and introverted.',
    imageUrl: '/tarot/queen-wands.jpg',
    element: 'Fire'
  },
  {
    id: 'king-wands',
    name: 'King of Wands',
    suit: 'wands',
    rank: 'King',
    keywords: ['Natural leader', 'Vision', 'Entrepreneur', 'Honor'],
    uprightMeaning: 'Natural leader, vision, entrepreneur, and honor.',
    reversedMeaning: 'Impulsiveness, haste, and ruthless.',
    imageUrl: '/tarot/king-wands.jpg',
    element: 'Fire'
  }
];

// Minor Arcana - Swords
export const swordsCards: TarotCard[] = [
  {
    id: 'ace-swords',
    name: 'Ace of Swords',
    suit: 'swords',
    rank: 'Ace',
    keywords: ['Breakthrough', 'Clarity', 'Sharp mind', 'New ideas'],
    uprightMeaning: 'Breakthrough, clarity, sharp mind, and new ideas.',
    reversedMeaning: 'Inner clarity, re-thinking an idea, and clouded judgement.',
    imageUrl: '/tarot/ace-swords.jpg',
    element: 'Air',
    numerology: 1
  },
  {
    id: 'two-swords',
    name: 'Two of Swords',
    suit: 'swords',
    rank: 'Two',
    keywords: ['Difficult decisions', 'Weighing up options', 'Indecision', 'Choices'],
    uprightMeaning: 'Difficult decisions, weighing up options, indecision, and choices.',
    reversedMeaning: 'Inner turmoil, confused, and information overload.',
    imageUrl: '/tarot/two-swords.jpg',
    element: 'Air',
    numerology: 2
  },
  {
    id: 'three-swords',
    name: 'Three of Swords',
    suit: 'swords',
    rank: 'Three',
    keywords: ['Heartbreak', 'Emotional pain', 'Sorrow', 'Grief'],
    uprightMeaning: 'Heartbreak, emotional pain, sorrow, and grief.',
    reversedMeaning: 'Negative self-talk, releasing pain, and optimism.',
    imageUrl: '/tarot/three-swords.jpg',
    element: 'Air',
    numerology: 3
  },
  {
    id: 'four-swords',
    name: 'Four of Swords',
    suit: 'swords',
    rank: 'Four',
    keywords: ['Rest', 'Relaxation', 'Meditation', 'Contemplation'],
    uprightMeaning: 'Rest, relaxation, meditation, and contemplation.',
    reversedMeaning: 'Restlessness, burnout, and stress.',
    imageUrl: '/tarot/four-swords.jpg',
    element: 'Air',
    numerology: 4
  },
  {
    id: 'five-swords',
    name: 'Five of Swords',
    suit: 'swords',
    rank: 'Five',
    keywords: ['Conflict', 'Disagreements', 'Competition', 'Defeat'],
    uprightMeaning: 'Conflict, disagreements, competition, and defeat.',
    reversedMeaning: 'Reconciliation, making amends, and past resentment.',
    imageUrl: '/tarot/five-swords.jpg',
    element: 'Air',
    numerology: 5
  },
  {
    id: 'six-swords',
    name: 'Six of Swords',
    suit: 'swords',
    rank: 'Six',
    keywords: ['Transition', 'Change', 'Rite of passage', 'Releasing baggage'],
    uprightMeaning: 'Transition, change, rite of passage, and releasing baggage.',
    reversedMeaning: 'Personal transition, resistance to change, and unfinished business.',
    imageUrl: '/tarot/six-swords.jpg',
    element: 'Air',
    numerology: 6
  },
  {
    id: 'seven-swords',
    name: 'Seven of Swords',
    suit: 'swords',
    rank: 'Seven',
    keywords: ['Betrayal', 'Deception', 'Getting away with something', 'Strategic'],
    uprightMeaning: 'Betrayal, deception, getting away with something, and strategic.',
    reversedMeaning: 'Imposter syndrome, self-deceit, and coming clean.',
    imageUrl: '/tarot/seven-swords.jpg',
    element: 'Air',
    numerology: 7
  },
  {
    id: 'eight-swords',
    name: 'Eight of Swords',
    suit: 'swords',
    rank: 'Eight',
    keywords: ['Negative thoughts', 'Self-imposed restriction', 'Imprisonment', 'Victim mentality'],
    uprightMeaning: 'Negative thoughts, self-imposed restriction, imprisonment, and victim mentality.',
    reversedMeaning: 'Self-limiting beliefs, inner critic, and releasing negative thoughts.',
    imageUrl: '/tarot/eight-swords.jpg',
    element: 'Air',
    numerology: 8
  },
  {
    id: 'nine-swords',
    name: 'Nine of Swords',
    suit: 'swords',
    rank: 'Nine',
    keywords: ['Anxiety', 'Worry', 'Fear', 'Depression'],
    uprightMeaning: 'Anxiety, worry, fear, and depression.',
    reversedMeaning: 'Inner turmoil, deep-seated fears, and shame.',
    imageUrl: '/tarot/nine-swords.jpg',
    element: 'Air',
    numerology: 9
  },
  {
    id: 'ten-swords',
    name: 'Ten of Swords',
    suit: 'swords',
    rank: 'Ten',
    keywords: ['Painful endings', 'Deep wounds', 'Betrayal', 'Crisis'],
    uprightMeaning: 'Painful endings, deep wounds, betrayal, and crisis.',
    reversedMeaning: 'Recovery, regeneration, and resisting an inevitable end.',
    imageUrl: '/tarot/ten-swords.jpg',
    element: 'Air',
    numerology: 10
  },
  {
    id: 'page-swords',
    name: 'Page of Swords',
    suit: 'swords',
    rank: 'Page',
    keywords: ['New ideas', 'Curiosity', 'Thirst for knowledge', 'New ways of communicating'],
    uprightMeaning: 'New ideas, curiosity, thirst for knowledge, and new ways of communicating.',
    reversedMeaning: 'Self-expression, all talk and no action, and haphazard action.',
    imageUrl: '/tarot/page-swords.jpg',
    element: 'Air'
  },
  {
    id: 'knight-swords',
    name: 'Knight of Swords',
    suit: 'swords',
    rank: 'Knight',
    keywords: ['Ambitious', 'Action-oriented', 'Driven to succeed', 'Fast-thinking'],
    uprightMeaning: 'Ambitious, action-oriented, driven to succeed, and fast-thinking.',
    reversedMeaning: 'Restless, unfocused, and impulsive.',
    imageUrl: '/tarot/knight-swords.jpg',
    element: 'Air'
  },
  {
    id: 'queen-swords',
    name: 'Queen of Swords',
    suit: 'swords',
    rank: 'Queen',
    keywords: ['Independent', 'Unbiased judgement', 'Clear boundaries', 'Direct communication'],
    uprightMeaning: 'Independent, unbiased judgement, clear boundaries, and direct communication.',
    reversedMeaning: 'Overly-emotional, easily influenced, and bitchy.',
    imageUrl: '/tarot/queen-swords.jpg',
    element: 'Air'
  },
  {
    id: 'king-swords',
    name: 'King of Swords',
    suit: 'swords',
    rank: 'King',
    keywords: ['Mental clarity', 'Intellectual power', 'Authority', 'Truth'],
    uprightMeaning: 'Mental clarity, intellectual power, authority, and truth.',
    reversedMeaning: 'Quiet power, inner truth, and misuse of power.',
    imageUrl: '/tarot/king-swords.jpg',
    element: 'Air'
  }
];

// Minor Arcana - Pentacles
export const pentaclesCards: TarotCard[] = [
  {
    id: 'ace-pentacles',
    name: 'Ace of Pentacles',
    suit: 'pentacles',
    rank: 'Ace',
    keywords: ['New financial opportunity', 'Manifestation', 'Abundance', 'New job'],
    uprightMeaning: 'New financial opportunity, manifestation, abundance, and new job.',
    reversedMeaning: 'Lost opportunity, lack of planning, and poor financial choices.',
    imageUrl: '/tarot/ace-pentacles.jpg',
    element: 'Earth',
    numerology: 1
  },
  {
    id: 'two-pentacles',
    name: 'Two of Pentacles',
    suit: 'pentacles',
    rank: 'Two',
    keywords: ['Multiple priorities', 'Time management', 'Prioritisation', 'Adaptability'],
    uprightMeaning: 'Multiple priorities, time management, prioritisation, and adaptability.',
    reversedMeaning: 'Over-committed, disorganisation, and reprioritisation.',
    imageUrl: '/tarot/two-pentacles.jpg',
    element: 'Earth',
    numerology: 2
  },
  {
    id: 'three-pentacles',
    name: 'Three of Pentacles',
    suit: 'pentacles',
    rank: 'Three',
    keywords: ['Teamwork', 'Collaboration', 'Learning', 'Implementation'],
    uprightMeaning: 'Teamwork, collaboration, learning, and implementation.',
    reversedMeaning: 'Disharmony, misalignment, and working alone.',
    imageUrl: '/tarot/three-pentacles.jpg',
    element: 'Earth',
    numerology: 3
  },
  {
    id: 'four-pentacles',
    name: 'Four of Pentacles',
    suit: 'pentacles',
    rank: 'Four',
    keywords: ['Saving money', 'Security', 'Conservatism', 'Scarcity'],
    uprightMeaning: 'Saving money, security, conservatism, and scarcity.',
    reversedMeaning: 'Over-spending, greed, and self-protection.',
    imageUrl: '/tarot/four-pentacles.jpg',
    element: 'Earth',
    numerology: 4
  },
  {
    id: 'five-pentacles',
    name: 'Five of Pentacles',
    suit: 'pentacles',
    rank: 'Five',
    keywords: ['Financial loss', 'Poverty', 'Lack mindset', 'Isolation'],
    uprightMeaning: 'Financial loss, poverty, lack mindset, and isolation.',
    reversedMeaning: 'Recovery from financial loss, spiritual poverty.',
    imageUrl: '/tarot/five-pentacles.jpg',
    element: 'Earth',
    numerology: 5
  },
  {
    id: 'six-pentacles',
    name: 'Six of Pentacles',
    suit: 'pentacles',
    rank: 'Six',
    keywords: ['Giving', 'Receiving', 'Sharing wealth', 'Generosity'],
    uprightMeaning: 'Giving, receiving, sharing wealth, and generosity.',
    reversedMeaning: 'Self-care, unpaid debts, and one-sided charity.',
    imageUrl: '/tarot/six-pentacles.jpg',
    element: 'Earth',
    numerology: 6
  },
  {
    id: 'seven-pentacles',
    name: 'Seven of Pentacles',
    suit: 'pentacles',
    rank: 'Seven',
    keywords: ['Sustainability', 'Long-term view', 'Perseverance', 'Investment'],
    uprightMeaning: 'Sustainability, long-term view, perseverance, and investment.',
    reversedMeaning: 'Lack of reward, impatience, and poor investment.',
    imageUrl: '/tarot/seven-pentacles.jpg',
    element: 'Earth',
    numerology: 7
  },
  {
    id: 'eight-pentacles',
    name: 'Eight of Pentacles',
    suit: 'pentacles',
    rank: 'Eight',
    keywords: ['Apprenticeship', 'Repetitive tasks', 'Mastery', 'Skill development'],
    uprightMeaning: 'Apprenticeship, repetitive tasks, mastery, and skill development.',
    reversedMeaning: 'Lack of focus, perfectionism, and misdirected activity.',
    imageUrl: '/tarot/eight-pentacles.jpg',
    element: 'Earth',
    numerology: 8
  },
  {
    id: 'nine-pentacles',
    name: 'Nine of Pentacles',
    suit: 'pentacles',
    rank: 'Nine',
    keywords: ['Abundance', 'Luxury', 'Self-sufficiency', 'Financial independence'],
    uprightMeaning: 'Abundance, luxury, self-sufficiency, and financial independence.',
    reversedMeaning: 'Self-worth, over-investment in work, and hustling.',
    imageUrl: '/tarot/nine-pentacles.jpg',
    element: 'Earth',
    numerology: 9
  },
  {
    id: 'ten-pentacles',
    name: 'Ten of Pentacles',
    suit: 'pentacles',
    rank: 'Ten',
    keywords: ['Wealth', 'Financial security', 'Family', 'Long-term success'],
    uprightMeaning: 'Wealth, financial security, family, and long-term success.',
    reversedMeaning: 'The dark side of wealth, financial failure, and loneliness.',
    imageUrl: '/tarot/ten-pentacles.jpg',
    element: 'Earth',
    numerology: 10
  },
  {
    id: 'page-pentacles',
    name: 'Page of Pentacles',
    suit: 'pentacles',
    rank: 'Page',
    keywords: ['Financial opportunity', 'Skill development', 'Manifestation', 'Financial planning'],
    uprightMeaning: 'Financial opportunity, skill development, manifestation, and financial planning.',
    reversedMeaning: 'Lack of progress, procrastination, and learn from failure.',
    imageUrl: '/tarot/page-pentacles.jpg',
    element: 'Earth'
  },
  {
    id: 'knight-pentacles',
    name: 'Knight of Pentacles',
    suit: 'pentacles',
    rank: 'Knight',
    keywords: ['Hard work', 'Productivity', 'Routine', 'Conservatism'],
    uprightMeaning: 'Hard work, productivity, routine, and conservatism.',
    reversedMeaning: 'Self-discipline, boredom, and feeling stuck in a rut.',
    imageUrl: '/tarot/knight-pentacles.jpg',
    element: 'Earth'
  },
  {
    id: 'queen-pentacles',
    name: 'Queen of Pentacles',
    suit: 'pentacles',
    rank: 'Queen',
    keywords: ['Nurturing', 'Practical', 'Providing financially', 'Welcoming home'],
    uprightMeaning: 'Nurturing, practical, providing financially, and welcoming home.',
    reversedMeaning: 'Financial independence, self-care, and work-home conflict.',
    imageUrl: '/tarot/queen-pentacles.jpg',
    element: 'Earth'
  },
  {
    id: 'king-pentacles',
    name: 'King of Pentacles',
    suit: 'pentacles',
    rank: 'King',
    keywords: ['Financial success', 'Business leader', 'Security', 'Discipline'],
    uprightMeaning: 'Financial success, business leader, security, and discipline.',
    reversedMeaning: 'Financially inept, obsessed with wealth, and stubborn.',
    imageUrl: '/tarot/king-pentacles.jpg',
    element: 'Earth'
  }
];

// All cards combined
export const allCards: TarotCard[] = [
  ...majorArcana,
  ...cupsCards,
  ...wandsCards,
  ...swordsCards,
  ...pentaclesCards
];

export const getRandomCard = (): { card: TarotCard; isReversed: boolean } => {
  const randomIndex = Math.floor(Math.random() * allCards.length);
  const isReversed = Math.random() < 0.5; // 50% chance of being reversed
  return { 
    card: allCards[randomIndex], 
    isReversed 
  };
};

export const getCardById = (id: string): TarotCard | undefined => {
  return allCards.find(card => card.id === id);
};