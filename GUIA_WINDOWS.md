�# Choc� Aprende IA + VoiceStudio | Instalaci�n en Windows

## 1. Herramientas
- Node.js 24 LTS (https://nodejs.org/en/download)
- Visual Studio Code (https://code.visualstudio.com/download)
- VoiceStudio Desktop para Windows: https://apps.microsoft.com/detail/9PDMFM4FG106
- Repositorio original: https://github.com/debpalash/VoiceStudio
- Versiones oficiales: https://github.com/debpalash/VoiceStudio/releases/latest

Recomendaci�n: Microsoft Store (paquete firmado). Los instaladores GitHub de Windows pueden no estar firmados. Verifica el editor y el origen; no desactives las protecciones de Windows. VoiceStudio descarga las dependencias/modelos al instalar o configurarlos. Su documentaci�n recomienda unos 10 GB de espacio libre inicial, seg�n los modelos. Usa CPU si tu PC no cuenta con GPU NVIDIA compatible; la s�ntesis puede ser lenta.

## 2. Abrir la plataforma web
Descomprime el ZIP. Abre la carpeta Choco_Aprende_IA en VS Code.
En una terminal CMD o PowerShell integrada:

```powershell
node --version
npm --version
npm.cmd ci
npm.cmd run dev
```

Abre http://127.0.0.1:3000 en Chrome o Edge. Sin VoiceStudio funciona con el contenido de demostraci�n y la s�ntesis del navegador. Para parar el servidor pulsa Ctrl+C.

## 3. Configurar la voz original de Benkos
Abre VoiceStudio Desktop. Completa su asistente de instalaci�n y descarga/activa OmniVoice si es compatible con tu equipo. En el espacio de dise�o de voz, usa espa�ol y crea un perfil original (no necesitas grabaciones de un ni�o real). Prueba una voz masculina, juvenil de tono medio-agudo, c�lida, expresiva, pronunciaci�n colombiana natural, ritmo conversacional. Guarda el perfil como Benkos. Los atributos exactos y los acentos disponibles dependen del modelo.

Mant�n VoiceStudio abierto. En otra terminal PowerShell:
```powershell
Invoke-RestMethod http://127.0.0.1:3900/health
Invoke-RestMethod http://127.0.0.1:3900/v1/models | ConvertTo-Json -Depth 6
Invoke-RestMethod http://127.0.0.1:3900/v1/audio/voices | ConvertTo-Json -Depth 8
```
Si tu versi�n usa otro puerto, reemplaza 3900 por el que indique la aplicaci�n. Anota el ID real del motor de s�ntesis y el ID del perfil Benkos (voice_id o id). Consulta http://127.0.0.1:3900/openapi.json para el contrato de la versi�n instalada.

## 4. Conectar ambos
En la ra�z del proyecto web, copia el archivo de ejemplo:

```powershell
Copy-Item .env.example .env.local
```

Abre .env.local desde VS Code y configura:
```dotenv
VOICESTUDIO_URL=http://127.0.0.1:3900
VOICESTUDIO_MODEL=omnivoice
VOICESTUDIO_VOICE_ID=REEMPLAZAR_POR_ID_REAL
VOICESTUDIO_API_KEY=
```
Verifica el ID del modelo en /v1/models, no supongas que est� instalado. Usa una clave solo si el backend la requiere. El adaptador permite dejarla vac�a exclusivamente para loopback. No uses NEXT_PUBLIC_ para secretos. No subas .env.local a GitHub.

Reinicia npm.cmd run dev. Abre la web y pulsa el bot�n de auriculares �Probar voz juvenil� o �Escuchar a Benkos�. El primer audio puede tardar; usa un modelo previamente cargado.

## 5. Comprobaciones
http://127.0.0.1:3000/api/voice muestra configured:true si est�n presentes las variables, no prueba que el motor est� operativo. Para comprobar la generaci�n real, con la web corriendo:

```powershell
$payload = @{text='�Hola! Ahora puedes escuchar mis respuestas.'} | ConvertTo-Json -Compress
Invoke-WebRequest -Uri http://127.0.0.1:3000/api/voice -Method Post -ContentType 'application/json; charset=utf-8' -Body ([System.Text.Encoding]::UTF8.GetBytes($payload)) -OutFile .\prueba-benkos.wav
```
Reproduce prueba-benkos.wav. La web indicar� �Voz VoiceStudio� si recibe y reproduce el WAV real; si falla, utiliza la voz del navegador. La boca sigue la energ�a y pausas del audio, no fonemas exactos.

Si /health no responde, confirma que Desktop est� abierto y el puerto sea correcto. Si la respuesta de s�ntesis falla, comprueba el motor instalado, el ID de voz y los permisos. El adaptador local espera hasta 120 segundos por la generaci�n. No se debe abrir el puerto 3900 a internet.

## 6. Desarrollo y publicaci�n
```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd start
```

Esta exportaci�n utiliza Node.js/Next.js convencional y no requiere el entorno Sites. Conserva el backend de demostraci�n: no conecta un modelo generativo de conversaci�n. VoiceStudio solo recibe textos educativos aprobados, no preguntas o audios de menores. Antes del piloto real, revisar licencias, privacidad infantil y contenido con docentes y comunidad. Para que los ni�os accedan desde sus celulares fuera de tu equipo, necesitar�s alojar tanto la aplicaci�n web como el motor de voz detr�s de un backend seguro y autenticado. La URL localhost nunca conecta al computador del desarrollador desde otro tel�fono. No publiques la interfaz de administraci�n ni la clave.

Documentaci�n oficial:
- https://github.com/debpalash/VoiceStudio/blob/main/docs/install/windows.md
- https://github.com/debpalash/VoiceStudio/blob/main/docs/api-auth.md
- https://github.com/debpalash/VoiceStudio/blob/main/docs/agentic-voice.md
- https://github.com/debpalash/VoiceStudio/blob/main/docs/voice-design.md

## Estado integrado local
El perfil configurado actualmente es Benkos (8d4e4eb4) con motor omnivoice. La primera sintesis requiere autorizar la descarga del modelo estimada en 2.4 GB. La boca usa energia RMS aproximada; no es alineacion fonetica exacta.


