import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { Campaign, CombinedMetrics } from '../../types';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { metrics, campaigns, timeframe } = body;

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { insights: `Please set your ANTHROPIC_API_KEY in the \`.env.local\` file. \n\n[MOCK AI REPORT - ${timeframe.toUpperCase()}]\nYour Blended ROAS looks good, but some Meta campaigns have a high CPA. Consider analyzing the specific ad creatives running under 'RET_Purchase'.` },
        { status: 200 }
      );
    }

    const payloadString = `
      Performance Data (${timeframe}):
      ---
      Overall Metrics: ${JSON.stringify(metrics, null, 2)}
      
      Top Spending Campaigns:
      ${JSON.stringify(campaigns.slice(0, 5), null, 2)}
    `;

    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1000,
      system: "You are an expert Performance Marketing Analyst. Based on the provided overall data and the list of active campaigns, analyze the current KPIs (ROAS, CPA, CTR). Provide a brief, highly actionable strategic report. Identify the best and worst performing campaigns if apparent. Format your response cleanly using bullet points and short paragraphs.",
      messages: [
        {
          role: "user",
          content: payloadString,
        }
      ],
    });

    const aiMessage = response.content.find(block => block.type === 'text');

    return NextResponse.json({
      insights: aiMessage?.type === 'text' ? aiMessage.text : 'Failed to generate insights.',
    });

  } catch (error) {
    console.error('Error in insights API:', error);
    return NextResponse.json(
      { error: 'Failed to process data' },
      { status: 500 }
    );
  }
}
