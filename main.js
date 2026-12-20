// ==========================================================
// main.js — FavRecipe, ЛР4
// DOM, події, валідація форм, localStorage, UA/EN, тема
// Підключається до всіх сторінок: <script src="./js/main.js"></script>
// (перед ним підключено js/translations.js зі словником мов)
// ==========================================================

// ---------- 0. Змінні та допоміжні функції ----------

var currentLang = 'uk';   // поточна мова сайту
var fontSize = 16;        // поточний розмір шрифту (px)

// Список рецептів (потрібен для сторінки «Обране»)
var recipes = [
  { id: 'borshch',     page: 'recipe-borshch.html',     image: 'images/borshch.webp' },
  { id: 'plov',        page: 'recipe-plov.html',        image: 'images/plov.webp' },
  { id: 'manna-kasha', page: 'recipe-manna-kasha.html', image: 'images/manna-kasha.webp' }
];

// Повертає переклад за ключем для поточної мови
function t(key) {
  var dict = translations[currentLang];
  if (dict && dict[key] !== undefined) {
    return dict[key];
  }
  return key;
}

// Безпечне читання з localStorage (якщо сховище недоступне — повертаємо null)
function readStorage(name) {
  try {
    return localStorage.getItem(name);
  } catch (e) {
    return null;
  }
}

function writeStorage(name, value) {
  try {
    localStorage.setItem(name, value);
  } catch (e) {
    // сховище недоступне — нічого не робимо
  }
}


// ---------- 1. Робота з DOM: маніпуляція елементами ----------

// 1.1. Знаходимо всі елементи з класом .card і змінюємо їм стиль
function highlightCards() {
  var cards = document.querySelectorAll('.card');
  for (var i = 0; i < cards.length; i++) {
    cards[i].style.borderLeft = '6px solid #c58b4c';
  }
}

// 1.2. Додаємо новий елемент <p> у кінець <main>
function addNote() {
  var main = document.querySelector('main');
  var note = document.createElement('p');
  note.className = 'js-note';
  note.setAttribute('data-i18n', 'js.note');
  note.textContent = t('js.note');
  main.append(note);
}


// ---------- 2. Динамічна зміна контенту ----------

// 2.1. Поточна дата у футері
function showDate() {
  var dateBox = document.getElementById('current-date');
  if (!dateBox) {
    return;
  }
  var locale = 'uk-UA';
  if (currentLang === 'en') {
    locale = 'en-GB';
  }
  var options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  dateBox.textContent = new Date().toLocaleDateString(locale, options);
}

// 2.2. Кнопка «Показати більше» (акордеон)
function updateToggleButtons() {
  var buttons = document.querySelectorAll('.toggle-btn');
  for (var i = 0; i < buttons.length; i++) {
    if (buttons[i].getAttribute('aria-expanded') === 'true') {
      buttons[i].textContent = t('btn.less');
    } else {
      buttons[i].textContent = t('btn.more');
    }
  }
}

function setupAccordion() {
  var buttons = document.querySelectorAll('.toggle-btn');
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () {
      var block = document.getElementById(this.getAttribute('data-target'));
      if (block.hidden) {
        block.hidden = false;
        this.setAttribute('aria-expanded', 'true');
      } else {
        block.hidden = true;
        this.setAttribute('aria-expanded', 'false');
      }
      updateToggleButtons();
    });
  }
}


// ---------- 3. Події та обробники ----------

// 3.1. Кнопка «Змінити тему» (клік) + збереження теми в localStorage
function setupThemeButton() {
  var themeBtn = document.getElementById('theme-btn');
  if (!themeBtn) {
    return;
  }
  themeBtn.addEventListener('click', function () {
    var isDark = document.body.classList.toggle('dark-theme');
    if (isDark) {
      writeStorage('theme', 'dark');
    } else {
      writeStorage('theme', 'light');
    }
  });
}

function loadTheme() {
  if (readStorage('theme') === 'dark') {
    document.body.classList.add('dark-theme');
  }
}

// 3.2. Підсвітка меню при наведенні миші — через JS-клас (не через CSS :hover)
function setupMenuHighlight() {
  var links = document.querySelectorAll('.main-nav a');
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener('mouseover', function () {
      this.classList.add('nav-hover');
    });
    links[i].addEventListener('mouseout', function () {
      this.classList.remove('nav-hover');
    });
    // те саме для навігації з клавіатури
    links[i].addEventListener('focus', function () {
      this.classList.add('nav-hover');
    });
    links[i].addEventListener('blur', function () {
      this.classList.remove('nav-hover');
    });
  }
}

