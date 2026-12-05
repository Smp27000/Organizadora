// Controladores de autenticacion: reciben la peticion y delegan en el servicio.
const authServicio = require('../servicios/auth.servicio');

async function registro(req, res) {
  const resultado = await authServicio.registrar(req.body);
  res.status(201).json(resultado);
}

async function verificar(req, res) {
  const resultado = await authServicio.verificar(req.body);
  res.json(resultado);
}

async function reenviar(req, res) {
  const resultado = await authServicio.reenviar(req.body);
  res.json(resultado);
}

async function login(req, res) {
  const resultado = await authServicio.iniciarSesion(req.body);
  res.json(resultado);
}

function perfil(req, res) {
  res.json({ usuario: req.usuario });
}

module.exports = { registro, verificar, reenviar, login, perfil };
