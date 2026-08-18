// Helper to call Gemini API if key is present
const callGeminiAPI = async (prompt, systemInstruction = '') => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) return null;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const payload = {
      contents: [
        {
          role: 'user',
          parts: [{ text: (systemInstruction ? `${systemInstruction}\n\n` : '') + prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
      },
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.warn('Gemini API call returned non-200 status:', response.status);
      return null;
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || null;
  } catch (err) {
    console.warn('Gemini API execution error:', err.message);
    return null;
  }
};

// @desc    Generate AI Event Description
// @route   POST /api/ai/generate-description
// @access  Private (Organiser only)
const generateDescription = async (req, res) => {
  try {
    const { title, category, keywords, tone } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Event title is required for generating description',
      });
    }

    const selectedTone = tone || 'exciting and professional';
    const prompt = `Write a captivating, high-converting event description for an event called "${title}".
Event Category/Type: ${category || 'Special Event'}
Key Highlights/Keywords: ${keywords || 'Networking, keynote speakers, interactive sessions'}
Desired Tone: ${selectedTone}

Rules:
1. Provide a well-structured description with an engaging opening hook, a bulleted list of what attendees can expect, and a clear call-to-action to book their tickets.
2. Keep it between 120 and 220 words.
3. Return only the clean description text without markdown headings like # or extra preamble.`;

    let generatedText = await callGeminiAPI(prompt, 'You are an expert event copywriter.');

    if (!generatedText) {
      // High-quality smart contextual fallback
      const cat = category || 'exclusive gathering';
      const kw = keywords ? keywords.split(',').map((s) => s.trim()) : ['hands-on sessions', 'networking', 'keynote insights'];
      
      generatedText = `Join us for ${title}, a premier ${cat} designed to bring together passionate individuals, industry pioneers, and enthusiasts.

What you'll experience:
• ${kw[0] || 'Inspiring keynote presentations and masterclasses'}
• ${kw[1] || 'Dynamic networking opportunities with like-minded peers'}
• ${kw[2] || 'Exclusive access to live demonstrations and discussions'}

Whether you are looking to gain actionable insights, build lasting connections, or be part of an unforgettable experience, ${title} is an event you cannot afford to miss. Seats are strictly limited to ensure an intimate and high-value experience for all attendees. Secure your private pass today!`;
    }

    return res.status(200).json({
      success: true,
      description: generatedText.trim(),
    });
  } catch (error) {
    console.error('AI Generate Description Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error generating event description',
    });
  }
};

// @desc    Generate AI Event FAQs
// @route   POST /api/ai/generate-faq
// @access  Private (Organiser only)
const generateFaq = async (req, res) => {
  try {
    const { title, date, time, venue, address, ticketPrice, rules, category } = req.body;

    const prompt = `Generate 4 to 5 concise and helpful Frequently Asked Questions (FAQs) for the following event:
Event Name: ${title || 'Private Event'}
Date: ${date || 'TBA'}
Time: ${time || 'TBA'}
Venue: ${venue || 'TBA'}, ${address || ''}
Ticket Price: ${ticketPrice !== undefined ? (ticketPrice == 0 ? 'Free' : `₹${ticketPrice}`) : 'TBA'}
Rules & Guidelines: ${rules ? (Array.isArray(rules) ? rules.join(', ') : rules) : 'Standard event etiquette'}

Return ONLY a valid JSON array of objects with "question" and "answer" keys. Do not include markdown code block quotes.
Example format:
[
  {"question": "When and where is the event taking place?", "answer": "The event will be held on ... at ..."},
  {"question": "How much do tickets cost?", "answer": "Tickets are ..."}
]`;

    let generatedText = await callGeminiAPI(prompt, 'You are an event management assistant that outputs strict JSON.');
    let faqs = null;

    if (generatedText) {
      try {
        const cleanJson = generatedText.replace(/```json/gi, '').replace(/```/g, '').trim();
        faqs = JSON.parse(cleanJson);
      } catch (parseErr) {
        console.warn('Failed to parse Gemini FAQ JSON, falling back:', parseErr.message);
      }
    }

    if (!faqs || !Array.isArray(faqs) || faqs.length === 0) {
      const priceText = ticketPrice !== undefined ? (ticketPrice == 0 ? 'Free of charge' : `₹${ticketPrice} per attendee`) : 'See ticket section';
      faqs = [
        {
          question: `When and where is ${title || 'the event'} taking place?`,
          answer: `The event is scheduled for ${date || 'the designated date'} at ${time || 'the announced time'}. The venue is ${venue || 'the venue'}${address ? `, located at ${address}` : ''}.`,
        },
        {
          question: 'What is the ticket price and how do I receive my pass?',
          answer: `Admission is ${priceText}. Once you confirm your booking, you will instantly receive a digital ticket with a unique booking pass code.`,
        },
        {
          question: 'Is this event open to the public or private?',
          answer: 'This is an exclusive private event accessible only to guests with the official invitation link and confirmed reservations.',
        },
        {
          question: 'What is the entry and check-in procedure?',
          answer: 'Please present your digital booking confirmation on your mobile device or printed ticket at the entrance for verification.',
        },
        {
          question: 'Are there any specific event guidelines or age requirements?',
          answer: rules && rules.length > 0 
            ? `Please adhere to the event rules: ${Array.isArray(rules) ? rules.join('; ') : rules}.` 
            : 'All registered attendees are welcome. Please arrive 15 minutes prior to the start time.',
        },
      ];
    }

    return res.status(200).json({
      success: true,
      faqs,
    });
  } catch (error) {
    console.error('AI Generate FAQ Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error generating event FAQs',
    });
  }
};