// 3.3. Клавіші ArrowUp / ArrowDown змінюють розмір шрифту
function changeFontSize(step) {
  fontSize = fontSize + step;
  if (fontSize > 24) {
    fontSize = 24;
  }
  if (fontSize < 12) {
    fontSize = 12;
  }
  document.documentElement.style.fontSize = fontSize + 'px';
  writeStorage('fontSize', fontSize);
}

function setupKeyboard() {
  document.addEventListener('keydown', function (event) {
    // у полях форми стрілки працюють як звичайно
    var tag = event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      changeFontSize(1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      changeFontSize(-1);
    }
  });
}

function loadFontSize() {
  var saved = parseInt(readStorage('fontSize'), 10);
  if (saved >= 12 && saved <= 24) {
    fontSize = saved;
    document.documentElement.style.fontSize = fontSize + 'px';
  }
}


// ---------- 4. Робота з формами та валідація ----------

// Перевірка одного поля. Повертає текст помилки або '' (якщо все гаразд)
function checkField(field) {
  var rule = field.getAttribute('data-rule');
  var value = field.value.trim();

  if (rule === 'name') {
    if (value.length < 3) {
      return t('err.name');
    }
  } else if (rule === 'email') {
    // має бути символ @ і домен (після крапки щонайменше 2 літери)
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(value)) {
      return t('err.email');
    }
  } else if (rule === 'message') {
    if (value.length < 10) {
      return t('err.message');
    }
  } else if (rule === 'password') {
    if (field.value.length < 6) {
      return t('err.password');
    }
  } else if (rule === 'password2') {
    var first = document.getElementById('password');
    if (field.value === '' || field.value !== first.value) {
      return t('err.password2');
    }
  } else if (rule === 'agree') {
    if (!field.checked) {
      return t('err.agree');
    }
  }
  return '';
}

// Показати помилку: червоне поле + текст помилки під ним
function showError(field, message) {
  var box = field.closest('.form-field');
  box.classList.add('has-error');
  field.setAttribute('aria-invalid', 'true');
  document.getElementById(field.id + '-error').textContent = message;
}

// Прибрати помилку
function clearError(field) {
  var box = field.closest('.form-field');
  box.classList.remove('has-error');
  field.removeAttribute('aria-invalid');
  document.getElementById(field.id + '-error').textContent = '';
}

// Перевірка всієї форми. true — помилок немає
function validateForm(form) {
  var fields = form.querySelectorAll('[data-rule]');
  var isValid = true;
  var firstBad = null;
  for (var i = 0; i < fields.length; i++) {
    var message = checkField(fields[i]);
    if (message !== '') {
      showError(fields[i], message);
      isValid = false;
      if (firstBad === null) {
        firstBad = fields[i];
      }
    } else {
      clearError(fields[i]);
    }
  }
  if (firstBad !== null) {
    firstBad.focus();
  }
  return isValid;
}

// Зчитуємо дані з усіх полів форми в об'єкт (паролі не показуємо)
function readFormData(form) {
  var data = {};
  for (var i = 0; i < form.elements.length; i++) {
    var el = form.elements[i];
    if (!el.name || el.type === 'submit' || el.type === 'reset' || el.type === 'button') {
      continue;
    }
    if (el.type === 'password') {
      data[el.name] = '********';
    } else if (el.type === 'checkbox') {
      data[el.name] = el.checked ? '✓' : '—';
    } else if (el.tagName === 'SELECT') {
      data[el.name] = el.options[el.selectedIndex].text;
    } else {
      data[el.name] = el.value.trim();
    }
  }
  return data;
}

// Вивід результату у блок повідомлень
function showResult(form, data) {
  var box = document.getElementById('form-result');
  box.textContent = '';
  box.className = 'form-result is-success';

  var title = document.createElement('p');
  title.className = 'success-text';
  title.textContent = t('form.ok');
  box.append(title);

  var subtitle = document.createElement('p');
  subtitle.textContent = t('form.data');
  box.append(subtitle);

  var list = document.createElement('ul');
  for (var key in data) {
    var label = form.querySelector('label[for="' + key + '"]');
    var item = document.createElement('li');
    var caption = key;
    if (label) {
      caption = label.textContent;
    }
    item.textContent = caption + ': ' + data[key];
    list.append(item);
  }
  box.append(list);
}

