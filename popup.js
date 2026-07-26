// 1. Cerrar la ventana flotante al hacer clic en la X
document.getElementById("btnCerrar").addEventListener("click", () => {
  window.close();
});

// 2. Lógica de Redacción conectada a tu DICCIONARIO_ESPANOL
document.getElementById("btnRedactar").addEventListener("click", () => {
  let textoOriginal = document.getElementById("textoOriginal").value.trim();
  const tipoEstilo = document.getElementById("tipoEstilo").value;
  const divResultado = document.getElementById("resultado");

  if (!textoOriginal) {
    alert("Por favor escribe un texto para mejorar.");
    return;
  }

  // Pre-corrección de uniones de palabras comunes por error tipográfico (ej: "cone sto" -> "con esto")
  textoOriginal = textoOriginal
    .replace(/\bcone\s+sto\b/gi, "con esto")
    .replace(/\bpor\s+q\b/gi, "porque");

  // Separar el texto en palabras individuales
  let palabras = textoOriginal.split(/\s+/);
  
  let palabrasCorregidas = palabras.map(palabra => {
    // Aislar puntuación inicial y final (comas, puntos, etc.)
    let puntuacionInicio = palabra.match(/^[^a-záéíóúüñA-Záéíóúüñ]+/) || "";
    let puntuacionFin = palabra.match(/[^a-záéíóúüñA-Záéíóúüñ]+$/) || "";
    let limpia = palabra.replace(/^[^a-záéíóúüñA-Záéíóúüñ]+|[^a-záéíóúüñA-Záéíóúüñ]+$/g, "");

    if (!limpia) return palabra;

    let palabraLower = limpia.toLowerCase();
    
    // Buscar directamente en tu diccionario DICCIONARIO_ESPANOL
    if (typeof DICCIONARIO_ESPANOL !== 'undefined' && DICCIONARIO_ESPANOL[palabraLower]) {
      let corregida = DICCIONARIO_ESPANOL[palabraLower];
      // Si la palabra original empezaba con mayúscula, la respetamos
      if (limpia.charAt(0) === limpia.charAt(0).toUpperCase() && corregida.length > 0) {
        corregida = corregida.charAt(0).toUpperCase() + corregida.slice(1);
      }
      return puntuacionInicio + corregida + puntuacionFin;
    }

    // Si la palabra no está explícitamente en el diccionario, aplicamos regla de sufijo (-ción) o la dejamos intacta
    let palabraAuto = limpia;
    if (palabraAuto.toLowerCase().endsWith("cion")) {
      palabraAuto = palabraAuto.replace(/cion$/i, "ción");
    }

    return puntuacionInicio + palabraAuto + puntuacionFin;
  });

  let textoProcesado = palabrasCorregidas.join(" ");

  // 3. Formatear la primera letra en mayúscula y asegurar punto final
  let textoFinal = textoProcesado.charAt(0).toUpperCase() + textoProcesado.slice(1);
  if (!/[.?!"]$/.test(textoFinal)) {
    textoFinal += ".";
  }

  // 4. Generar la redacción según el estilo seleccionado
  let redaccionFinal = "";

  if (tipoEstilo === "correo") {
    redaccionFinal = `Estimado/a,\n\n${textoFinal}\n\nQuedo atento/a a cualquier comentario.\n\nSaludos cordiales,\n[Tu Nombre]`;
  } else if (tipoEstilo === "chat") {
    redaccionFinal = `Hola, estimado equipo:\n\n${textoFinal}\n\nQuedo atento por cualquier duda. ¡Gracias!`;
  } else if (tipoEstilo === "reporte") {
    redaccionFinal = `[REGISTRO / BITÁCORA]\n\nDetalle informado: ${textoFinal}\n\nEstado: Procesado correctamente.`;
  }

  divResultado.innerText = redaccionFinal;
});