
import { prisma } from '../lib/prisma.js';
import { HttpError, badRequest, notFound } from '../lib/errors.js';
import { cuerpo, entero, idDeTexto, opcion } from '../lib/validar.js';

const RESPUESTAS = ['aceptada', 'rechazada'];

const datosPublicos = {
  idEstudiante: true,
  nombre: true,
  totalPuntos: true,
};

// Convierte una solicitud al formato de la API, mostrando "al otro" estudiante.
function serializarAmistad(solicitud, idEstudiante) {
  const enviada = solicitud.idEstudiante1 === idEstudiante;

  return {
    idAmistad: solicitud.idAmistad,
    estado: solicitud.estado,
    direccion: enviada ? 'enviada' : 'recibida',
    amigo: enviada ? solicitud.receptor : solicitud.emisor,
  };
}

const incluirEstudiantes = {
  emisor: { select: datosPublicos },
  receptor: { select: datosPublicos },
};

export async function listarAmistades(req, res) {
  const solicitudes = await prisma.solicitudAmistad.findMany({
    where: {
      OR: [
        { idEstudiante1: req.idEstudiante },
        { idEstudiante2: req.idEstudiante },
      ],
    },
    include: incluirEstudiantes,
    orderBy: { idAmistad: 'desc' },
  });

  res.json(
    solicitudes.map((s) => serializarAmistad(s, req.idEstudiante))
  );
}


export async function enviarSolicitud(req, res) {
  const correo = cuerpo(req).correo;

  if (typeof correo !== 'string' || !correo.trim()) {
    throw badRequest('Debes proporcionar un correo electrónico');
  }

  const correoLimpio = correo.trim().toLowerCase();

  // Buscar al estudiante por correo electrónico.
  const amigo = await prisma.estudiante.findFirst({
    where: {
      correo: correoLimpio,
    },
    select: {
      idEstudiante: true,
      nombre: true,
    },
  });

  // Si no existe, responder con un 404.
  if (!amigo) {
    throw notFound('No se encontró ningún estudiante con ese correo electrónico');
  }

  const idAmigo = amigo.idEstudiante;

  // Evitar enviarse una solicitud a uno mismo.
  if (idAmigo === req.idEstudiante) {
    throw badRequest('No puedes enviarte una solicitud a ti mismo');
  }

  // Comprobar si ya existe una solicitud o amistad.
  const existente = await prisma.solicitudAmistad.findFirst({
    where: {
      OR: [
        {
          idEstudiante1: req.idEstudiante,
          idEstudiante2: idAmigo,
        },
        {
          idEstudiante1: idAmigo,
          idEstudiante2: req.idEstudiante,
        },
      ],
    },
    select: {
      idAmistad: true,
    },
  });

  if (existente) {
    throw new HttpError(409, 'La solicitud o amistad ya existe');
  }

  try {
    const solicitud = await prisma.solicitudAmistad.create({
      data: {
        idEstudiante1: req.idEstudiante,
        idEstudiante2: idAmigo,
      },
      include: incluirEstudiantes,
    });

    res.status(201).json(serializarAmistad(solicitud, req.idEstudiante));
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new HttpError(409, 'La solicitud o amistad ya existe');
    }

    throw error;
  }
}


// Solo quien recibió la solicitud puede aceptarla o rechazarla.
export async function responderSolicitud(req, res) {
  const idAmistad = idDeTexto(req.params.idAmistad, 'idAmistad');

  const estado = opcion(cuerpo(req).estado, 'estado', RESPUESTAS, {
    requerido: true,
  });

  const solicitud = await prisma.solicitudAmistad.findFirst({
    where: {
      idAmistad,
      idEstudiante2: req.idEstudiante,
    },
  });

  if (!solicitud) {
    throw notFound('Solicitud no encontrada');
  }

  if (solicitud.estado !== 'pendiente') {
    throw new HttpError(409, 'La solicitud ya fue respondida');
  }

  const actualizada = await prisma.solicitudAmistad.update({
    where: { idAmistad },
    data: { estado },
    include: incluirEstudiantes,
  });

  res.json(
    serializarAmistad(actualizada, req.idEstudiante)
  );
}