function clearResult() {
  var box = document.getElementById('form-result');
  if (box) {
    box.textContent = '';
    box.className = 'form-result';
  }
}

function setupForms() {
  var forms = document.querySelectorAll('.js-form');
  for (var i = 0; i < forms.length; i++) {
    var form = forms[i];

    // 4.1. Подія submit: забороняємо стандартну відправку
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearResult();

      // 4.2. Власна валідація
      if (!validateForm(this)) {
        return;
      }

      var data = readFormData(this);       // зчитали дані
      console.log('Дані форми:', data);    // вивели в консоль
      saveUserName(data.name);             // localStorage: ім'я користувача

      this.reset();                        // очистили форму
      var fields = this.querySelectorAll('[data-rule]');
      for (var j = 0; j < fields.length; j++) {
        clearError(fields[j]);
      }
      showResult(this, data);              // вивели в блок повідомлень
    });

    // перевірка поля, коли користувач із нього вийшов
    var fields = form.querySelectorAll('[data-rule]');
    for (var k = 0; k < fields.length; k++) {
      fields[k].addEventListener('blur', function () {
        var message = checkField(this);
        if (message !== '') {
          showError(this, message);
        } else {
          clearError(this);
        }
      });
      // помилка зникає, щойно користувач її виправив
      fields[k].addEventListener('input', function () {
        if (this.closest('.form-field').classList.contains('has-error') && checkField(this) === '') {
          clearError(this);
        }
      });
      fields[k].addEventListener('change', function () {
        if (this.type === 'checkbox' && checkField(this) === '') {
          clearError(this);
        }
      });
    }

    // кнопка «Очистити»
    form.addEventListener('reset', function () {
      clearResult();
      var all = this.querySelectorAll('[data-rule]');
      for (var m = 0; m < all.length; m++) {
        clearError(all[m]);
      }
    });
  }
}


// ---------- 5. LocalStorage (бонус) ----------

// 5.1. Ім'я користувача зберігається після успішної відправки форми
function saveUserName(name) {
  if (name) {
    writeStorage('userName', name);
    showGreeting();
  }
}

function showGreeting() {
  var box = document.getElementById('user-greeting');
  if (!box) {
    return;
  }
  var name = readStorage('userName');
  if (name) {
    box.textContent = t('greet') + ', ' + name + '!';
  } else {
    box.textContent = '';
  }
}

