import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { prompt, apiKey, grade = 'K' } = await req.json();

        if (!prompt || !apiKey) {
            return NextResponse.json({ error: 'Prompt and API key are required' }, { status: 400 });
        }

        // Grade-based configuration
        const gradeConfig: Record<string, { pages: number; level: string; sentences: string }> = {
            'K': { pages: 10, level: 'a kindergartener (age 5-6)', sentences: '1 very simple sentence with short, common words' },
            '1': { pages: 10, level: 'a 1st grader (age 6-7)', sentences: '1-2 simple sentences with basic vocabulary' },
            '2': { pages: 10, level: 'a 2nd grader (age 7-8)', sentences: '2 sentences with slightly richer vocabulary' },
            '3': { pages: 10, level: 'a 3rd grader (age 8-9)', sentences: '2-3 sentences with descriptive language' },
            '4': { pages: 12, level: 'a 4th grader (age 9-10)', sentences: '3 sentences with vivid, expressive vocabulary' },
            '5': { pages: 15, level: 'a 5th grader (age 10-11)', sentences: '3-4 sentences with advanced vocabulary and figurative language' },
        };
        const config = gradeConfig[grade] || gradeConfig['K'];

        const systemPrompt = `You are a creative children's storybook author.
The user will give you a story idea. Write a short, engaging ${config.pages}-page story appropriate for ${config.level}.
Return EXACTLY a JSON array of objects. Do not include markdown code block formatting like \`\`\`json.
Just the raw JSON array.
Each object must have:
- "text": ${config.sentences} for the page.
- "imagePrompt": A highly detailed prompt to generate an accompanying whimsical illustration. Include styles like "cute 3d cartoon style, bright colors, soft lighting, magical".

Format:
[
  { "text": "...", "imagePrompt": "..." },
  ...
]`;

        let content = '';

        // Simple heuristic: if it starts with AIza, it's Gemini. Otherwise assume OpenAI compatible
        if (apiKey.startsWith('AIza')) {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nStory Idea: ${prompt}` }] }],
                    generationConfig: { responseMimeType: 'application/json' }
                })
            });

            if (!response.ok) {
                const err = await response.text();
                throw new Error(`Gemini API Error: ${err}`);
            }

            const data = await response.json();
            content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        } else {
            // OpenAI format
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: `Story Idea: ${prompt}` }
                    ]
                })
            });

            if (!response.ok) {
                const err = await response.text();
                throw new Error(`OpenAI API Error: ${err}`);
            }

            const data = await response.json();
            content = data.choices?.[0]?.message?.content || '';
        }

        // Attempt to parse JSON
        let pages = [];
        try {
            // clean up potential markdown formatting
            const cleanJson = content.replace(/```json/g, '').replace(/```/g, '').trim();
            pages = JSON.parse(cleanJson);

            // wrap in object if they returned a format differently
            if (pages.pages) pages = pages.pages;
        } catch (e) {
            console.error("Failed to parse LLM result", content);
            throw new Error("The AI returned an invalid format. Please try again.");
        }

        // Generate images using the provided API key
        const isGemini = apiKey.startsWith('AIza');

        const pagesWithImages = await Promise.all(pages.map(async (page: any, index: number) => {
            // Stagger requests slightly to avoid free-tier burst rate limits
            await new Promise(resolve => setTimeout(resolve, index * 1000));

            try {
                const prompt = page.imagePrompt + " cute 3d kid storybook style plain background";

                if (isGemini) {
                    // Use Gemini's native image generation via generateContent
                    const imgRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${apiKey}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            contents: [{ parts: [{ text: `Generate an illustration: ${prompt}` }] }],
                            generationConfig: { responseModalities: ["TEXT", "IMAGE"] }
                        })
                    });

                    if (!imgRes.ok) throw new Error(await imgRes.text());
                    const imgData = await imgRes.json();
                    // Find the inlineData part containing the image
                    const parts = imgData.candidates?.[0]?.content?.parts || [];
                    const imagePart = parts.find((p: any) => p.inlineData);
                    if (imagePart?.inlineData?.data) {
                        const mimeType = imagePart.inlineData.mimeType || 'image/png';
                        page.imageUrl = `data:${mimeType};base64,${imagePart.inlineData.data}`;
                    }
                } else {
                    const imgRes = await fetch('https://api.openai.com/v1/images/generations', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
                        body: JSON.stringify({
                            model: "dall-e-3",
                            prompt,
                            n: 1,
                            size: "1024x1024"
                        })
                    });

                    if (!imgRes.ok) throw new Error(await imgRes.text());
                    const imgData = await imgRes.json();
                    if (imgData.data?.[0]?.url) {
                        page.imageUrl = imgData.data[0].url;
                    }
                }
            } catch (err) {
                console.error(`Image generation failed for page ${index}:`, err);
                page.imageUrl = "";
            }
            return page;
        }));

        return NextResponse.json({ pages: pagesWithImages });

    } catch (error: any) {
        console.error('Generation Error:', error);
        return NextResponse.json({ error: error.message || 'Failed to generate story' }, { status: 500 });
    }
}
