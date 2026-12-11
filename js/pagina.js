// Formulario del botón de arrepentimiento.
(function () {
  var tienda = window.TIENDA;
  var C = window.Carrito;
  var form = document.getElementById('form-arrepentimiento');
  if (!form) return;
  var enviar = document.getElementById('enviar-arrepentimiento');
  var falta = document.getElementById('falta-arrepentimiento');

  // Si el cliente compró desde este navegador, sugerimos su nombre.
  try {
    var guardados = JSON.parse(localStorage.getItem('datos-pedido')) || {};
    if (guardados.nombre) form.nombre.value = guardados.nombre;
  } catch (e) {}

  function actualizar() {
    var d = {
      nombre: form.nombre.value,
      codigo: form.codigo.value,
      fecha: form.fecha.value ? form.fecha.value.split('-').reverse().join('/') : '',
      motivo: form.motivo.value
    };
    if (C.arrepentimientoCompleto(d)) {
      enviar.href = C.linkWhatsApp(tienda.whatsapp, C.mensajeArrepentimiento(tienda, d));
      enviar.classList.remove('apagado');
      enviar.removeAttribute('aria-disabled');
      falta.textContent = 'Se abre WhatsApp con la solicitud lista para enviar.';
    } else {
      enviar.removeAttribute('href');
      enviar.classList.add('apagado');
      enviar.setAttribute('aria-disabled', 'true');
      falta.textContent = 'Completá tu nombre para enviar la solicitud.';
    }
  }
  form.addEventListener('input', actualizar);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  actualizar();
})();