// 5.2. Обране: список id рецептів у localStorage
function getFavorites() {
  var raw = readStorage('favorites');
  if (!raw) {
    return [];
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function saveFavorites(list) {
  writeStorage('favorites', JSON.stringify(list));
}

function isFavorite(id) {
  return getFavorites().indexOf(id) !== -1;
}

function toggleFavorite(id) {
  var list = getFavorites();
  var index = list.indexOf(id);
  if (index === -1) {
    list.push(id);
  } else {
    list.splice(index, 1);
  }
  saveFavorites(list);
}

// Оновлює вигляд усіх кнопок «В обране»
function updateFavButtons() {
  var buttons = document.querySelectorAll('.fav-btn');
  for (var i = 0; i < buttons.length; i++) {
    var id = buttons[i].getAttribute('data-id');
    if (isFavorite(id)) {
      buttons[i].classList.add('is-active');
      buttons[i].setAttribute('aria-pressed', 'true');
      buttons[i].textContent = t('fav.in');
    } else {
      buttons[i].classList.remove('is-active');
      buttons[i].setAttribute('aria-pressed', 'false');
      buttons[i].textContent = t('fav.add');
    }
  }
}

// Малюємо картки на сторінці «Обране»
function renderFavorites() {
  var list = document.getElementById('favorites-list');
  if (!list) {
    return;
  }
  list.textContent = '';
  var ids = getFavorites();
  var shown = 0;

  for (var i = 0; i < recipes.length; i++) {
    var recipe = recipes[i];
    if (ids.indexOf(recipe.id) === -1) {
      continue;
    }
    shown++;

    var card = document.createElement('article');
    card.className = 'card recipe-card';

    var img = document.createElement('img');
    img.src = recipe.image;
    img.alt = t('recipe.' + recipe.id + '.alt');
    img.width = 800;
    img.height = 600;
    card.append(img);

    var body = document.createElement('div');
    body.className = 'card-body';

    var title = document.createElement('h3');
    var link = document.createElement('a');
    link.href = recipe.page;
    link.textContent = t('recipe.' + recipe.id + '.title');
    title.append(link);
    body.append(title);

    var meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = t('recipe.' + recipe.id + '.meta');
    body.append(meta);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-small fav-btn';
    btn.setAttribute('data-id', recipe.id);
    body.append(btn);

    card.append(body);
    list.append(card);
  }

  document.getElementById('favorites-empty').hidden = (shown > 0);
  updateFavButtons();
  highlightCards();
}

function setupFavorites() {
  // один обробник на весь документ (кнопки на «Обране» створюються скриптом)
  document.addEventListener('click', function (event) {
    var btn = event.target.closest('.fav-btn');
    if (!btn) {
      return;
    }
    toggleFavorite(btn.getAttribute('data-id'));
    if (document.getElementById('favorites-list')) {
      renderFavorites();
    } else {
      updateFavButtons();
    }
  });
}


// ---------- 6. Фільтр каталогу (сторінка «Рецепти») ----------

function filterRecipes() {
  var input = document.getElementById('q');
  var select = document.getElementById('category');
  var query = input.value.trim().toLowerCase();
  var category = select.value;
  var cards = document.querySelectorAll('#recipes-list .recipe-card');
  var shown = 0;

  for (var i = 0; i < cards.length; i++) {
    var title = cards[i].querySelector('h3').textContent.toLowerCase();
    var cardCategory = cards[i].getAttribute('data-category');
    var match = title.indexOf(query) !== -1 && (category === '' || category === cardCategory);
    cards[i].hidden = !match;
    if (match) {
      shown++;
    }
  }
  document.getElementById('no-results').hidden = (shown !== 0);
}

function setupFilter() {
  var form = document.getElementById('search-form');
  if (!form) {
    return;
  }
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    filterRecipes();
  });
  document.getElementById('q').addEventListener('input', filterRecipes);
  document.getElementById('category').addEventListener('change', filterRecipes);
}


// ---------- 7. Перемикач мови UA / EN ----------

function applyLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  var items = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < items.length; i++) {
    items[i].textContent = t(items[i].getAttribute('data-i18n'));
  }
  var placeholders = document.querySelectorAll('[data-i18n-ph]');
  for (var j = 0; j < placeholders.length; j++) {
    placeholders[j].placeholder = t(placeholders[j].getAttribute('data-i18n-ph'));
  }
  var images = document.querySelectorAll('[data-i18n-alt]');
  for (var k = 0; k < images.length; k++) {
    images[k].alt = t(images[k].getAttribute('data-i18n-alt'));
  }
  var labels = document.querySelectorAll('[data-i18n-aria]');
  for (var m = 0; m < labels.length; m++) {
    labels[m].setAttribute('aria-label', t(labels[m].getAttribute('data-i18n-aria')));
  }

  var langButtons = document.querySelectorAll('.lang-btn');
  for (var n = 0; n < langButtons.length; n++) {
    var active = langButtons[n].getAttribute('data-lang') === lang;
    langButtons[n].classList.toggle('active', active);
    langButtons[n].setAttribute('aria-pressed', active ? 'true' : 'false');
  }

  writeStorage('lang', lang);
  showDate();
  updateToggleButtons();
  updateFavButtons();
  renderFavorites();
  showGreeting();
  clearResult();
}

function setupLanguageSwitch() {
  var langButtons = document.querySelectorAll('.lang-btn');
  for (var i = 0; i < langButtons.length; i++) {
    langButtons[i].addEventListener('click', function () {
      applyLanguage(this.getAttribute('data-lang'));
    });
  }
}


// ---------- 8. Запуск після завантаження сторінки ----------

document.addEventListener('DOMContentLoaded', function () {
  loadTheme();
  loadFontSize();

  highlightCards();
  addNote();
  setupAccordion();
  setupThemeButton();
  setupMenuHighlight();
  setupKeyboard();
  setupForms();
  setupFavorites();
  setupFilter();
  setupLanguageSwitch();

  var savedLang = readStorage('lang');
  if (savedLang !== 'en') {
    savedLang = 'uk';
  }
  applyLanguage(savedLang);
});
