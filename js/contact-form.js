/* =====================================================
   ФОРМА ЗАЯВКИ НА СТРАНИЦЕ «КОНТАКТЫ»
   Проверка полей, маска телефона, отправка в send.php
   ===================================================== */
(function () {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var phone = form.elements.phone;
    var topic = form.elements.topic;
    var button = form.querySelector('.form-submit');
    var status = form.querySelector('.form-status');
    var startedAt = Date.now();

    // 1. Тема из адреса страницы: contacts.html?topic=services#form
    var wanted = new URLSearchParams(location.search).get('topic');
    if (wanted) {
        for (var i = 0; i < topic.options.length; i++) {
            if (topic.options[i].value === wanted) topic.value = wanted;
        }
    }

    // 2. Маска телефона: +7 (900) 123-45-67
    function formatPhone(value) {
        var d = value.replace(/\D/g, '');
        if (!d) return '';
        if (d[0] === '8') d = '7' + d.slice(1);
        if (d[0] !== '7') d = '7' + d;
        d = d.slice(0, 11);
        var r = '+7';
        if (d.length > 1) r += ' (' + d.slice(1, 4);
        if (d.length >= 4) r += ')';
        if (d.length > 4) r += ' ' + d.slice(4, 7);
        if (d.length > 7) r += '-' + d.slice(7, 9);
        if (d.length > 9) r += '-' + d.slice(9, 11);
        return r;
    }

    phone.addEventListener('input', function (e) {
        // при стирании не мешаем пользователю
        if (e.inputType && e.inputType.indexOf('delete') === 0) return;
        phone.value = formatPhone(phone.value);
    });
    phone.addEventListener('blur', function () {
        phone.value = formatPhone(phone.value);
    });

    // 3. Проверка полей
    function setError(name, text) {
        var field = form.querySelector('[data-field="' + name + '"]');
        var box = form.querySelector('[data-error-for="' + name + '"]');
        if (field) field.classList.toggle('is-invalid', !!text);
        if (box) box.textContent = text || '';
    }

    function validate() {
        var ok = true;
        var name = form.elements.name.value.trim();
        var digits = phone.value.replace(/\D/g, '');
        var email = form.elements.email.value.trim();

        function check(fieldName, isBad, text) {
            setError(fieldName, isBad ? text : '');
            if (isBad) ok = false;
        }

        check('name', name.length < 2, 'Укажите имя');
        check('phone', digits.length !== 11, 'Укажите телефон полностью');
        check('email', email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Проверьте адрес почты');
        check('topic', !topic.value, 'Выберите тему обращения');
        check('consent', !form.elements.consent.checked, 'Без согласия мы не можем принять заявку');

        return ok;
    }

    // убираем ошибку, как только поле исправили
    form.addEventListener('input', function (e) {
        var field = e.target.closest('[data-field]');
        if (field && field.classList.contains('is-invalid')) {
            setError(field.getAttribute('data-field'), '');
        }
    });

    function showStatus(text, type) {
        status.textContent = text;
        status.className = 'form-status ' + (type ? 'is-' + type : '');
    }

    // 4. Отправка
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        showStatus('', '');

        if (!validate()) {
            var firstBad = form.querySelector('.is-invalid input, .is-invalid select');
            if (firstBad) firstBad.focus();
            return;
        }

        var data = new FormData(form);
        data.append('elapsed', String(Date.now() - startedAt));

        button.disabled = true;
        button.textContent = 'Отправляем…';

        fetch(form.action, { method: 'POST', body: data })
            .then(function (res) { return res.json(); })
            .then(function (res) {
                if (!res.ok) throw new Error(res.message || 'error');
                form.reset();
                showStatus('Спасибо! Заявка отправлена, мы свяжемся с вами.', 'success');
                if (window.ym) ym(113674999, 'reachGoal', 'form_sent');
            })
            .catch(function () {
                showStatus('Не удалось отправить заявку. Позвоните нам: +7 (473) 260-23-10.', 'error');
            })
            .then(function () {
                button.disabled = false;
                button.textContent = 'Отправить заявку';
            });
    });
})();