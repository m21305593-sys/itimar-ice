const WHATSAPP = '529615266690';
const MAX_ML = 1600; // Capacidad de la máquina

let state = {
  flavor: 'mango',
  size: '200',
  ml: 200,
  price: 23,
  studentPrice: 20,
  qty: 1,
  student: false,
  day: 'hoy',
  time: null
};

const flavorNames = {
  mango: 'Mango Chamoy',
  chicle: 'Chicle'
};

// Capacidad del día (se guarda en el navegador)
function getUsedMl() {
  const key = 'itimar_ml_' + new Date().toDateString();
  return parseInt(localStorage.getItem(key) || '0');
}

function addUsedMl(ml) {
  const key = 'itimar_ml_' + new Date().toDateString();
  const current = getUsedMl();
  localStorage.setItem(key, current + ml);
}

function remainingMl() {
  return Math.max(0, MAX_ML - getUsedMl());
}

function openOrder(preselect) {
  if (preselect && flavorNames[preselect]) {
    state.flavor = preselect;
    document.querySelectorAll('.flavor-opt').forEach(b => {
      b.classList.toggle('selected', b.dataset.flavor === preselect);
    });
  }
  document.getElementById('order-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
  updatePrice();
  updateCapacityInfo();
}

function closeOrder() {
  document.getElementById('order-modal').classList.remove('open');
  document.body.style.overflow = '';
}

function selectFlavor(btn) {
  document.querySelectorAll('.flavor-opt').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  state.flavor = btn.dataset.flavor;
}

function selectSize(btn) {
  document.querySelectorAll('.size-select .size-opt').forEach(b => {
    if (b.dataset.size) b.classList.remove('selected');
  });
  btn.classList.add('selected');
  state.size = btn.dataset.size;
  state.ml = parseInt(btn.dataset.ml);
  state.price = parseInt(btn.dataset.price);
  state.studentPrice = parseInt(btn.dataset.student);
  updatePrice();
}

function selectDay(btn) {
  document.querySelectorAll('[data-day]').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  state.day = btn.dataset.day;
}

function selectTime(btn) {
  document.querySelectorAll('[data-time]').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  state.time = btn.dataset.time;
}

function changeQty(d) {
  state.qty = Math.max(1, Math.min(10, state.qty + d));
  document.getElementById('qty-value').textContent = state.qty;
  document.getElementById('ml-warning').style.display = 'none';
  updatePrice();
}

function updatePrice() {
  const studentCheckbox = document.getElementById('is-student');
  // Si la casilla existe, toma su valor; si no existe, asume false sin dar error
  state.student = studentCheckbox ? studentCheckbox.checked : false;

  const unit = state.student ? state.studentPrice : state.price;
  const total = unit * state.qty;

  const totalElem = document.getElementById('order-total');
  if (totalElem) {
    totalElem.textContent = `$${total} MXN`;
  }

  updateCapacityInfo();
}
function updateCapacityInfo() {
  const rem = remainingMl();
  const info = document.getElementById('capacity-info');
  if (info) {
    info.textContent = `Quedan ${rem} ml de capacidad hoy`;
  }
}

function sendWhatsApp() {
  const name = document.getElementById('order-name').value.trim();
  if (name.length < 2) {
    alert('Por favor escribe tu nombre');
    return;
  }
  if (!state.time) {
    alert('Por favor selecciona la hora en la que vas a pasar');
    return;
  }

  const unit = state.student ? state.studentPrice : state.price;
  const total = unit * state.qty;
  const flavor = flavorNames[state.flavor];
  const dayText = state.day === 'hoy' ? 'Hoy' : 'Mañana';

  // 1. Enviar datos a Google Sheets (Nueva URL)
  const sheetData = {
    token: 'JjRrM2408$',   
    nombre: name,
    sabor: flavor,
    tamano: state.size + ' ml',
    cantidad: state.qty,
    dia: dayText,
    hora: state.time,
    total: '$' + total + ' MXN',
    estudiante: state.student ? 'Sí' : 'No'
  };

  fetch('https://script.google.com/macros/s/AKfycbzpN-ZZZbwGgJ1yu8MM8Zbqot9excFFK7QaE612AB1LU8noxiZbjRxSn1WVfA4_tUAB/exec', {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: JSON.stringify(sheetData)
  }).catch(function(error) {
    console.error('Error al enviar a Google Sheets:', error);
  });

  // 2. Registrar los ml consumidos
  addUsedMl(state.ml * state.qty);

  // 3. Crear mensaje y abrir WhatsApp
  const msg = encodeURIComponent(
`🧊 *ITIMAR ICE — NUEVO PEDIDO*

👤 Nombre: *${name}*
🍬 Sabor: *${flavor}*
📏 Tamaño: *${state.size} ml*
🔢 Cantidad: *${state.qty}*
📅 Día: *${dayText}*
🕐 Hora de recogida: *${state.time}*
💰 Total: *$${total} MXN*
${state.student ? '🎓 Precio estudiante: Sí' : ''}

_Pedido desde la web_`
  );

  window.open(`https://wa.me/${WHATSAPP}?text=${msg}`, '_blank');
  closeOrder();
}

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1) {
      e.preventDefault();
      document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});