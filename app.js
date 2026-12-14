(function () {
  'use strict';

  var APPLIANCES = {
    microwave: { label: 'Microwave', icon: 'bi-lightning-charge-fill' },
    fridge: { label: 'Mini fridge', icon: 'bi-snow' },
    kettle: { label: 'Electric kettle', icon: 'bi-cup-hot' },
    toaster: { label: 'Toaster', icon: 'bi-fire' }
  };

  var STORES = [
    { id: 'fridge', label: 'Fridge', icon: 'bi-snow' },
    { id: 'freezer', label: 'Freezer', icon: 'bi-snow2' },
    { id: 'pantry', label: 'Pantry', icon: 'bi-box-seam' }
  ];

  var DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  var SLOTS = ['breakfast', 'lunch', 'dinner'];

  function ing(name, store) {
    return { name: name, store: store };
  }

  var MEALS = [
    { id: 'mug-omelet', name: 'Mug omelet', minutes: 3, needs: ['microwave'],
      ingredients: [ing('eggs', 'fridge'), ing('shredded cheese', 'fridge'), ing('spinach', 'fridge')] },
    { id: 'overnight-oats', name: 'Overnight oats', minutes: 5, needs: ['fridge'],
      ingredients: [ing('rolled oats', 'pantry'), ing('milk', 'fridge'), ing('peanut butter', 'pantry'), ing('bananas', 'pantry')] },
    { id: 'quesadilla', name: 'Microwave quesadilla', minutes: 3, needs: ['microwave'],
      ingredients: [ing('tortillas', 'pantry'), ing('shredded cheese', 'fridge'), ing('canned black beans', 'pantry')] },
    { id: 'baked-potato', name: 'Loaded baked potato', minutes: 8, needs: ['microwave'],
      ingredients: [ing('potatoes', 'pantry'), ing('shredded cheese', 'fridge'), ing('frozen broccoli', 'freezer')] },
    { id: 'ramen', name: 'Upgraded ramen', minutes: 5, needs: ['kettle'],
      ingredients: [ing('instant ramen', 'pantry'), ing('frozen corn', 'freezer'), ing('soy sauce', 'pantry')] },
    { id: 'pb-toast', name: 'Peanut butter banana toast', minutes: 3, needs: ['toaster'],
      ingredients: [ing('bread', 'pantry'), ing('peanut butter', 'pantry'), ing('bananas', 'pantry')] },
    { id: 'rice-bowl', name: 'Rice and veggie bowl', minutes: 6, needs: ['microwave'],
      ingredients: [ing('microwave rice pouch', 'pantry'), ing('frozen stir fry veggies', 'freezer'), ing('soy sauce', 'pantry')] },
    { id: 'parfait', name: 'Yogurt parfait', minutes: 2, needs: ['fridge'],
      ingredients: [ing('greek yogurt', 'fridge'), ing('granola', 'pantry'), ing('berries', 'fridge')] },
    { id: 'mac-mug', name: 'Mac in a mug', minutes: 4, needs: ['microwave'],
      ingredients: [ing('elbow macaroni', 'pantry'), ing('milk', 'fridge'), ing('shredded cheese', 'fridge')] },
    { id: 'couscous', name: 'Chickpea couscous', minutes: 10, needs: ['kettle'],
      ingredients: [ing('couscous', 'pantry'), ing('canned chickpeas', 'pantry'), ing('cucumber', 'fridge')] }
  ];

  // state: a few starter meals so the grocery list is not empty on first load
  var week = {
    'monday-breakfast': 'mug-omelet',
    'monday-dinner': 'baked-potato',
    'tuesday-breakfast': 'overnight-oats'
  };
  var extras = [];
  var checked = {};
  var currentMealId = null;

  // helpers
  function $(id) {
    return document.getElementById(id);
  }

  function cap(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function findMeal(id) {
    return MEALS.filter(function (m) { return m.id === id; })[0];
  }

  function el(tag, props, kids) {
    var node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (key) {
      if (key === 'text') {
        node.textContent = props[key];
      } else if (key === 'class') {
        node.className = props[key];
      } else {
        node.setAttribute(key, props[key]);
      }
    });
    (kids || []).forEach(function (kid) { node.appendChild(kid); });
    return node;
  }

  function icon(name) {
    return el('i', { 'class': 'bi ' + name, 'aria-hidden': 'true' });
  }

  function announce(message) {
    $('status').textContent = message;
  }

  function selectedAppliances() {
    return Array.prototype.slice
      .call(document.querySelectorAll('.btn-check:checked'))
      .map(function (box) { return box.value; });
  }

  // step 2: meals that fit
  function renderMeals() {
    var have = selectedAppliances();
    var grid = $('meal-grid');
    var count = $('meal-count');
    grid.textContent = '';

    if (have.length === 0) {
      count.textContent = 'Pick at least one appliance above to see meals.';
      return;
    }

    var fits = MEALS.filter(function (meal) {
      return meal.needs.every(function (need) { return have.indexOf(need) > -1; });
    });

    count.textContent = fits.length + (fits.length === 1 ? ' meal fits' : ' meals fit') + ' your kitchen.';

    fits.forEach(function (meal) {
      var needTags = meal.needs.map(function (need) {
        return el('span', { 'class': 'need-tag' }, [
          icon(APPLIANCES[need].icon),
          document.createTextNode(APPLIANCES[need].label)
        ]);
      });

      var card = el('article', { 'class': 'card meal-card h-100' }, [
        el('div', { 'class': 'card-body d-flex flex-column' }, [
          el('div', { 'class': 'd-flex justify-content-between align-items-start gap-2 mb-3' }, [
            el('h3', { 'class': 'h5 card-title mb-0', text: meal.name }),
            el('span', { 'class': 'badge time-badge', text: meal.minutes + ' min' })
          ]),
          el('div', { 'class': 'd-flex flex-wrap gap-2 mb-3' }, needTags),
          el('p', {
            'class': 'meal-ingredients',
            text: meal.ingredients.map(function (i) { return i.name; }).join(', ')
          }),
          el('button', {
            'class': 'btn btn-outline-primary mt-auto',
            type: 'button',
            'data-meal': meal.id,
            'aria-label': 'Add ' + meal.name + ' to your week'
          }, [document.createTextNode('Add to week')])
        ])
      ]);

      grid.appendChild(el('div', { 'class': 'col' }, [card]));
    });
  }

  // step 3: week table
  function renderWeek() {
    DAYS.forEach(function (day) {
      SLOTS.forEach(function (slot) {
        var key = day + '-' + slot;
        var cell = $('cell-' + key);
        var meal = week[key] ? findMeal(week[key]) : null;
        cell.textContent = '';

        if (!meal) {
          cell.appendChild(el('span', { 'class': 'not-planned', text: 'Not planned' }));
          return;
        }

        cell.appendChild(el('div', { 'class': 'cell-content' }, [
          el('span', { text: meal.name }),
          el('button', {
            'class': 'remove-btn',
            type: 'button',
            'data-key': key,
            'aria-label': 'Remove ' + meal.name + ' from ' + cap(day) + ' ' + slot
          }, [icon('bi-x-lg')])
        ]));
      });
    });
  }

  // step 4: grocery list grouped by storage
  function groceryItems() {
    var map = {};

    Object.keys(week).forEach(function (key) {
      findMeal(week[key]).ingredients.forEach(function (item) {
        var id = item.store + '|' + item.name;
        if (!map[id]) {
          map[id] = { id: id, name: item.name, store: item.store, count: 0 };
        }
        map[id].count += 1;
      });
    });

    extras.forEach(function (item) {
      var id = item.store + '|' + item.name.toLowerCase();
      if (!map[id]) {
        map[id] = { id: id, name: item.name, store: item.store, count: 0 };
      }
    });

    return Object.keys(map).map(function (id) { return map[id]; });
  }

  function renderGrocery() {
    var container = $('grocery-groups');
    var items = groceryItems();
    container.textContent = '';

    if (items.length === 0) {
      container.appendChild(el('div', { 'class': 'col-12' }, [
        el('p', {
          'class': 'empty-note',
          text: 'Your list is empty. Add a meal to your week and its groceries show up here, sorted by where they go.'
        })
      ]));
      return;
    }

    STORES.forEach(function (store) {
      var inStore = items
        .filter(function (item) { return item.store === store.id; })
        .sort(function (a, b) { return a.name.localeCompare(b.name); });

      if (inStore.length === 0) {
        return;
      }

      var titleId = 'store-' + store.id;
      var rows = inStore.map(function (item) {
        var box = el('input', {
          'class': 'form-check-input grocery-check m-0',
          type: 'checkbox',
          'data-item': item.id
        });
        if (checked[item.id]) {
          box.checked = true;
        }

        var kids = [box, el('span', { text: cap(item.name) })];
        if (item.count > 1) {
          kids.push(el('span', { 'class': 'item-note', text: 'for ' + item.count + ' meals' }));
        }
        return el('label', { 'class': 'list-group-item d-flex align-items-center gap-3 py-3' }, kids);
      });

      var card = el('div', { 'class': 'card h-100' }, [
        el('div', { 'class': 'card-body', role: 'group', 'aria-labelledby': titleId }, [
          el('h3', { 'class': 'h5 store-title', id: titleId }, [
            icon(store.icon),
            el('span', { text: store.label }),
            el('span', { 'class': 'badge store-count', text: String(inStore.length) })
          ]),
          el('div', { 'class': 'list-group' }, rows)
        ])
      ]);

      container.appendChild(el('div', { 'class': 'col-md-6 col-lg-4' }, [card]));
    });
  }

  // events
  document.querySelectorAll('.btn-check').forEach(function (box) {
    box.addEventListener('change', renderMeals);
  });

  var addModal = new bootstrap.Modal($('addModal'));

  $('meal-grid').addEventListener('click', function (event) {
    var button = event.target.closest('button[data-meal]');
    if (!button) {
      return;
    }
    currentMealId = button.getAttribute('data-meal');
    $('modal-meal-name').textContent = findMeal(currentMealId).name;
    addModal.show();
  });

  $('add-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var day = $('modal-day').value;
    var slot = $('modal-slot').value;
    week[day + '-' + slot] = currentMealId;
    renderWeek();
    renderGrocery();
    addModal.hide();
    announce('Added ' + findMeal(currentMealId).name + ' to ' + cap(day) + ' ' + slot + '.');
  });

  $('week-table').addEventListener('click', function (event) {
    var button = event.target.closest('button[data-key]');
    if (!button) {
      return;
    }
    var key = button.getAttribute('data-key');
    var name = findMeal(week[key]).name;
    delete week[key];
    renderWeek();
    renderGrocery();
    announce('Removed ' + name + '.');
  });

  $('grocery-groups').addEventListener('change', function (event) {
    var box = event.target.closest('input[data-item]');
    if (box) {
      checked[box.getAttribute('data-item')] = box.checked;
    }
  });

  $('add-item-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var input = $('new-item');
    var name = input.value.trim();
    if (!name) {
      return;
    }
    extras.push({ name: name, store: $('new-item-store').value });
    renderGrocery();
    announce('Added ' + name + ' to your grocery list.');
    input.value = '';
    input.focus();
  });

  // first paint
  renderMeals();
  renderWeek();
  renderGrocery();
})();