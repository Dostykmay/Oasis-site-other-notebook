/* Вкладки на странице «Наши услуги».
   Нажатие на вкладку показывает её блок и скрывает остальные. */
document.addEventListener('DOMContentLoaded', function () {
    var tabs = document.querySelectorAll('.services-tab');
    var panels = document.querySelectorAll('.services-panel');

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            tabs.forEach(function (t) {
                t.classList.remove('is-active');
                t.setAttribute('aria-selected', 'false');
            });
            panels.forEach(function (p) {
                p.classList.remove('is-active');
                p.hidden = true;
            });

            tab.classList.add('is-active');
            tab.setAttribute('aria-selected', 'true');

            var panel = document.getElementById(tab.getAttribute('aria-controls'));
            panel.classList.add('is-active');
            panel.hidden = false;
        });
    });
});