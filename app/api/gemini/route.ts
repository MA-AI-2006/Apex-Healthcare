import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { action, payload } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY environment variable is missing.' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    if (action === 'analyze_lab') {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `You are an expert Clinical Pathologist and Cryptographic Vault Auditor for Certis Health Systems.
Analyze the following laboratory report and provide a structured assessment of clinical urgency, key flagged metrics, recommended patient voice outreach topic, and zero-trust verification notes.

Laboratory Report Data:
${JSON.stringify(payload, null, 2)}

Provide concise output formatted as:
- **Urgency Level**: [Low / Moderate / High / Critical]
- **Key Diagnostic Findings**: (2-3 bullet points)
- **Recommended Proactive Voice Outreach**: (Short script summary for automated AI voice agent)
- **Cryptographic Integrity Assessment**: (Note on why SHA-256 ledger verification is vital for this record)`,
      });

      return NextResponse.json({ result: response.text });
    }

    if (action === 'generate_voice_script') {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `You are Nurse Sarah, an empathetic AI Voice Healthcare Assistant for Certis Health Systems.
Generate an interactive call script for a proactive patient outreach call based on the patient scenario below:

Patient Name: ${payload.patientName}
Reason for Call: ${payload.reason || 'Follow-up on recent lipid panel results and medication adherence check'}
Special Instructions: ${payload.notes || 'Ensure patient is taking 10mg Atorvastatin daily and offer to reschedule follow-up if needed.'}

Include:
1. Opening & DOB Verification
2. Clinical Result Review (in plain, reassuring language)
3. Adherence Questions
4. Interactive Branching (if compliant vs. if rescheduling needed)`,
      });

      return NextResponse.json({ script: response.text });
    }

    return NextResponse.json({ error: 'Invalid action provided' }, { status: 400 });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}
