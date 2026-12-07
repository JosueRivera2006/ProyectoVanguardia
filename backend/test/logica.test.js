import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.JWT_SECRET = 'secreto-de-pruebas';

const { firmarToken, verificarToken } = await import('../src/lib/jwt.js');
const { hashPassword, verificarPassword } = await import('../src/lib/password.js');
const { parsearFecha, parsearHora, minutosEntre, aFecha, aHora } = await import(
  '../src/lib/fechas.js'
);
const { calcularRacha, rachaVigente } = await import(
  '../src/services/gamificacion.service.js'
);
const { calcularPuntosSesion } = await import('../src/config/puntos.js');
const validar = await import('../src/lib/validar.js');

const dia = (texto) => parsearFecha(texto);

test('JWT: firma y verifica, y rechaza manipulados o expirados', () => {
  const token = firmarToken({ sub: '7', rol: 'estudiante' });
  const payload = verificarToken(token);
  assert.equal(payload.sub, '7');
  assert.equal(payload.rol, 'estudiante');

  const [cabecera, cuerpo, firma] = token.split('.');
  const otroCuerpo = Buffer.from(
    JSON.stringify({ sub: '1', rol: 'admin', exp: 9999999999 })
  ).toString('base64url');
  assert.equal(verificarToken(`${cabecera}.${otroCuerpo}.${firma}`), null);
  assert.equal(verificarToken(`${cabecera}.${cuerpo}.firmafalsa`), null);
  assert.equal(verificarToken('no.es.token'), null);
  assert.equal(verificarToken(undefined), null);

  assert.equal(verificarToken(firmarToken({ sub: '7' }, -10)), null);
});

test('Contraseñas: hash verificable y distinto en cada llamada', async () => {
  const hash = await hashPassword('clave-segura-1');
  assert.ok(await verificarPassword('clave-segura-1', hash));
  assert.equal(await verificarPassword('otra-clave', hash), false);
  assert.notEqual(hash, await hashPassword('clave-segura-1'));
  assert.equal(await verificarPassword('x', 'formato-invalido'), false);
});

test('Fechas y horas: parseo estricto y formato de salida', () => {
  assert.equal(aFecha(parsearFecha('2026-12-06')), '2026-12-06');
  assert.equal(parsearFecha('2026-02-30'), null);
  assert.equal(parsearFecha('06/12/2026'), null);

  assert.equal(aHora(parsearHora('19:05')), '19:05:00');
  assert.equal(parsearHora('24:00'), null);
  assert.equal(minutosEntre(parsearHora('19:00'), parsearHora('20:30')), 90);
});

test('Puntos de sesión: 1 punto cada 2 minutos', () => {
  assert.equal(calcularPuntosSesion(60), 30);
  assert.equal(calcularPuntosSesion(90), 45);
  assert.equal(calcularPuntosSesion(40), 20);
});

test('Racha: primera sesión, días consecutivos, mismo día, hueco y sesión pasada', () => {
  const base = { rachaActual: 0, rachaMax: 0, ultimaFechaEstudio: null };

  const primera = calcularRacha(base, dia('2026-12-01'));
  assert.deepEqual(
    { a: primera.rachaActual, m: primera.rachaMax },
    { a: 1, m: 1 }
  );

  const consecutiva = calcularRacha(
    { rachaActual: 4, rachaMax: 9, ultimaFechaEstudio: dia('2026-12-01') },
    dia('2026-12-02')
  );
  assert.equal(consecutiva.rachaActual, 5);
  assert.equal(consecutiva.rachaMax, 9);

  const supera = calcularRacha(
    { rachaActual: 9, rachaMax: 9, ultimaFechaEstudio: dia('2026-12-01') },
    dia('2026-12-02')
  );
  assert.equal(supera.rachaMax, 10);

  // Mismo día o sesión anterior a la última: no cambia nada.
  const estado = { rachaActual: 4, rachaMax: 9, ultimaFechaEstudio: dia('2026-12-04') };
  assert.deepEqual(calcularRacha(estado, dia('2026-12-04')), {});
  assert.deepEqual(calcularRacha(estado, dia('2026-12-02')), {});

  const hueco = calcularRacha(estado, dia('2026-12-07'));
  assert.equal(hueco.rachaActual, 1);
  assert.equal(hueco.rachaMax, 9);
});

test('Racha vigente: vale 0 si pasó más de un día sin estudiar', () => {
  const ayer = new Date();
  ayer.setDate(ayer.getDate() - 1);
  const haceCinco = new Date();
  haceCinco.setDate(haceCinco.getDate() - 5);
  const aUtc = (d) =>
    new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));

  assert.equal(rachaVigente({ rachaActual: 6, ultimaFechaEstudio: aUtc(ayer) }), 6);
  assert.equal(rachaVigente({ rachaActual: 6, ultimaFechaEstudio: aUtc(haceCinco) }), 0);
  assert.equal(rachaVigente({ rachaActual: 0, ultimaFechaEstudio: null }), 0);
});

test('Validadores: requeridos, nulos, rangos y formatos', () => {
  const { texto, entero, numero, opcion, correo, idDeTexto, sinUndefined } = validar;

  assert.equal(texto('  hola ', 'campo', { requerido: true }), 'hola');
  assert.equal(texto(undefined, 'campo'), undefined);
  assert.equal(texto('   ', 'campo', { nulo: true }), null);
  assert.throws(() => texto(undefined, 'campo', { requerido: true }), /requerido/);
  assert.throws(() => texto('x'.repeat(11), 'campo', { max: 10 }), /superar/);
  assert.throws(() => texto(5, 'campo'), /texto/);

  assert.equal(entero(3, 'n', { min: 1 }), 3);
  assert.throws(() => entero(1.5, 'n'), /entero/);
  assert.throws(() => entero('3', 'n'), /entero/);
  assert.throws(() => entero(0, 'n', { min: 1 }), /mayor/);

  assert.equal(numero(0.5, 'n', { min: 0, max: 1 }), 0.5);
  assert.throws(() => numero(Infinity, 'n'), /número/);

  assert.equal(opcion('alta', 'p', ['baja', 'alta']), 'alta');
  assert.throws(() => opcion('x', 'p', ['baja', 'alta']), /uno de/);

  assert.equal(correo('Ana@Correo.COM'), 'ana@correo.com');
  assert.throws(() => correo('no-es-correo'), /correo válido/);

  assert.equal(idDeTexto('12', 'id'), 12);
  for (const malo of ['0', '-1', 'abc', '1.5', '']) {
    assert.throws(() => idDeTexto(malo, 'id'), /inválido/);
  }

  assert.deepEqual(sinUndefined({ a: 1, b: undefined, c: null }), { a: 1, c: null });
});