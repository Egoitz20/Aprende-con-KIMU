/* ==========================================================================
   KIMU — Aprender a tu manera
   Script global de interacciones (js/all.js)
   Separado al 100% de los archivos HTML.
   ========================================================================== */

(function () {
  'use strict';

  document.documentElement.classList.add('js-enabled');

  document.addEventListener('DOMContentLoaded', function () {
    initHeaderAndScroll();
    initMobileNav();
    initScrollReveal();
    initServiceFilter();
    initAccordions();
    initBlogToggles();
    initTariffCalculator();
    initCopyRequestForm();
  });

  /* ---------- Header con sombra y botón volver arriba ---------- */
  function initHeaderAndScroll() {
    var header = document.querySelector('.site-header');
    var backToTop = document.querySelector('[data-back-to-top]');

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) {
        header.classList.toggle('is-scrolled', y > 16);
      }
      if (backToTop) {
        backToTop.classList.toggle('is-visible', y > 340);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------- Menú móvil accesible ---------- */
  function initMobileNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var menu = document.querySelector('[data-nav-menu]');
    if (!toggle || !menu) return;

    function closeMenu() {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      var isOpen = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeMenu();
      }
    });

    document.addEventListener('click', function (event) {
      if (!menu.contains(event.target) && !toggle.contains(event.target)) {
        closeMenu();
      }
    });
  }

  /* ---------- Animación progresiva al hacer scroll ---------- */
  function initScrollReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -25px 0px' }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------- Filtro de catálogo de servicios por necesidad ---------- */
  function initServiceFilter() {
    var bar = document.querySelector('[data-service-filters]');
    if (!bar) return;

    var buttons = bar.querySelectorAll('[data-filter]');
    var cards = document.querySelectorAll('[data-service-category]');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var category = btn.getAttribute('data-filter');

        buttons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        cards.forEach(function (card) {
          var cats = (card.getAttribute('data-service-category') || '').split(',');
          var visible = category === 'todos' || cats.indexOf(category) !== -1;
          card.classList.toggle('is-hidden', !visible);
        });
      });
    });
  }

  /* ---------- Acordeones accesibles (Preguntas frecuentes) ---------- */
  function initAccordions() {
    var accordions = document.querySelectorAll('[data-accordion]');
    accordions.forEach(function (acc) {
      var items = acc.querySelectorAll('.accordion-item');
      items.forEach(function (item) {
        var trigger = item.querySelector('.accordion-trigger');
        if (!trigger) return;

        trigger.addEventListener('click', function () {
          var isOpen = item.classList.contains('is-open');

          items.forEach(function (other) {
            other.classList.remove('is-open');
            var otherBtn = other.querySelector('.accordion-trigger');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          });

          if (!isOpen) {
            item.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });
      });
    });
  }

  /* ---------- Lectura rápida en tarjetas de Blog (Inicio) ---------- */
  function initBlogToggles() {
    var buttons = document.querySelectorAll('[data-blog-toggle]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.blog-card');
        if (!card) return;
        var expanded = card.classList.toggle('is-expanded');
        btn.setAttribute('aria-expanded', String(expanded));
        btn.textContent = expanded ? 'Ocultar resumen ↑' : 'Leer claves del artículo →';
      });
    });
  }

  /* ---------- Calculadora orientativa de tarifas y descuentos (tarifas.html) ---------- */
  function initTariffCalculator() {
    var calc = document.querySelector('[data-tariff-calc]');
    if (!calc) return;

    var modalidadEl = calc.querySelector('#calc-modalidad');
    var hermanosEl = calc.querySelector('#calc-hermanos');
    var trimestralEl = calc.querySelector('#calc-trimestral');
    var totalEl = calc.querySelector('[data-calc-total]');
    var breakdownEl = calc.querySelector('[data-calc-breakdown]');

    var prices = {
      aprende: { price: 120, unit: '€/mes', label: 'KIMU Aprende (refuerzo escolar en grupo)', monthly: true },
      estudia: { price: 45, unit: '€/sesión', label: 'KIMU Estudia (técnicas de estudio individual)', monthly: false },
      confia: { price: 65, unit: '€/sesión', label: 'KIMU Confía (acompañamiento psicológico)', monthly: false },
      valoracion: { price: 90, unit: '€', label: 'Valoración psicopedagógica inicial', monthly: false }
    };

    function updateCalc() {
      var key = modalidadEl.value;
      var item = prices[key] || prices.aprende;
      var hermanos = parseInt(hermanosEl.value, 10) || 1;
      var trimestral = trimestralEl.checked && item.monthly;

      var base = item.price * hermanos;
      var discountNotes = ['Matrícula gratuita'];

      if (hermanos > 1) {
        // 10 % de descuento para hermanos
        base = base * 0.9;
        discountNotes.push('10 % descuento por hermanos aplicado');
      }

      if (trimestral) {
        base = base * 0.95;
        discountNotes.push('5 % descuento por contratación trimestral anticipada');
      }

      var formatted = Number.isInteger(base) ? String(base) : base.toFixed(2).replace('.', ',');

      if (totalEl) {
        totalEl.textContent = formatted + ' ' + item.unit;
      }

      if (breakdownEl) {
        var extra = trimestral ? ' · Pago trimestral estimado: ' + (base * 3).toFixed(2).replace('.', ',') + ' €' : '';
        breakdownEl.textContent = item.label + ' (' + hermanos + (hermanos === 1 ? ' alumno' : ' hermanos') + ') · ' + discountNotes.join(' · ') + extra;
      }
    }

    modalidadEl.addEventListener('change', updateCalc);
    hermanosEl.addEventListener('change', updateCalc);
    trimestralEl.addEventListener('change', updateCalc);
    updateCalc();
  }

  /* ---------- Formulario demostrativo: Copiar solicitud (contacto.html) ---------- */
  function initCopyRequestForm() {
    var form = document.querySelector('[data-copy-form]');
    if (!form) return;

    var feedback = form.querySelector('[data-form-feedback]');
    var previewBox = document.querySelector('[data-copy-preview]');
    var previewText = document.querySelector('[data-copy-text]');

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var nombre = (form.querySelector('#tutor-nombre').value || '').trim();
      var correo = (form.querySelector('#tutor-correo').value || '').trim();
      var edad = (form.querySelector('#alumno-edad').value || '').trim();
      var servicioSelect = form.querySelector('#servicio-interes');
      var servicio = servicioSelect.options[servicioSelect.selectedIndex].text;
      var mensaje = (form.querySelector('#necesidad-mensaje').value || '').trim();

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!nombre || !emailPattern.test(correo)) {
        feedback.className = 'form-feedback is-error';
        feedback.textContent = 'Por favor, indica el nombre del padre, madre o tutor y un correo electrónico válido para preparar tu solicitud.';
        return;
      }

      var resumen = [
        'SOLICITUD DE INFORMACIÓN — KIMU (Aprender a tu manera)',
        'Para: info@kimuaprende.es',
        '--------------------------------------------------',
        'Nombre del padre, madre o tutor: ' + nombre,
        'Correo electrónico: ' + correo,
        'Edad del alumno: ' + (edad ? edad + ' años' : 'No especificada'),
        'Servicio que te interesa: ' + servicio,
        'Cuéntanos qué necesitas: ' + (mensaje || 'Solicito primera entrevista informativa gratuita de 20 minutos.')
      ].join('\n');

      if (previewBox && previewText) {
        previewText.textContent = resumen;
        previewBox.classList.add('is-visible');
      }

      copyTextToClipboard(resumen, function (copied) {
        feedback.className = 'form-feedback is-success';
        if (copied) {
          feedback.textContent = '¡Solicitud copiada al portapapeles! Ya puedes pegarla en tu correo y enviarla a info@kimuaprende.es. Recuerda que este es un formulario demostrativo y no transmite datos.';
        } else {
          feedback.textContent = 'Hemos generado tu solicitud justo debajo para que puedas copiarla manualmente y enviarla a info@kimuaprende.es.';
        }
      });
    });
  }

  function copyTextToClipboard(text, callback) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          callback(true);
        },
        function () {
          fallbackCopy(text, callback);
        }
      );
    } else {
      fallbackCopy(text, callback);
    }
  }

  function fallbackCopy(text, callback) {
    try {
      var temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.className = 'skip-link';
      document.body.appendChild(temp);
      temp.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(temp);
      callback(Boolean(ok));
    } catch (e) {
      callback(false);
    }
  }
})();
