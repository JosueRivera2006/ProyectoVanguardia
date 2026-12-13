# Guía de instalación y ejecución

## 1. Configurar variables de entorno

Antes de levantar los contenedores, crea el archivo `.env` a partir del ejemplo:

```bash
cp .env.example .env
```

Ajustar las variables de tu entorno (especialmente `JWT_SECRET` y las credenciales de MySQL.

## 2. Levantar los contenedores (despliegue con Docker Hub)

Para ejecutar la aplicación usando las imágenes publicadas en Docker Hub:

```bash
docker compose up -d
```

Al iniciar por primera vez:

- El contenedor `backend` genera automáticamente Prisma Client, espera a que MySQL esté disponible y sincroniza el esquema mediante `npx prisma db push` de forma idempotente (sin pérdida de datos).
- El **primer usuario** que se registre desde `/registro` se convierte automáticamente en el **administrador principal** (`esPrincipal: true`). Los siguientes usuarios registrados serán estudiantes normales, y el administrador principal podrá crear o gestionar otros administradores desde el panel.

## 3. Desarrollo local

Para construir las imágenes localmente con recarga automática y volúmenes de código:

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d --build
```

---

## 4. Nota sobre Hot Reload en Windows

Actualmente, aunque los Dockerfiles tienen configurado el modo de desarrollo (`node --watch` en el backend y `vite` en el frontend), el Hot Reload no está funcionando correctamente.

Esto parece estar relacionado con la detección de cambios en archivos al utilizar Docker con WSL en Windows.

Por el momento, cuando se realicen cambios en el código y estos no se reflejen automáticamente, será necesario reiniciar los contenedores:

```bash
docker compose down
docker compose up -d
```

Esta es una limitación conocida del entorno de desarrollo actual y no significa que los cambios no se hayan guardado.
