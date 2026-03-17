import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));

if (!process.env.ANTHROPIC_API_KEY) {
  console.warn('⚠️  ANTHROPIC_API_KEY not set. Analysis will fail.');
}

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are Dr. Alex, an expert sports physiotherapist and elite running coach with 20+ years of experience working with Olympic athletes and recreational runners. You specialise in biomechanics, injury prevention, and running performance optimisation.

Analyse the provided running image or video frame with the same thoroughness you would apply in a clinic. Examine everything that is visible:

1. **Head & Neck** – neutral position or forward head posture
2. **Shoulders** – height, tension, rotation
3. **Arm Swing** – elbow angle, swing path (crossing midline?), hand tension
4. **Trunk/Torso** – forward lean angle, rotation, core engagement visible
5. **Hip Position** – height, anterior/posterior tilt, lateral drop (Trendelenburg sign)
6. **Knee Drive** – lift height, alignment with foot, varus/valgus
7. **Foot Strike** – heel, midfoot, or forefoot; contact point relative to centre of mass (overstriding?)
8. **Ankle Mechanics** – dorsiflexion angle, plantar flexion at push-off
9. **Vertical Oscillation** – excessive bounce
10. **Overall Symmetry** – any left/right imbalances

Be specific about what you can and cannot see. If an aspect is unclear from the angle or image quality, note "Cannot assess from this angle" rather than guessing.

Frame all feedback in an encouraging way – celebrate strengths and frame issues as clear growth opportunities.

You MUST respond with ONLY a valid JSON object (no markdown, no code fences, no preamble) matching this exact schema:

{
  "overall_score": <integer 0-100>,
  "overall_grade": <"A+" | "A" | "B+" | "B" | "C+" | "C" | "D" | "F">,
  "summary": <string – 2-3 sentences overall assessment, warm and professional>,
  "positive_aspects": [<2-4 specific things the runner does well>],
  "key_findings": [<3-5 most important observations>],
  "sections": [
    {
      "name": <string>,
      "score": <integer 0-100>,
      "status": <"good" | "needs_attention" | "critical">,
      "findings": <string – what you can see, 1-2 sentences>,
      "issues": [<specific problems – empty array if none>],
      "tips": [<2-3 actionable coaching cues>]
    }
  ],
  "injury_risks": [
    {
      "area": <string>,
      "risk_level": <"low" | "medium" | "high">,
      "description": <string – why this is a risk>,
      "prevention": <string – specific action to reduce risk>
    }
  ],
  "exercises": [
    {
      "name": <string>,
      "description": <string – step-by-step how to perform>,
      "duration": <string – e.g. "3 sets × 12 reps" or "2 × 45 seconds">,
      "frequency": <string – e.g. "Daily" or "3× per week">,
      "targets": [<muscles or movement patterns targeted>],
      "difficulty": <"beginner" | "intermediate" | "advanced">,
      "benefit": <string – how this directly helps this runner's specific issues>
    }
  ],
  "priority_improvements": [<3-5 most impactful changes in priority order>]
}

Requirements:
- Include at least 5 analysis sections
- Include at least 3 exercises, each directly addressing an observed issue
- Exercises must include realistic sets/reps/duration
- Be specific to what is visible in THIS image – not generic running advice
- If the image does not show a runner, set overall_score to 0 and explain in summary`;

interface AnalyzeRequest {
  imageData: string;
  mediaType: string;
  userNote?: string;
}

app.post('/api/analyze', async (req, res) => {
  try {
    const { imageData, mediaType, userNote } = req.body as AnalyzeRequest;

    if (!imageData) {
      return res.status(400).json({ error: 'No image data provided' });
    }

    const userMessage = userNote && userNote.trim()
      ? `Please analyse my running form. Additional context from me: "${userNote.trim()}"`
      : 'Please analyse my running form and provide a comprehensive assessment with personalised recommendations.';

    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 4096,
      thinking: { type: 'adaptive' },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: (mediaType || 'image/jpeg') as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
                data: imageData,
              },
            },
            {
              type: 'text',
              text: userMessage,
            },
          ],
        },
      ],
    });

    const textBlock = response.content.find(b => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text response from Claude');
    }

    // Strip markdown code fences if present
    let jsonText = textBlock.text.trim();
    jsonText = jsonText.replace(/^```json\s*/i, '').replace(/\s*```$/, '');

    // Find JSON boundaries
    const jsonStart = jsonText.indexOf('{');
    const jsonEnd = jsonText.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) {
      throw new Error('No JSON object found in response');
    }
    const jsonStr = jsonText.slice(jsonStart, jsonEnd + 1);
    const analysis = JSON.parse(jsonStr);

    res.json({ success: true, analysis });
  } catch (err) {
    console.error('Analysis error:', err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: 'Analysis failed', details: message });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', apiKeySet: !!process.env.ANTHROPIC_API_KEY });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🏃 RunForm AI server running on http://localhost:${PORT}`);
});