// @desc    AI Grounded Event Assistant (Answers attendee queries strictly using event data)
// @route   POST /api/ai/ask-event
// @access  Public / Private (Attendee viewing event)
const askEventAssistant = async (req, res) => {
  try {
    const { question, event } = req.body;

    if (!question || !event) {
      return res.status(400).json({
        success: false,
        message: 'Question and event context are required',
      });
    }

    const eventContext = `
Event Title: ${event.title || 'Unknown'}
Category: ${event.category || 'General'}
Date: ${event.date || 'Not specified'}
Time: ${event.time || 'Not specified'}
Venue: ${event.venue || 'Not specified'}
Address: ${event.address || 'Not specified'}
Ticket Price: ${event.ticketPrice !== undefined ? (event.ticketPrice == 0 ? 'Free' : `₹${event.ticketPrice}`) : 'Not specified'}
Total Seats: ${event.totalSeats || 'Not specified'}
Available Seats: ${event.availableSeats || 'Not specified'}
Description: ${event.description || 'No description provided'}
Organiser Name: ${event.organiser?.name || 'The Organiser'}
Event Rules: ${Array.isArray(event.rules) && event.rules.length > 0 ? event.rules.join(', ') : 'Standard etiquette'}
FAQs: ${Array.isArray(event.faqs) && event.faqs.length > 0 ? event.faqs.map((f) => `Q: ${f.question} A: ${f.answer}`).join('\n') : 'None'}
`;

    const systemPrompt = `You are the official AI Event Assistant for "${event.title}".
Your job is to answer attendee questions accurately, politely, and concisely based ONLY on the provided event details.

CRITICAL INSTRUCTIONS:
1. Do NOT invent, assume, or hallucinate any facts not mentioned in the event details.
2. If the user asks about something not provided (e.g. food menu, special parking, refund policy if unlisted), explicitly state: "The organizer has not specified this detail yet. Please reach out to the organizer (${event.organiser?.name || 'event host'}) directly for confirmation."
3. Keep answers friendly, crisp, and under 3-4 sentences.`;

    const prompt = `Here are the official event details:
${eventContext}

Attendee Question: "${question}"

Please provide your grounded, factual response:`;

    let answer = await callGeminiAPI(prompt, systemPrompt);

    if (!answer) {
      // Smart grounded heuristic fallback
      const q = question.toLowerCase();
      
      if (q.includes('time') || q.includes('when') || q.includes('start') || q.includes('schedule')) {
        answer = `The event "${event.title}" is scheduled on ${event.date || 'the stated date'} starting at ${event.time || 'the announced time'}.`;
      } else if (q.includes('where') || q.includes('location') || q.includes('venue') || q.includes('address') || q.includes('place')) {
        answer = `The venue is ${event.venue || 'the specified location'}${event.address ? `, situated at ${event.address}` : ''}.`;
      } else if (q.includes('price') || q.includes('cost') || q.includes('ticket') || q.includes('fee') || q.includes('how much')) {
        const price = event.ticketPrice !== undefined ? (event.ticketPrice == 0 ? 'free of charge' : `₹${event.ticketPrice} per ticket`) : 'not listed';
        answer = `Tickets for ${event.title} are ${price}. You can select your quantity and reserve your spot directly on this page.`;
      } else if (q.includes('seat') || q.includes('available') || q.includes('left') || q.includes('remaining') || q.includes('capacity')) {
        answer = `There are currently ${event.availableSeats !== undefined ? event.availableSeats : 'limited'} seats remaining out of a total capacity of ${event.totalSeats || 'the venue'}.`;
      } else if (q.includes('organizer') || q.includes('organiser') || q.includes('host') || q.includes('contact')) {
        answer = `This event is organized by ${event.organiser?.name || 'the event organizer'}${event.organiser?.email ? ` (${event.organiser.email})` : ''}.`;
      } else if (q.includes('rule') || q.includes('guideline') || q.includes('requirement')) {
        answer = event.rules && event.rules.length > 0 
          ? `Here are the event guidelines: ${Array.isArray(event.rules) ? event.rules.join(', ') : event.rules}.`
          : `Standard event etiquette applies. Please arrive on time and have your digital ticket ready.`;
      } else {
        answer = `Based on the official event details: "${event.title}" will take place on ${event.date || 'the scheduled date'} at ${event.venue || 'the venue'}. For any specific inquiries not covered on this page, please contact ${event.organiser?.name || 'the organiser'}.`;
      }
    }

    return res.status(200).json({
      success: true,
      answer: answer.trim(),
    });
  } catch (error) {
    console.error('AI Event Assistant Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error processing your question',
    });
  }
};

module.exports = {
  generateDescription,
  generateFaq,
  askEventAssistant,
};
