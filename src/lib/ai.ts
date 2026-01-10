import { supabase } from "@/integrations/supabase/client";
import { TarotCard } from "@/data/tarot-cards";

export interface AIInterpretationRequest {
  question: string;
  card: TarotCard;
  isReversed: boolean;
}

export interface AIUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AIInterpretationResponse {
  interpretation: string;
  usage: AIUsage;
  costUSD: number;
}

export const getAIInterpretation = async (request: AIInterpretationRequest): Promise<AIInterpretationResponse> => {
  try {
    console.log('Calling AI interpretation function with:', {
      question: request.question,
      cardName: request.card.name,
      isReversed: request.isReversed
    });

    const { data, error } = await supabase.functions.invoke('ai-interpretation', {
      body: request
    });

    if (error) {
      console.error('Supabase function error:', error);
      throw new Error(`AI interpretation failed: ${error.message}`);
    }

    if (!data || !data.interpretation) {
      throw new Error('No interpretation received from AI service');
    }

    return {
      interpretation: data.interpretation,
      usage: data.usage || { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      costUSD: data.costUSD || 0
    };
    
  } catch (error) {
    console.error('AI interpretation error:', error);
    throw new Error('Failed to get AI interpretation. Please try again.');
  }
};