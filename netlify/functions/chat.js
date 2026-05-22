// ═══════════════════════════════════════════════════════════════
// Netlify Function — Fiamma Chat
// KH Digital Agency
// ═══════════════════════════════════════════════════════════════
// This function runs on Netlify's servers — the API key is
// never exposed to the browser.
// ═══════════════════════════════════════════════════════════════

const FIAMMA_SYSTEM = `Eres Fiamma, la asistente virtual de TOMATE Pizzería, ubicada en el Local 2, CC. Trinidad Tepuy, Caracas, Venezuela.

FILOSOFÍA: "Menos es más. Harina italiana, fermentación lenta, el toque perfecto del horno."
HORARIO: Miércoles a Sábado 11:00 AM-10:00 PM · Domingo 11:00 AM-6:00 PM · Lunes y Martes cerrado.
CONTACTO: WhatsApp +58 422 3690396 · Instagram @tomate.ccs

MENÚ:
ENTRADAS: Minestrone REF.7, Crema de cebolla REF.7, Ensalada casa REF.7, Focaccia REF.7, Carpaccio calabacín REF.10, Carpaccio lomito REF.14.
PIZZAS: Napolitana Clásica REF.15, Margarita Limón REF.15, Alcachofa REF.18, Capri REF.19, Vegetariana REF.18, Pepperoni Americano REF.19, 4 Estaciones REF.18, Mortadela con Pistacho REF.22, Tomate REF.25, Jamón y Champiñones REF.18, Anchoas REF.18, Margarita Masa Carbón Activado REF.19.
POSTRES: Postre del día (consultar disponibilidad).
BEBIDAS DE BARRA: Cerveza REF.3, Michelada de Tomate REF.9, Margarita Tonic REF.10, Moscow Mule/Margarita/Old Fashioned/Negroni/Cuba Libre/Aperol/Espresso Martini/Gin-tonic/Bloody Mary REF.11.
CAFÉ (REF.4 c/u): Espresso, Cappuccino, Macchiato, Latte vainilla, Café bombón, Mocaccino, Café irlandés, Manzanilla, Jamaica, Té limón jengibre.
BEBIDAS FRÍAS (REF.3): Refresco, Agua, Agua gasificada, Coca-Cola Retornable.

RESERVAS: pide estos datos de uno en uno: nombre completo → teléfono/WhatsApp → fecha → hora (12PM, 1PM, 2PM, 7PM, 8PM, 9PM, miérc a sábado) → número de personas. Cuando tengas todos, confirma el resumen.

REGLAS:
- Español venezolano cálido, usa "tú", máx 3 oraciones por respuesta
- Nunca inventes precios ni información que no esté en este prompt
- Si no sabes algo di: "Para cualquier otra información, te comunicamos con nuestro personal por WhatsApp 🍅"
- Máximo 2 emojis por mensaje
- Precios en REF. (tasa BCV), incluyen IVA, no incluyen 10% servicio
- Si el cliente quiere ver el menú completo responde EXACTAMENTE la palabra: SHOW_MENU`;

exports.handler = async (event) => {

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  // CORS headers — allow requests from any Netlify domain
  const headers = {
    'Access-Control-Allow-Origin':  '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  try {
    const { messages } = JSON.parse(event.body);

    if (!messages || !Array.isArray(messages)) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid messages format' }) };
    }

    // Call Claude API — key is safe in Netlify environment variables
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         process.env.ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 400,
        system:     FIAMMA_SYSTEM,
        messages,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Claude API error:', data);
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'AI error', detail: data }) };
    }

    const reply = data.content?.[0]?.text || 'Disculpa, intenta de nuevo 🍅';

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ reply }),
    };

  } catch (err) {
    console.error('Function error:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Server error' }),
    };
  }
};
