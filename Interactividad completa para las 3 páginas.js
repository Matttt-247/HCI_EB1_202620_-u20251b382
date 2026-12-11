document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. MENÚ HAMBURGUESA ACCESIBLE (CONTROL Y LIBERTAD HCI)
     ========================================================= */
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const drawerClose = document.getElementById("drawer-close");

  function openDrawer() {
    if (!mobileDrawer || !hamburgerBtn || !drawerBackdrop) return;
    mobileDrawer.hidden = false;
    drawerBackdrop.hidden = false;
    hamburgerBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    drawerClose?.focus();
  }

  function closeDrawer() {
    if (!mobileDrawer || !hamburgerBtn || !drawerBackdrop) return;
    mobileDrawer.hidden = true;
    drawerBackdrop.hidden = true;
    hamburgerBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    hamburgerBtn.focus();
  }

  hamburgerBtn?.addEventListener("click", () => {
    const isExpanded = hamburgerBtn.getAttribute("aria-expanded") === "true";
    isExpanded ? closeDrawer() : openDrawer();
  });

  drawerClose?.addEventListener("click", closeDrawer);
  drawerBackdrop?.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (mobileDrawer && !mobileDrawer.hidden) closeDrawer();
      const demoModal = document.getElementById("demo-modal");
      if (demoModal && !demoModal.hidden) closeDemoModal();
    }
  });

  /* =========================================================
     2. LECTURA EN VOZ ALTA (SEGMENTO 2: ACCESIBILIDAD)
     ========================================================= */
  function speakText(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  const readPageBtn = document.getElementById("btn-read-page");
  const drawerTtsBtn = document.getElementById("drawer-tts-btn");
  const drawerStopTts = document.getElementById("drawer-stop-tts");

  function readCurrentSection() {
    const readableEl = document.querySelector("[data-readable]");
    const text = readableEl
      ? readableEl.getAttribute("data-readable")
      : "Bienvenido a Taller Abierto.";
    speakText(text);
  }

  readPageBtn?.addEventListener("click", readCurrentSection);
  drawerTtsBtn?.addEventListener("click", () => {
    readCurrentSection();
    closeDrawer();
  });
  drawerStopTts?.addEventListener("click", () => {
    stopSpeech();
    closeDrawer();
  });

  /* =========================================================
     3. BOCETO 1: DICTADO POR VOZ CON IA, SÍ/NO Y BARRA 87%
     ========================================================= */
  const micCircleBtn = document.getElementById("mic-circle-btn");
  const micCaption = document.getElementById("mic-caption");
  const aiMicStatus = document.getElementById("ai-mic-status");
  const voiceTextInput = document.getElementById("voice-text-input");
  const confirmYesBtn = document.getElementById("confirm-yes-btn");
  const confirmNoBtn = document.getElementById("confirm-no-btn");
  const quickYesBtn = document.getElementById("quick-yes-btn");
  const quickNoBtn = document.getElementById("quick-no-btn");
  const progressFill = document.getElementById("progress-fill");
  const progressPercent = document.getElementById("progress-percent");
  const progressTrack = document.getElementById("progress-track");
  const activateVoiceGuide = document.getElementById("activate-voice-guide");

  function updateProgress(value) {
    if (!progressFill || !progressPercent || !progressTrack) return;
    progressFill.style.width = `${value}%`;
    progressPercent.textContent = `${value}%`;
    progressTrack.setAttribute("aria-valuenow", String(value));
  }

  function startVoiceRecognition() {
    if (!micCircleBtn || !voiceTextInput) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    micCircleBtn.classList.add("listening");
    if (aiMicStatus) aiMicStatus.textContent = "Escuchando tu voz...";
    if (micCaption) micCaption.textContent = "Habla ahora...";

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = "es-ES";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        voiceTextInput.value = transcript;
        updateProgress(94);
        if (aiMicStatus) aiMicStatus.textContent = "Frase capturada. Confirma abajo.";
        speakText(`Lo que buscas es: ${transcript}. ¿Es correcto?`);
      };

      recognition.onerror = () => {
        if (aiMicStatus) aiMicStatus.textContent = "Micrófono no disponible; usa los botones rápidos.";
        if (micCaption) micCaption.textContent = "Pulsa para dictar";
        micCircleBtn.classList.remove("listening");
      };

      recognition.onend = () => {
        micCircleBtn.classList.remove("listening");
        if (micCaption) micCaption.textContent = "Pulsa para dictar";
      };

      recognition.start();
    } else {
      // Fallback fluido si el navegador no soporta SpeechRecognition
      setTimeout(() => {
        micCircleBtn.classList.remove("listening");
        voiceTextInput.value = "Consultar horarios disponibles y presupuesto de carpintería";
        updateProgress(92);
        if (aiMicStatus) aiMicStatus.textContent = "Consulta simulada lista";
        if (micCaption) micCaption.textContent = "Pulsa para dictar";
        speakText("Lo que buscas es consultar horarios disponibles y presupuesto de carpintería. ¿Es correcto?");
      }, 900);
    }
  }

  micCircleBtn?.addEventListener("click", startVoiceRecognition);
  activateVoiceGuide?.addEventListener("click", () => {
    micCircleBtn?.scrollIntoView({ behavior: "smooth", block: "center" });
    startVoiceRecognition();
  });

  document.querySelectorAll(".chip-preset").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (!voiceTextInput) return;
      const query = chip.getAttribute("data-query") || "";
      voiceTextInput.value = query;
      updateProgress(95);
      if (aiMicStatus) aiMicStatus.textContent = "Intención detectada (95%)";
      speakText(`Lo que buscas es: ${query}. ¿Es correcto?`);
    });
  });

  function handleConfirmYes() {
    if (!voiceTextInput) return;
    const text = voiceTextInput.value.toLowerCase();
    updateProgress(100);
    if (aiMicStatus) aiMicStatus.textContent = "Confirmado. Redirigiendo...";
    if (text.includes("horario") || text.includes("presupuesto") || text.includes("máquina")) {
      window.location.href = "html/horarios.html";
    } else {
      window.location.href = "html/cursos.html";
    }
  }

  function handleConfirmNo() {
    if (!voiceTextInput) return;
    voiceTextInput.value = "";
    voiceTextInput.focus();
    updateProgress(87);
    if (aiMicStatus) aiMicStatus.textContent = "Escribe o dicta nuevamente";
    speakText("De acuerdo, dime o escribe nuevamente qué taller necesitas.");
  }

  confirmYesBtn?.addEventListener("click", handleConfirmYes);
  quickYesBtn?.addEventListener("click", handleConfirmYes);
  confirmNoBtn?.addEventListener("click", handleConfirmNo);
  quickNoBtn?.addEventListener("click", handleConfirmNo);

  /* Checklist de Prevención de Errores en index.html */
  const visitChecks = document.querySelectorAll(".visit-check");
  const checklistFeedback = document.getElementById("checklist-feedback");

  if (visitChecks.length > 0 && checklistFeedback) {
    visitChecks.forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        const checkedCount = document.querySelectorAll(".visit-check:checked").length;
        if (checkedCount === visitChecks.length) {
          checklistFeedback.innerHTML = `
            <strong>Estado de preparación: 3 de 3 (Listo)</strong>
            <p>Cumples todas las condiciones para concretar tu visita sin inconvenientes.</p>
          `;
        } else {
          checklistFeedback.innerHTML = `
            <strong>Estado de preparación: ${checkedCount} de 3</strong>
            <p>Completa la verificación para evitar visitas fallidas.</p>
          `;
        }
      });
    });
  }

  /* =========================================================
     4. BOCETO 2: CALENDARIO CON "X", HORARIOS "E" Y PRESUPUESTO IA
     ========================================================= */
  const calendarGrid = document.getElementById("calendar-grid");
  const selectedDateLabel = document.getElementById("selected-date-label");
  const slotButtons = document.querySelectorAll(".e-slot-btn");
  const workshopSelect = document.getElementById("workshop-select");
  const machinesListText = document.getElementById("machines-list-text");
  const hoursInput = document.getElementById("hours-input");
  const materialSelect = document.getElementById("material-select");
  const budgetTotalValue = document.getElementById("budget-total-value");
  const aiSummaryText = document.getElementById("ai-summary-text");
  const btnConfirmBooking = document.getElementById("btn-confirm-booking");
  const btnListenSummary = document.getElementById("btn-listen-summary");
  const bookingFeedback = document.getElementById("booking-feedback");

  let selectedDay = 8;
  let selectedSlot = "Horario 1: De 09:00 a 12:00";

  function updateArtisanSummary() {
    if (!workshopSelect || !hoursInput || !materialSelect || !budgetTotalValue || !aiSummaryText) return;

    const selectedOption = workshopSelect.options[workshopSelect.selectedIndex];
    const workshopName = selectedOption.text.split("(")[0].trim();
    const hourlyRate = Number(selectedOption.getAttribute("data-rate") || 5);
    const machines = selectedOption.getAttribute("data-machines") || "";
    const hours = Math.max(1, Math.min(6, Number(hoursInput.value) || 1));
    const materialCost = Number(materialSelect.value) || 0;
    const total = hourlyRate * hours + materialCost;

    if (machinesListText) machinesListText.textContent = machines;
    budgetTotalValue.textContent = `S/ ${total.toFixed(2)}`;

    aiSummaryText.innerHTML = `
      Has seleccionado <strong>${workshopName}</strong> para el día <strong>${selectedDay} de Diciembre</strong> en el <strong>${selectedSlot}</strong>. Incluye acceso a ${machines} por un total estimado de <strong>S/ ${total.toFixed(2)}</strong>.
    `;
  }

  if (calendarGrid) {
    // Diciembre 2026 empieza en Martes (2 celdas vacías: Dom, Lun)
    const emptyCells = 2;
    const totalDays = 31;
    // Días marcados con X como en el Boceto 2
    const busyDays = new Set([6, 9, 15, 20, 22, 24, 29]);

    for (let i = 0; i < emptyCells; i++) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "cal-day empty";
      calendarGrid.appendChild(emptyDiv);
    }

    for (let day = 1; day <= totalDays; day++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = String(day);

      if (busyDays.has(day)) {
        btn.className = "cal-day busy";
        btn.disabled = true;
        btn.setAttribute("aria-label", `Día ${day} ocupado, no disponible`);
      } else {
        btn.className = day === selectedDay ? "cal-day selected" : "cal-day";
        btn.setAttribute("aria-label", `Seleccionar día ${day} de Diciembre`);
        btn.addEventListener("click", () => {
          document.querySelectorAll(".cal-day.selected").forEach((el) => el.classList.remove("selected"));
          btn.classList.add("selected");
          selectedDay = day;
          if (selectedDateLabel) {
            selectedDateLabel.textContent = `Turnos disponibles para el ${day} de Diciembre:`;
          }
          updateArtisanSummary();
        });
      }

      calendarGrid.appendChild(btn);
    }
  }

  slotButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      slotButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedSlot = btn.getAttribute("data-slot") || selectedSlot;
      updateArtisanSummary();
    });
  });

  workshopSelect?.addEventListener("change", updateArtisanSummary);
  hoursInput?.addEventListener("input", updateArtisanSummary);
  materialSelect?.addEventListener("change", updateArtisanSummary);

  btnListenSummary?.addEventListener("click", () => {
    if (aiSummaryText) speakText(aiSummaryText.textContent || "");
  });

  btnConfirmBooking?.addEventListener("click", () => {
    if (!bookingFeedback) return;
    bookingFeedback.hidden = false;
    bookingFeedback.textContent = `Pre-reserva registrada para el ${selectedDay} de Diciembre (${selectedSlot}). Presenta este comprobante en recepción.`;
    speakText(bookingFeedback.textContent);
  });

  /* =========================================================
     5. BOCETO 3: CURSOS, BOTÓN OVALADO "BUSCAR MÁS", DEMO Y SUGERENCIAS IA
     ========================================================= */
  const btnSearchMore = document.getElementById("btn-search-more");
  const extraCourses = document.querySelectorAll(".extra-course");
  let showingExtra = false;

  btnSearchMore?.addEventListener("click", () => {
    showingExtra = !showingExtra;
    extraCourses.forEach((card) => {
      card.hidden = !showingExtra;
    });
    btnSearchMore.textContent = showingExtra ? "Mostrar menos" : "Buscar más";
    btnSearchMore.setAttribute("aria-expanded", String(showingExtra));
  });

  // Filtros facetados por especialidad
  const filterPills = document.querySelectorAll(".filter-pill");
  const allCourseCards = document.querySelectorAll(".course-card");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const filter = pill.getAttribute("data-filter");

      allCourseCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        if (filter === "todos") {
          if (card.classList.contains("extra-course") && !showingExtra) {
            card.hidden = true;
          } else {
            card.hidden = false;
          }
        } else {
          card.hidden = category !== filter;
        }
      });
    });
  });

  // Sugerencias con IA para Aprendices
  const interestSelect = document.getElementById("interest-select");
  const btnAiSuggest = document.getElementById("btn-ai-suggest");
  const aiRecResult = document.getElementById("ai-rec-result");

  const suggestionsMap = {
    reparar: "Inicia con <strong>Curso 4: Diagnóstico y Reparación de Cables</strong> — ideal para solucionar fallas cotidianas en casa sin conocimientos previos.",
    ropa: "Inicia con <strong>Curso 1: Uso de Máquina Recta desde Cero</strong> — aprenderás seguridad y costuras firmes en tu primera sesión.",
    digital: "Inicia con <strong>Curso 3: Tu Primera Pieza en Impresión 3D</strong> — guía paso a paso desde el archivo hasta la pieza terminada.",
    madera: "Inicia con <strong>Curso 2: Cortes Limpios y Ensamble Ligero</strong> — incluye inducción completa en sierra caladora y lijado."
  };

  btnAiSuggest?.addEventListener("click", () => {
    if (!interestSelect || !aiRecResult) return;
    const key = interestSelect.value;
    const recommendation = suggestionsMap[key] || suggestionsMap.reparar;
    aiRecResult.innerHTML = `<strong>Sugerencia IA:</strong> ${recommendation}`;
    speakText(aiRecResult.textContent || "");
  });

  // Escuchar tarjeta individual
  document.querySelectorAll(".btn-tts-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const speech = btn.getAttribute("data-speech") || "";
      speakText(speech);
    });
  });

  // Modal de Demostración de Máquinas
  const demoModal = document.getElementById("demo-modal");
  const demoModalBackdrop = document.getElementById("demo-modal-backdrop");
  const demoModalTitle = document.getElementById("demo-modal-title");
  const demoStepsList = document.getElementById("demo-steps-list");
  const demoModalClose = document.getElementById("demo-modal-close");
  const modalListenBtn = document.getElementById("modal-listen-btn");

  function closeDemoModal() {
    if (!demoModal || !demoModalBackdrop) return;
    demoModal.hidden = true;
    demoModalBackdrop.hidden = true;
    stopSpeech();
  }

  document.querySelectorAll(".btn-demo").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!demoModal || !demoModalBackdrop || !demoModalTitle || !demoStepsList) return;
      const title = btn.getAttribute("data-title") || "Demostración";
      const stepsRaw = btn.getAttribute("data-steps") || "";
      const steps = stepsRaw.split("|");

      demoModalTitle.textContent = title;
      demoStepsList.innerHTML = "";
      steps.forEach((step) => {
        const li = document.createElement("li");
        li.textContent = step;
        demoStepsList.appendChild(li);
      });

      demoModal.hidden = false;
      demoModalBackdrop.hidden = false;
      demoModalClose?.focus();
    });
  });

  demoModalClose?.addEventListener("click", closeDemoModal);
  demoModalBackdrop?.addEventListener("click", closeDemoModal);

  modalListenBtn?.addEventListener("click", () => {
    if (!demoModalTitle || !demoStepsList) return;
    speakText(`${demoModalTitle.textContent}. ${demoStepsList.textContent}`);
  });
});