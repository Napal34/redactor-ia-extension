// 1. Cerrar la ventana flotante al hacer clic en la X
document.getElementById("btnCerrar").addEventListener("click", () => {
  window.close();
});

// 2. Lógica de Redacción con IA conectada al DICCIONARIO y a la API de Gemini
document.getElementById("btnRedactar").addEventListener("click", async () => {
  let textoOriginal = document.getElementById("textoOriginal").value.trim();
  const tipoEstilo = document.getElementById("tipoEstilo").value;
  const divResultado = document.getElementById("resultado");

  if (!textoOriginal) {
    alert("Por favor escribe un texto para mejorar.");
    return;
  }

  divResultado.innerText = "Procesando y redactando con IA...";

  // Pre-corrección local rápida con tu diccionario existente
  textoOriginal = textoOriginal
    .replace(/\bcone\s+sto\b/gi, "con esto")
    .replace(/\bpor\s+q\b/gi, "porque");

  let palabras = textoOriginal.split(/\s+/);
  let palabrasCorregidas = palabras.map(palabra => {
    let puntuacionInicio = palabra.match(/^[^a-záéíóúüñA-Záéíóúüñ]+/) || "";
    let puntuacionFin = palabra.match(/[^a-záéíóúüñA-Záéíóúüñ]+$/) || "";
    let limpia = palabra.replace(/^[^a-záéíóúüñA-Záéíóúüñ]+|[^a-záéíóúüñA-Záéíóúüñ]+$/g, "");

    if (!limpia) return palabra;

    let palabraLower = limpia.toLowerCase();
    
    if (typeof DICCIONARIO_ESPANOL !== 'undefined' && DICCIONARIO_ESPANOL[palabraLower]) {
      let corregida = DICCIONARIO_ESPANOL[palabraLower];
      if (limpia.charAt(0) === limpia.charAt(0).toUpperCase() && corregida.length > 0) {
        corregida = corregida.charAt(0).toUpperCase() + corregida.slice(1);
      }
      return puntuacionInicio + corregida + puntuacionFin;
    }

    let palabraAuto = limpia;
    if (palabraAuto.toLowerCase().endsWith("cion")) {
      palabraAuto = palabraAuto.replace(/cion$/i, "ción");
    }

    return puntuacionInicio + palabraAuto + puntuacionFin;
  });

  let textoPreprocesado = palabrasCorregidas.join(" ");

  // 3. Definir las instrucciones (Prompt) según el estilo seleccionado para la IA
  let instruccionEstilo = "";
  if (tipoEstilo === "correo") {
    instruccionEstilo = "Formatea el resultado como un correo formal, incluyendo un saludo cordial, el cuerpo del mensaje redactado profesionalmente y una despedida adecuada.";
  } else if (tipoEstilo === "chat") {
    instruccionEstilo = "Formatea el resultado como un mensaje de chat o mensajería instantánea profesional, claro, directo y educado.";
  } else if (tipoEstilo === "reporte") {
    instruccionEstilo = "Formatea el resultado como un reporte técnico o bitácora formal, estructurado y objetivo.";
  } else {
    instruccionEstilo = "Redacta el texto de manera profesional, clara y ordenada.";
  }

 const promptFinal = `
Actúa como un corrector de estilo experto y redactor profesional. 
Toma el siguiente texto (que ya pasó por un pre-filtro ortográfico) y mejóralo por completo.
- Devuelve ÚNICAMENTE el texto final corregido y formateado.
- NO incluyas introducciones como "Aquí tienes la versión...", ni notas aclaratorias, ni asteriscos de separación (***), ni explicaciones de los cambios realizados.
- ${instruccionEstilo}

Texto del usuario: "${textoPreprocesado}"
`;

  // 4. Llamado a la API de Google Gemini
  try {
    const API_KEY = "AQ.Ab8RN6Lp0SyYFkkMJSTB6iCcN_2TO2fcOglQZv71DzBbHZ817A"; 
    const URL_API = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${API_KEY}`;

    const respuesta = await fetch(URL_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: promptFinal }]
        }]
      })
    });

    const datos = await respuesta.json();

    if (datos.error) {
      console.error("Error devuelto por la API:", datos.error.message);
      divResultado.innerText = `Error de API: ${datos.error.message}`;
      return;
    }

    if (datos.candidates && datos.candidates[0].content.parts[0].text) {
      divResultado.innerText = datos.candidates[0].content.parts[0].text.trim();
    } else {
      divResultado.innerText = "Error: La IA no pudo procesar la respuesta. Inténtalo de nuevo.";
    }

  } catch (error) {
    console.error("Error en la conexión con la IA:", error);
    divResultado.innerText = `[Modo Local] ${textoPreprocesado}`;
  }
});
