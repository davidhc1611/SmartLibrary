# SmartLibrary

Sistema de biblioteca universitaria con frontend React, API Spring Boot, MySQL, MongoDB y Docker Compose.

## Inicio rápido con Docker Desktop

Abre una terminal en la carpeta raíz del proyecto y ejecuta:

```bash
docker compose up --build -d
```

Espera a que los servicios estén activos. Puedes comprobarlo con:

```bash
docker compose ps
```

Abre la aplicación:

- Web: http://localhost:5173
- API / Swagger: http://localhost:8081/swagger-ui.html
- Bandeja local de correo OTP (Mailpit): http://localhost:8025

### Sitio público en GitHub Pages

El frontend se publica automáticamente al hacer push de cambios en `main` a https://davidhc1611.github.io/SmartLibrary/. GitHub Pages aloja los archivos estáticos de React; no ejecuta el backend Spring Boot ni las bases de datos. Para habilitar inicio de sesión, catálogo dinámico, préstamos y correo, primero despliega el backend y configura la variable de repositorio `VITE_API_URL` con su URL HTTPS. En GitHub, entra a **Settings → Pages** y selecciona **GitHub Actions** como origen de publicación.

## Crear una cuenta de usuario e iniciar sesión

1. En la web, pulsa **Crear cuenta** o abre http://localhost:5173/registro.
2. Completa el formulario. El registro público crea una cuenta con rol `USER`.
3. Abre Mailpit en http://localhost:8025, entra al mensaje de verificación de SmartLibrary y copia el código de seis dígitos. El código vence en 10 minutos.
4. Ingresa el código en la pantalla de verificación.
5. Abre **Iniciar sesión** en http://localhost:5173/login e ingresa tu usuario o correo y contraseña.
6. Si activaste OTP en **Mi Perfil**, también tendrás que ingresar el segundo código que aparece en Mailpit.

**Importante:** al iniciar el proyecto con Docker, los mensajes OTP se guardan en Mailpit; no se envían a Gmail, Outlook ni al correo escrito en el registro. Para verlos, abre http://localhost:8025 en tu navegador, busca el mensaje más reciente de SmartLibrary y copia el código de seis dígitos. Si no aparece, vuelve a `/verify`, pulsa **Reenviar código** y actualiza Mailpit. Cada código expira a los 10 minutos.

### Recibir OTP en un correo real

Para enviar códigos a un correo real, configura un proveedor SMTP en el archivo `.env` de la raíz y reinicia el backend. Un correo empresarial puede servir si su proveedor permite SMTP con usuario y contraseña, o si se adapta el backend al método de autenticación que requiera.

Para Outlook.com, Microsoft publica `smtp-mail.outlook.com`, puerto `587`, STARTTLS y autenticación OAuth2/Modern Auth. Este proyecto configura SMTP con usuario y contraseña, así que no puede autenticarse con Outlook.com si la cuenta exige OAuth2. Para Microsoft 365 de trabajo/escuela, SMTP AUTH debe estar habilitado para el buzón y la organización; Microsoft documenta `smtp.office365.com:587` con STARTTLS. Confirma qué tipo de cuenta tienes antes de configurar SMTP. [Configuración Outlook.com](https://support.microsoft.com/en-us/outlook/pop-imap-and-smtp-settings-for-outlook-com) · [SMTP AUTH Microsoft 365](https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/authenticated-client-smtp-submission).

El bloque de ejemplo siguiente es para Gmail; no sirve para Outlook:

```dotenv
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=tu-correo@gmail.com
MAIL_PASSWORD=tu-contrasena-de-aplicacion
MAIL_FROM=tu-correo@gmail.com
MAIL_SMTP_AUTH=true
MAIL_SMTP_STARTTLS=true
MAIL_SMTP_SSL_ENABLE=false
```

Después reconstruye el backend y revisa que arranque sin errores. La cuenta remitente y su contraseña SMTP se configuran en `.env`; nunca pegues secretos en el código ni los subas a GitHub:

```bash
docker compose up -d --build backend
docker compose logs -f backend
```

Los códigos nuevos llegarán al correo configurado. Para una cuenta que ya se registró, abre `/verify` y pulsa **Reenviar código**. Nunca subas `.env` a GitHub ni compartas la contraseña de aplicación.

## Iniciar sesión como administrador

El registro público no crea administradores y el proyecto no incluye una contraseña de administrador predeterminada. Si ya existe una cuenta `ADMIN` en tu base de datos, entra en http://localhost:5173/login con las credenciales de esa cuenta.

Para habilitar una cuenta en una base local nueva:

1. Regístrate y verifica primero tu cuenta con los pasos anteriores.
2. Desde la raíz del proyecto, cambia el rol de esa cuenta a `ADMIN` usando el nombre de usuario que registraste:

```bash
docker compose exec mysql mysql -uroot -proot -D smartlibrary_auth -e "UPDATE users SET role='ADMIN' WHERE username='tu_usuario';"
```

3. Cierra sesión si ya estabas dentro, vuelve a iniciar sesión y abre el panel Admin.

El comando usa la contraseña local predeterminada `root`. Si la cambiaste en `.env`, sustituye `root` por el valor de `MYSQL_ROOT_PASSWORD`. No compartas ni publiques contraseñas reales.

## Funciones de cuenta

Desde **Mi Perfil**, un usuario puede cambiar su foto (se reduce a menos de 900 KB), nombre, nombre de usuario y teléfono; solicitar el cambio de correo confirmándolo por OTP; cambiar su contraseña; activar o desactivar OTP de inicio de sesión; y configurar avisos por correo. Los avisos de WhatsApp necesitan un proveedor externo. El sistema todavía no calcula multas monetarias.

## Comandos útiles

Ver servicios y estado:

```bash
docker compose ps
docker compose logs -f backend
```

Detener los servicios conservando los datos:

```bash
docker compose down
```

Borrar también los datos locales de MySQL y MongoDB:

```bash
docker compose down -v
```

## Configuración local

Los valores de desarrollo están en `docker-compose.yml`. Puedes crear un archivo `.env` desde `.env.example` para personalizar puertos, contraseña de MySQL, JWT, zona horaria y URL del frontend. El `.env` local no se debe subir a GitHub.

## Ejecución manual (opcional)

### Backend en Windows CMD

Con MySQL, MongoDB y Mailpit levantados en Docker, detén el backend del contenedor para liberar el puerto 8081:

```bat
docker compose stop backend
cd auth-service\auth-service
set "DB_URL=jdbc:mysql://localhost:3307/smartlibrary_auth?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"
set "DB_USER=root"
set "DB_PASS=root"
set "MONGODB_URI=mongodb://localhost:27017/smartlibrary_books"
set "MAIL_HOST=localhost"
set "MAIL_PORT=1025"
set "FRONTEND_URL=http://localhost:5173"
set "JWT_SECRET=SmartLibraryLocalDevSecretKeyMustBeAtLeast32BytesLong"
mvnw.cmd spring-boot:run
```

El wrapper `mvnw.cmd` está dentro de `auth-service\auth-service`; no se ejecuta desde la raíz con `./mvnw` en CMD.

### Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

CORS permite solo el origen configurado en `FRONTEND_URL`.
