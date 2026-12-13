# Guía de instalación y ejecución

El proyecto puede ejecutarse de tres maneras: mediante **Docker Compose**, en un **entorno de desarrollo local** o utilizando **Kubernetes** a través de **Rancher Desktop**.

---

## 1. Ejecución con Docker Compose

### 1.1. Configurar variables de entorno

Antes de levantar los contenedores, se debe crear el archivo `.env` a partir del ejemplo:

```bash
cp .env.example .env

```

Se deben ajustar las variables según el entorno, especialmente `JWT_SECRET` y las credenciales de MySQL.

### 1.2. Levantar los contenedores

Para ejecutar la aplicación utilizando las imágenes publicadas en Docker Hub:

```bash
docker compose up -d
```

Al iniciar por primera vez:

- El contenedor backend genera automáticamente **Prisma Client**, espera a que MySQL esté disponible y sincroniza el esquema mediante `npx prisma db push` de forma idempotente.
- El primer usuario que se registre desde `/registro` se convierte automáticamente en el **administrador principal** (`esPrincipal: true`). Los siguientes usuarios serán estudiantes normales. El administrador principal podrá crear y gestionar otros administradores desde el panel.

---

## 2. Desarrollo local

Para construir las imágenes localmente con recarga automática y volúmenes de código, se debe ejecutar:

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d --build
```

### 2.1. Hot Reload en Windows

Actualmente, aunque los Dockerfiles tienen configurado el modo de desarrollo (`node --watch` para el backend y `vite` para el frontend), la detección automática de cambios (Hot Reload) puede no funcionar correctamente en determinados entornos Windows.

Este comportamiento parece estar relacionado con las limitaciones en la detección de cambios del sistema de archivos al trabajar con Docker Desktop y WSL2, especialmente cuando los archivos del proyecto se encuentran almacenados en el sistema de archivos de Windows y se montan dentro de los contenedores.

Como solución temporal, si los cambios realizados en el código no se reflejan automáticamente, será necesario reiniciar los contenedores:

```bash
docker compose down
docker compose up -d
```

Esta es una limitación conocida del entorno de desarrollo actual y no significa que los cambios no se hayan guardado.

---

## 3. Despliegue con Kubernetes (Rancher Desktop)

También es posible ejecutar la aplicaión utilizando Kubernetes mediante **Rancher Desktop**.

Para facilitar el proceso, se proporciona un manifiesto en `k8s/app.yaml` que contiene todos los recursos necesarios para desplegar la aplicación:

- **Namespace**: espacio de nombres donde se desplegarán los recursos.
- **ConfigMap**: variables de configuración generales.
- **Secret**: credenciales y claves privadas.
- **PersistentVolumeClaim**: almacenamiento persistente para MySQL.
- **Deployments**: contenedores de MySQL, backend y frontend.
- **Services**: comunicación entre los componentes y exposición del frontend.

### 3.1. Preparar el entorno

1. Instalar y abrir **Rancher Desktop** (`https://rancherdesktop.io/`).
2. Habilitar **Kubernetes** desde la configuración de Rancher Desktop.
3. Esperar a que Kubernetes termine de inicializarse.

### 3.2. Configurar variables y secretos

Antes de aplicar el manifiesto, se debe abrir `k8s/app.yaml` y localizar las secciones `ConfigMap` y `Secret`.

**ConfigMap (`vanguardia-config`)**

Contiene las variables de configuración generales:

```yaml
data:
  MYSQL_DATABASE: 'mydb'
  NODE_ENV: 'production'
  TZ: 'America/Tegucigalpa'
```

Se puede modificar `MYSQL_DATABASE` si se desea utilizar otro nombre para la base de datos.

**Secret (`vanguardia-secrets`)**

Contiene las credenciales y claves privadas:

```yaml
stringData:
  MYSQL_ROOT_PASSWORD: 'rootpassword'
  JWT_SECRET: 'cambiar-esto-por-un-secreto-largo'
```

Se deben reemplazar ambos valores antes de desplegar la aplicación:

- `MYSQL_ROOT_PASSWORD`: contraseña que utilizará MySQL.
- `JWT_SECRET`: clave secreta utilizada para firmar los tokens JWT. Debe ser una cadena aleatoria, larga y segura.

> **Importante:** los valores incluidos en el archivo son únicamente ejemplos. No deben utilizarse estas credenciales en un entorno real.

### 3.3. Aplicar el manifiesto desde Rancher Desktop

Una vez configurados los valores, se puede realizar el despliegue directamente desde la interfaz gráfica:

1. Abrir el **Dashboard** de Rancher Desktop.
2. Acceder a la sección de **Kubernetes**.
3. Localizar la opción para crear o importar recursos mediante YAML.
4. Abrir el archivo `k8s/app.yaml` y copiar todo su contenido.
5. Pegar el contenido completo en el editor YAML de Rancher Desktop.
6. Aplicar los manifiestos y esperar a que Kubernetes cree los recursos.

El archivo contiene múltiples recursos YAML separados mediante `---`, por lo que no es necesario crear individualmente cada `Deployment`, `Service`, `ConfigMap` o `Secret`.

### 3.4. Acceder a la aplicación

Una vez aplicados los manifiestos, Kubernetes comenzará a crear los contenedores y servicios.

El frontend está expuesto mediante un `Service` de tipo `LoadBalancer`, por lo que, en la configuración habitual de Rancher Desktop, la aplicación estará disponible desde el navegador en:

```text
http://localhost:5173
```

La primera inicialización puede tardar unos minutos mientras se descargan las imágenes y se prepara la base de datos.

Para verificar el despliegue, se puede consultar el estado de los recursos desde el **Dashboard de Kubernetes** de Rancher Desktop.

Se debe esperar a que los **Pods** estén en estado `Running` antes de utilizar la aplicación.
