import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { getRandomCard, TarotCard as TarotCardType, majorArcana } from "@/data/tarot-cards";
import { getAIInterpretation, AIInterpretationResponse } from "@/lib/ai";
import { cn } from "@/lib/utils";

const queryClient = new QueryClient();

// MoonPhase Component
interface MoonPhaseProps {
  className?: string;
}

const MoonPhase = ({ className }: MoonPhaseProps) => {
  const [moonPhase, setMoonPhase] = useState('🌙');
  const [moonText, setMoonText] = useState('Waxing Crescent');

  useEffect(() => {
    // Calculate current moon phase
    const now = new Date();
    const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
    const phase = (dayOfYear % 29.5) / 29.5;
    
    if (phase < 0.125) {
      setMoonPhase('🌑');
      setMoonText('New Moon');
    } else if (phase < 0.25) {
      setMoonPhase('🌒');
      setMoonText('Waxing Crescent');
    } else if (phase < 0.375) {
      setMoonPhase('🌓');
      setMoonText('First Quarter');
    } else if (phase < 0.5) {
      setMoonPhase('🌔');
      setMoonText('Waxing Gibbous');
    } else if (phase < 0.625) {
      setMoonPhase('🌕');
      setMoonText('Full Moon');
    } else if (phase < 0.75) {
      setMoonPhase('🌖');
      setMoonText('Waning Gibbous');
    } else if (phase < 0.875) {
      setMoonPhase('🌗');
      setMoonText('Last Quarter');
    } else {
      setMoonPhase('🌘');
      setMoonText('Waning Crescent');
    }
  }, []);

  return (
    <div className={`flex items-center gap-2 text-accent-glow ${className}`}>
      <span className="text-2xl animate-pulse">{moonPhase}</span>
      <div className="text-sm">
        <div className="font-mystical">{moonText}</div>
        <div className="text-xs text-muted-foreground">Perfect time for reflection</div>
      </div>
    </div>
  );
};

// TarotCard Component
interface TarotCardProps {
  card: TarotCardType;
  isRevealed?: boolean;
  onFlip?: () => void;
  size?: 'small' | 'medium' | 'large';
  showBack?: boolean;
  isReversed?: boolean;
}

