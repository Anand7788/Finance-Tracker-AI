import express from 'express';
// import { GoogleGenerativeAI } from '@google/generative-ai'; // Erroring in install? defaulting to mock if needed, but lets try to enforce import.
// We will retry import. If it fails build, we will fix.
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// @route   POST /api/ai/parse
// @desc    Parse natural language expense
router.post('/parse', async (req, res) => {
    const { text } = req.body;

    if (!text) {
        res.status(400).json({ message: 'No text provided' });
        return;
    }

    try {
        console.log('AI Request received:', text);
        console.log('Using API Key:', process.env.GEMINI_API_KEY ? 'Present' : 'Missing');

        const generateWithFallback = async (modelName: string, fallbackModelName: string) => {
            try {
                console.log(`Attempting with model: ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(prompt);
                return result;
            } catch (error: any) {
                console.warn(`Model ${modelName} failed (${error.status || error.message}). Switching to fallback: ${fallbackModelName}`);
                const fallbackModel = genAI.getGenerativeModel({ model: fallbackModelName });
                return await fallbackModel.generateContent(prompt);
            }
        };

        const prompt = `
      Extract expense details from this text: "${text}".
      Return ONLY a JSON object with these keys:
      - amount (number)
      - merchant (string)
      - category (string, suggest one)
      - date (YYYY-MM-DD, default to today if missing)
      
      Do not include markdown formatting like \`\`\`.
    `;

        // Primary: Gemini 3 Pro Preview (User requested)
        // Fallback: Gemini 3 Flash Preview (Available in list)
        const result = await generateWithFallback('gemini-3-pro-preview', 'gemini-3-flash-preview');

        const response = await result.response;
        const textData = response.text();
        console.log('Gemini Response:', textData);

        const cleanText = textData.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsedData = JSON.parse(cleanText);
        res.json(parsedData);

    } catch (error) {
        console.error('AI Error Full Details:', error);
        res.status(500).json({
            message: 'AI Parsing Failed (All Models)',
            error: (error as Error).message,
        });
    }
});

// @route   POST /api/ai/categorize
// @desc    Categorize merchant
router.post('/categorize', async (req, res) => {
    const { merchant, amount } = req.body;

    if (!merchant) {
        res.status(400).json({ message: 'Merchant required' });
        return;
    }

    try {
        const prompt = `
            Categorize this transaction: "${merchant}" amount $${amount}.
            Select ONE category from: Food, Transport, Shopping, Entertainment, Utilities, Health, Travel, Education, Other.
            Return JSON: { "category": "String", "confidence": Number (0.0-1.0) }
        `;

        const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textData = response.text();

        const cleanText = textData.replace(/```json/g, '').replace(/```/g, '').trim();
        const json = JSON.parse(cleanText);

        res.json(json);
    } catch (error) {
        console.error('Categorization Error:', error);
        // Fallback
        res.json({ category: 'Uncategorized', confidence: 0 });
    }
});

// @route   POST /api/ai/insights
// @desc    Generate financial insights based on expense data
router.post('/insights', async (req, res) => {
    const { expenses } = req.body;

    if (!expenses || !Array.isArray(expenses)) {
        res.status(400).json({ message: 'Invalid expenses data provided' });
        return;
    }

    try {
        console.log('AI Insights Request received for', expenses.length, 'expenses');

        // Summarize expenses for the prompt to save tokens/context
        const expenseSummary = expenses.slice(0, 50).map((e: any) =>
            `- ${e.date || 'Unknown Date'}: ${e.merchant || e.title} ($${e.amount}) [${e.category}]`
        ).join('\n');

        const prompt = `
            Analyze this list of recent expenses and provide 3 short, actionable, and specific financial insights or tips.
            Be friendly but professional. Focus on spending habits, potential savings, or budget adherence.
            
            Expenses:
            ${expenseSummary}

            Return ONLY a JSON array of strings, e.g.:
            ["You spent 40% on Food this week, try cooking at home.", "Subscription costs are rising...", "Great job saving on transport!"]
        `;

        const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' }); // Use Flash for speed/cost on insights
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textData = response.text();

        const cleanText = textData.replace(/```json/g, '').replace(/```/g, '').trim();
        let insights = [];
        try {
            insights = JSON.parse(cleanText);
        } catch (e) {
            console.warn('Failed to parse (trying regex split):', cleanText);
            // Fallback if AI doesn't return pure JSON
            insights = cleanText.split('\n').filter(line => line.length > 10).map(line => line.replace(/^-\s*/, '').replace(/^\d+\.\s*/, ''));
        }

        res.json({ insights });

    } catch (error) {
        console.error('AI Insights Error:', error);
        res.status(500).json({ message: 'Failed to generate insights', error: (error as Error).message });
    }
});

export default router;
