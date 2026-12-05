// Pagina simple para probar el canje desde el navegador.
// Muestra el codigo recibido y permite cambiarlo por el JWT.
function paginaResultado({ codigo, error }) {
  if (error) {
    return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><title>Resultado OAuth</title></head>
<body style="font-family: sans-serif; max-width: 640px; margin: 40px auto;">
  <h1>No se pudo iniciar sesion</h1>
  <p>El proveedor devolvio: <b>${escapar(error)}</b></p>
</body>
</html>`;
  }

  return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><title>Resultado OAuth</title></head>
<body style="font-family: sans-serif; max-width: 640px; margin: 40px auto;">
  <h1>Autenticacion correcta</h1>
  <p>Codigo de un solo uso recibido (vence en 5 minutos):</p>
  <pre style="background:#f2f2f2; padding:12px; overflow-wrap:anywhere;">${escapar(codigo || '')}</pre>
  <button id="canjear" style="padding:8px 16px;">Cambiar por token</button>
  <pre id="salida" style="background:#f2f2f2; padding:12px; overflow-wrap:anywhere;"></pre>

  <script>
    document.getElementById('canjear').addEventListener('click', async () => {
      const salida = document.getElementById('salida');
      salida.textContent = 'Consultando...';
      try {
        const respuesta = await fetch('/api/auth/oauth/canje', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ codigo: ${JSON.stringify(codigo || '')} })
        });
        const datos = await respuesta.json();
        salida.textContent = JSON.stringify(datos, null, 2);
      } catch (e) {
        salida.textContent = 'Error: ' + e.message;
      }
    });
  </script>
</body>
</html>`;
}

// Evita inyectar HTML con el codigo que llega por la URL.
function escapar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = paginaResultado;
