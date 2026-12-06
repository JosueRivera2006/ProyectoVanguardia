# Guía de instalación y ejecución

## 1. Configurar variables de entorno

Antes de levantar los contenedores, crear el archivo `.env` a partir del ejemplo:

```bash
mv .env.example .env
```

Este archivo contiene las variables de entorno necesarias para configurar y conectar los servicios del proyecto.

## 2. Levantar los contenedores

Ejecutar:

```bash
docker compose up -d
```

Esto iniciará los servicios definidos en `compose.yaml`, incluyendo el backend, frontend y la base de datos MySQL.

## 3. Crear las tablas de la base de datos

La primera vez que se levanta el proyecto, es necesario ejecutar:

```bash
docker compose exec backend npx prisma db push
```

**¿Por qué es necesario?**

Aunque Docker inicia el contenedor de MySQL y Prisma genera el cliente necesario para que el backend pueda comunicarse con la base de datos, esto no significa que las tablas ya existan.

El comando `prisma db push` lee el archivo `schema.prisma` y crea las tablas correspondientes en MySQL, haciendo que la estructura de la base de datos coincida con los modelos definidos en el proyecto.

**¿Cuándo es necesario ejecutarlo?**

- La primera vez que se clona y levanta el proyecto.
- Cuando se realizan cambios en `schema.prisma` (nuevas tablas, columnas, relaciones, etc.).
- Cuando se eliminan los volúmenes de Docker mediante `docker compose down -v`, ya que esto también elimina los datos de MySQL.

En el resto de ocasiones, basta con ejecutar `docker compose up -d`. Los datos de MySQL se conservan mediante un volumen de Docker, por lo que no es necesario volver a crear las tablas cada vez que se inicia el proyecto.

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
