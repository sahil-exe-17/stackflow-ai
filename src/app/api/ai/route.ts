import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || 'test-key',
});

export async function POST(req: Request) {
  try {
    const { prompt, type } = await req.json();

    let systemPrompt = '';
    
    if (type === 'explain') {
        systemPrompt = "You are a helpful AI tutor explaining stack operations to a student. Keep it simple, friendly, and concise. Explain the precedence rules or the step provided in simple language.";
    } else if (type === 'error') {
        systemPrompt = "Analyze the expression for invalid brackets, operators, or malformed formatting. Reply ONLY with the error found or 'Valid expression' if it is correct.";
    } else if (type === 'complexity') {
        systemPrompt = "Return the time and space complexity for the given stack conversion/evaluation algorithm. Format as a short JSON with 'time' and 'space' keys.";
    } else if (type === 'practice') {
        systemPrompt = "Generate a random expression for the user to convert. Difficulty should match their request (Easy/Medium/Hard). Return just the expression.";
    }

    if (process.env.GROQ_API_KEY) {
        const completion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: prompt },
            ],
            model: 'llama-3.1-8b-instant', // or any available groq model
            temperature: 0.7,
        });

        return NextResponse.json({ result: completion.choices[0]?.message?.content || '' });
    } else {
        // Fallback for demonstration when API key is missing
        if (type === 'explain') {
            return NextResponse.json({ result: "Multiplication has higher precedence than addition, so it is processed first. Simulated explanation." });
        } else if (type === 'error') {
             return NextResponse.json({ result: "Valid expression" });
        } else if (type === 'complexity') {
            return NextResponse.json({ result: "Time: O(N), Space: O(N)" });
        } else {
             return NextResponse.json({ result: "A * (B + C)" });
        }
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to generate response' }, { status: 500 });
  }
}