const TarotCard = ({ 
  card, 
  isRevealed = false, 
  onFlip, 
  size = 'medium',
  showBack = false,
  isReversed = false 
}: TarotCardProps) => {
  const [isFlipped, setIsFlipped] = useState(isRevealed);

  const handleClick = () => {
    if (onFlip) {
      setIsFlipped(!isFlipped);
      onFlip();
    }
  };

  const sizeClasses = {
    small: 'w-20 h-32',
    medium: 'w-32 h-48',
    large: 'w-40 h-60'
  };

  const cardSize = sizeClasses[size];

  return (
    <div 
      className={`relative ${cardSize} cursor-pointer transition-transform duration-300`}
      onClick={handleClick}
    >
      {/* Card Container */}
      <div className={`card-flip w-full h-full ${isFlipped ? 'flipped' : ''}`}>
        {/* Card Back */}
        <Card className="absolute inset-0 backface-hidden bg-gradient-cosmic border-primary/30 glow">
          <div className="w-full h-full flex items-center justify-center p-4">
            <div className="w-full h-full bg-gradient-aurora rounded-lg opacity-80 shimmer flex items-center justify-center">
              <div className="text-accent font-mystical text-lg">✧</div>
            </div>
          </div>
        </Card>

        {/* Card Front */}
        <Card className="absolute inset-0 backface-hidden bg-card border-accent/40 aurora-glow" style={{transform: 'rotateY(180deg)'}}>
          <div className={`card-content w-full h-full p-3 flex flex-col ${isReversed && isFlipped && !showBack ? 'rotate-180' : ''}`}>
            {/* Card Image Area */}
            <div className="flex-1 bg-gradient-shimmer rounded-md mb-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                <span className="text-4xl opacity-60">🌟</span>
              </div>
              {/* Particle Effect */}
              <div className="particles">
                {[...Array(5)].map((_, i) => (
                  <div 
                    key={i}
                    className="particle"
                    style={{
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 3}s`,
                      animationDuration: `${3 + Math.random() * 2}s`
                    }}
                  />
                ))}
              </div>
            </div>
            
            {/* Card Name */}
            <div className="text-center">
              <h3 className="font-mystical text-sm text-accent-glow mb-1">
                {card.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {card.rank}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// CardStack Component
interface CardStackProps {
  onCardDraw?: () => void;
}

const CardStack = ({ onCardDraw }: CardStackProps) => {
  const displayCards = majorArcana.slice(0, 5);

  return (
    <div className="relative w-40 h-60 mx-auto">
      {/* Mystical Glow Effect */}
      <div className="absolute inset-0 bg-gradient-cosmic rounded-xl blur-xl opacity-30 animate-pulse"></div>
      
      {/* Card Stack */}
      {displayCards.map((card, index) => (
        <div
          key={card.id}
          className="absolute"
          style={{
            transform: `
              translateX(${index * 2}px) 
              translateY(${index * -3}px) 
              rotate(${index * 2 - 4}deg)
            `,
            zIndex: displayCards.length - index,
            animationDelay: `${index * 0.2}s`
          }}
        >
          <div className="levitate">
            <TarotCard 
              card={card} 
              size="large"
              showBack={true}
              onFlip={onCardDraw}
            />
          </div>
        </div>
      ))}
      
      {/* Interactive Glow on Hover */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="w-full h-full bg-accent/10 rounded-xl opacity-0 hover:opacity-100 transition-opacity duration-500"></div>
      </div>
    </div>
  );
};

// DailyDraw Component
interface DailyDrawProps {
  question?: string;
  onBackToAltar?: () => void;
}

const DailyDraw = ({ question = "", onBackToAltar }: DailyDrawProps) => {
  const [drawnCard, setDrawnCard] = useState<TarotCardType | null>(null);
  const [isReversed, setIsReversed] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [aiInterpretation, setAiInterpretation] = useState<AIInterpretationResponse | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  const handleDraw = async () => {
    setIsDrawing(true);
    
    // Add some suspense with a delay
    setTimeout(() => {
      const { card, isReversed: reversed } = getRandomCard();
      setDrawnCard(card);
      setIsReversed(reversed);
      setIsDrawing(false);
      setAiInterpretation(null); // Reset AI interpretation for new draw
      toast("The cards have spoken... ✨", {
        description: "Tap the card to reveal your message"
      });
    }, 1500);
  };

  const handleCardFlip = () => {
    setIsRevealed(true);
    toast("Your daily guidance awaits 🌟");
  };

  const handleAIInterpretation = async () => {
    if (!drawnCard) return;
    
    setIsLoadingAI(true);
    try {
      const interpretation = await getAIInterpretation({
        question: question || "What guidance do you have for me today?",
        card: drawnCard,
        isReversed
      });
      setAiInterpretation(interpretation);
      toast("AI interpretation received 🔮", {
        description: "The mystical AI has analyzed your reading"
      });
    } catch (error) {
      console.error("AI interpretation error:", error);
      toast("The AI oracle is temporarily unavailable", {
        description: "Please try again or reflect on the traditional meaning"
      });
    } finally {
      setIsLoadingAI(false);
    }
  };
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <p className="text-muted-foreground max-w-md mx-auto">
          Draw a single card to receive guidance on your question. Let the universe speak through the ancient wisdom of the tarot.
        </p>
        {question && (
          <div className="mt-4 p-3 bg-card/20 rounded-lg border border-accent/20">
            <p className="text-sm text-accent-glow font-mystical">Your Question:</p>
            <p className="text-card-foreground italic">"{question}"</p>
          </div>
        )}
      </div>

      {/* Drawing Area */}
      <div className="flex flex-col items-center space-y-8">
        {!drawnCard ? (
          <div className="text-center space-y-6">
            <div className="relative">
              {/* Magical Circle */}
              <div className="w-64 h-64 rounded-full bg-gradient-cosmic opacity-20 animate-pulse mx-auto"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Button 
                  variant="mystical" 
                  size="xl"
                  onClick={handleDraw}
                  disabled={isDrawing}
                  className="relative"
                >
                  {isDrawing ? (
                    <>
                      <div className="animate-spin w-6 h-6 border-2 border-primary-foreground border-t-transparent rounded-full"></div>
                      Drawing...
                    </>
                  ) : (
                    <>
                      ✧ Draw Your Card ✧
                    </>
                  )}
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Take a deep breath and think about your question
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Drawn Card */}
            <div className="flex justify-center">
              <TarotCard 
                card={drawnCard}
                isRevealed={isRevealed}
                onFlip={handleCardFlip}
                size="large"
                isReversed={isReversed}
              />
            </div>

            {/* Card Interpretation */}
            {isRevealed && (
              <Card className="p-6 bg-card/50 backdrop-blur-md border-accent/30 aurora-glow max-w-2xl mx-auto">
                <div className="space-y-4">
                  <div className="text-center">
                    <h3 className="font-mystical text-2xl text-accent-glow mb-2">
                      {drawnCard.name}
                    </h3>
                    <div className="flex flex-wrap justify-center gap-2 mb-4">
                      {drawnCard.keywords.map((keyword, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-primary/20 text-primary-glow rounded-full text-sm"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-mystical text-lg text-secondary-glow">
                      {isReversed ? 'Reversed Meaning' : 'Upright Meaning'}
                    </h4>
                    <p className="text-card-foreground leading-relaxed">
                      {isReversed ? drawnCard.reversedMeaning : drawnCard.uprightMeaning}
                    </p>
                  </div>

                  {drawnCard.element && (
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Element: {drawnCard.element}</span>
                      {drawnCard.numerology && <span>Number: {drawnCard.numerology}</span>}
                      {drawnCard.astrology && <span>Planet: {drawnCard.astrology}</span>}
                    </div>
                  )}
                </div>
                  {/* Interpretation Button */}
                  <div className="pt-4 border-t border-accent/20">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-mystical text-lg text-yellow-400">Interpretation</h4>
                      <Button 
                        variant="outline"
                        size="sm"
                        onClick={handleAIInterpretation}
                        disabled={isLoadingAI}
                        className="border-yellow-400/60 text-yellow-300 hover:bg-yellow-400/10 hover:border-yellow-400/80"
                      >
                        {isLoadingAI ? (
                          <>
                            <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full mr-2"></div>
                            Channeling...
                          </>
                        ) : (
                          "Ask Oracle"
                        )}
                      </Button>
                    </div>
                    
                    {aiInterpretation && (
                      <div className="p-4 bg-card/30 rounded-lg border border-accent/20 space-y-3">
                        <p className="text-card-foreground leading-relaxed whitespace-pre-wrap">
                          {aiInterpretation.interpretation}
                        </p>
                        <div className="pt-2 border-t border-accent/10">
                          <p className="text-xs text-muted-foreground">
                            Cost: ${aiInterpretation.costUSD.toFixed(4)} • 
                            Tokens: {aiInterpretation.usage.promptTokens}↗ / {aiInterpretation.usage.completionTokens}↙ 
                            (total: {aiInterpretation.usage.totalTokens})
                          </p>
                        </div>
                      </div>
                    )}
                    
                  </div>
              </Card>
            )}

            {/* New Draw Button */}
            <div className="text-center">
              <Button 
               variant="outline"
               className="border-purple-400/60 text-purple-200 hover:bg-purple-400/10 hover:border-purple-400/80 px-6 py-3"
                onClick={() => onBackToAltar ? onBackToAltar() : window.location.reload()}
              >
                Draw Another Card
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Main Index Component
type ViewType = 'altar' | 'daily-draw';

const TarotIndex = () => {
  const [activeView, setActiveView] = useState<ViewType>('altar');
  const [question, setQuestion] = useState('');

  const presetQuestions = [
    'What will the outcome of my experiment be this time?',
    'How will my exam results be this time?',
    'Is this gene worth studying in this field?',
    'Will my manuscript be accepted for publication?'
  ];

  if (activeView === 'daily-draw') {
    return (
      <div className="min-h-screen bg-gradient-nebula">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <Button 
              variant="ghost" 
              onClick={() => setActiveView('altar')}
              className="text-accent-glow hover:text-accent"
            >
              ← Back to Altar
            </Button>
            <MoonPhase />
          </div>
          
          <DailyDraw question={question} onBackToAltar={() => setActiveView('altar')} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-nebula overflow-hidden">
      {/* Floating Particles Background */}
      <div className="particles fixed inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${4 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 py-8 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div className="text-left">
            <h1 className="font-mystical text-4xl text-accent-glow mb-2">
              Mystic Tarot
            </h1>
            <p className="text-muted-foreground">Your digital altar awaits</p>
          </div>
          <MoonPhase />
        </div>

        {/* Supportive Message */}
        <div className="max-w-md mx-auto mb-8">
          <Card className="p-4 bg-card/20 backdrop-blur-sm border-accent/20">
            <p className="text-sm text-muted-foreground text-center">
              Taking a break is okay. If you're feeling overwhelmed, this is a quiet space to pause and reflect.
            </p>
          </Card>
        </div>

        {/* Hero Altar Section */}
        <div className="text-center space-y-12 mb-16">
          <div className="space-y-4">
            <h2 className="font-mystical text-2xl text-secondary-glow">
              Welcome to Your Sacred Space
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Step into a realm where ancient wisdom meets modern divination.
              Let the cards guide you through life's mysteries with their timeless messages.
            </p>
          </div>

          {/* Levitating Card Stack */}
          <div className="relative">
            <CardStack onCardDraw={() => setActiveView('daily-draw')} />
            
            {/* Mystical Quote */}
            <div className="mt-8">
              <p className="font-mystical text-lg text-accent/80 italic">
                "The cards do not predict the future, they illuminate the path."
              </p>
            </div>
          </div>
        </div>

        {/* Question Input Section */}
        <div className="flex justify-center mb-16">
          <Card className="p-6 bg-card/30 backdrop-blur-md border-accent/20 max-w-2xl w-full aurora-glow">
            <div className="space-y-4">
              <h3 className="font-mystical text-lg text-accent-glow text-center">Ask Your Question</h3>
              <Input 
                placeholder=""
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="bg-background/50 border-accent/30 focus:border-accent/60"
              />
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground text-center">Or choose a preset question:</p>
                <div className="grid grid-cols-1 gap-2">
                  {presetQuestions.map((preset, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => setQuestion(preset)}
                      className="text-left h-auto py-2 px-3 border-accent/30 hover:border-accent/60 hover:bg-accent/10 text-sm"
                    >
                      {preset}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Ambient Message */}
        <div className="text-center mt-16">
          <p className="text-muted-foreground italic">
            "In the silence between heartbeats, wisdom whispers..."
          </p>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const TarotPage = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <div className="tarot-app">
        <TarotIndex />
      </div>
    </TooltipProvider>
  </QueryClientProvider>
);

export default TarotPage;