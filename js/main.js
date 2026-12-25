/* 86ITLab — интерактивность лендинга */
(function () {
  "use strict";

  /* ---------- мобильное меню ---------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var open = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
    mainNav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mainNav.classList.contains("open")) {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ---------- появление блоков при прокрутке ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- кнопки аудитории/путей: выбрать цель и перейти к форме ---------- */
  var goalSelect = document.getElementById("fGoal");
  document.querySelectorAll("[data-goal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var goal = btn.getAttribute("data-goal");
      if (goalSelect && goal) {
        for (var i = 0; i < goalSelect.options.length; i++) {
          if (goalSelect.options[i].text === goal) {
            goalSelect.selectedIndex = i;
            break;
          }
        }
      }
      var contact = document.getElementById("contact");
      if (contact) contact.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(function () {
        var nameInput = document.getElementById("fName");
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 600);
    });
  });

  /* ---------- модальное окно ---------- */
  var modal = document.getElementById("modal");
  var modalTitle = document.getElementById("modalTitle");
  var modalText = document.getElementById("modalText");
  var lastFocus = null;

  function openModal(title, text) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modalTitle.textContent = title;
    modalText.textContent = text;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (modal) {
    modal.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  /* юридические документы — заглушки */
  var LEGAL_TEXT = "Документ готовится и будет опубликован перед запуском сайта. Если вопрос не терпит отлагательств — оставьте заявку через форму обратной связи, мы ответим лично.";
  document.querySelectorAll(".legal-link").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openModal(btn.getAttribute("data-doc"), LEGAL_TEXT);
    });
  });

  /* ---------- форма заявки ---------- */
  var form = document.getElementById("leadForm");
  var success = document.getElementById("formSuccess");

  function setError(el, msg) {
    el.classList.add("error");
    var msgEl = el.parentElement.querySelector(".err-msg");
    if (!msgEl) {
      msgEl = document.createElement("p");
      msgEl.className = "err-msg mono";
      el.parentElement.appendChild(msgEl);
    }
    msgEl.textContent = msg;
  }
  function clearError(el) {
    el.classList.remove("error");
    var msgEl = el.parentElement.querySelector(".err-msg");
    if (msgEl) msgEl.remove();
  }

  if (form) {
    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      el.addEventListener("input", function () { clearError(el); });
      el.addEventListener("change", function () { clearError(el); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      /* honeypot: молча \"отправляем\" спам-ботов */
      if (form.elements.company_hp && form.elements.company_hp.value) {
        form.hidden = true;
        if (success) success.hidden = false;
        return;
      }

      var valid = true;
      var name = document.getElementById("fName");
      var phone = document.getElementById("fPhone");
      var email = document.getElementById("fEmail");
      var goal = document.getElementById("fGoal");
      var msg = document.getElementById("fMsg");
      var agree = document.getElementById("fAgree");

      if (!name.value.trim()) { setError(name, "укажите имя"); valid = false; }
      if (!phone.value.trim()) { setError(phone, "укажите телефон или способ связи"); valid = false; }
      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        setError(email, "похоже, в адресе опечатка"); valid = false;
      }
      if (!goal.value) { setError(goal, "выберите цель обращения"); valid = false; }
      if (!msg.value.trim()) { setError(msg, "кратко опишите идею или задачу"); valid = false; }
      if (!agree.checked) {
        setError(agree.closest(".agree"), "нужно согласие на обработку данных"); valid = false;
      }

      if (!valid) {
        var firstErr = form.querySelector(".error");
        if (firstErr) firstErr.focus({ preventScroll: false });
        return;
      }

      /* demo-режим: серверного приёма пока нет — показываем подтверждение локально */
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  var formReset = document.getElementById("formReset");
  if (formReset && form) {
    formReset.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      if (success) success.hidden = true;
      form.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ---------- кнопка «Наверх» ---------- */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    var TO_TOP_OFFSET = 350;
    var syncToTop = function () {
      toTop.classList.toggle("is-visible", window.scrollY > TO_TOP_OFFSET);
    };
    window.addEventListener("scroll", syncToTop, { passive: true });
    window.addEventListener("resize", syncToTop);
    syncToTop();

    toTop.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      if (window.location.hash) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      var header = document.getElementById("top");
      if (header) {
        header.setAttribute("tabindex", "-1");
        header.focus({ preventScroll: true });
      }
    });
  }
})();
