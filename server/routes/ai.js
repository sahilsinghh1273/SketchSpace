const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `You are an expert architecture diagram generator. 
Given a natural language description, you MUST return ONLY a valid JSON object (no markdown, no explanation, no code fences) with the following structure:

{
  "elements": [
    { "type": "rectangle", "x": number, "y": number, "width": number, "height": number, "color": "#hexcolor", "fillColor": "#hexcolor", "label": "string" },
    { "type": "arrow", "x1": number, "y1": number, "x2": number, "y2": number, "color": "#hexcolor" },
    { "type": "label", "x": number, "y": number, "text": "string", "fontSize": number, "color": "#hexcolor" }
  ]
}

Rules:
- Canvas is 1200 x 700 pixels. Use full space and spread elements out.
- Rectangles: x/y is top-left corner. Width 120-200, height 50-70.
- Arrows: connect box midpoints. x1,y1 is start (right or bottom edge of box), x2,y2 is end (left or top edge of next box).
- Labels: appear inside or above rectangles. Use fontSize 13-16.
- Use a coherent color palette. Use "#6c63ff" (purple) for main components, "#444" for secondary, "#22c55e" for databases, "#f59e0b" for gateways, "#3b82f6" for external/client nodes.
- fillColor should be a very light version of color (e.g., "#ede9fe" for purple). If not specified, use "#f3f4f6".
- Always include a title label at the top-center of the canvas (x: ~500, y: 30, fontSize: 18).
- Generate complete, real architectures, not placeholder boxes.
- Return ONLY the raw JSON. No markdown, no backticks, no prose.`;

// @route   POST /api/ai/generate-diagram
router.post('/generate-diagram', auth, async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || prompt.trim().length === 0) {
      return res.status(400).json({ msg: 'Prompt is required.' });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      return res.status(500).json({ msg: 'Gemini API key is not configured on the server.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const result = await model.generateContent(`${SYSTEM_PROMPT}\n\nUser prompt: ${prompt}`);
    const responseText = result.response.text().trim();

    // Strip markdown code fences if model adds them despite instructions
    const cleaned = responseText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();

    let diagram;
    try {
      diagram = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error('Gemini returned invalid JSON:', cleaned);
      return res.status(500).json({ msg: 'AI returned an invalid response. Please try again.' });
    }

    res.json(diagram);
  } catch (err) {
    console.error('AI generation error:', err.message);
    res.status(500).json({ msg: `Server error during AI generation: ${err.message}` });
  }
});

module.exports = router;
