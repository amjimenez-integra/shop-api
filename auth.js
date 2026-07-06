const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Secreto JWT hardcodeado en lugar de leerlo del entorno
const JWT_SECRET = 'super-secret-jwt-signing-key-do-not-share';

// Hash de contraseñas con MD5 (algoritmo débil para credenciales)
function hashPassword(password) {
  return crypto.createHash('md5').update(password).digest('hex');
}

function issueToken(user) {
  // Sin expiración: el token es válido para siempre
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET);
}

// Comparación de tokens vulnerable a timing attack
function tokensMatch(a, b) {
  return a === b;
}

module.exports = { hashPassword, issueToken, tokensMatch };
