�# Choc� Aprende IA
MVP educativo m�vil construido con Next.js y React. Esta exportaci�n port�til conserva la interfaz, contenidos y adaptadores del proyecto publicado, pero utiliza Next.js directamente, sin herramientas de Sites/Vinext. El avatar original Benkos utiliza una ilustraci�n WebP y animaciones CSS; no es un modelo 3D riggeado. 
## Ejecutar
`npm ci`, `npm run dev`. Abre http://127.0.0.1:3000. Para m�s detalles, lee GUIA_WINDOWS.md.
## Demostraci�n
El endpoint POST /api/chat responde usando material predefinido, reglas tem�ticas y aritm�tica; no usa ning�n LLM. Las estrellas se guardan en localStorage y el chat permanece en memoria durante la sesi�n. El micr�fono requiere confirmaci�n y permisos, y depende del soporte Web Speech del navegador; puede implicar procesamiento por el proveedor del navegador. El usuario revisa la transcripci�n antes de enviar.
## IA futura
El m�dulo lib/groq-adapter.ts implementa una solicitud real a Groq pero deliberadamente no est� conectado al endpoint. Para conectar se requiere verificar licencia del modelo, condiciones de edad del proveedor, consentimiento, tratamiento y retenci�n de datos, moderaci�n de entrada y salida, l�mites de uso, evaluaci�n pedag�gica y controles del servidor. Usar variables secretas GROQ_API_KEY y GROQ_MODEL y nunca exponerlas al cliente. No habilitar Gemini API para este producto infantil: sus t�rminos adicionales restringen clientes dirigidos a menores de 18 a�os (https://ai.google.dev/gemini-api/terms). Alternativa: modelo de pesos abiertos alojado bajo control institucional; confirmar licencia y recursos. 
## Piloto
La revisi�n de docentes y sabedores del Choc�, revisi�n de privacidad infantil y pruebas en tel�fonos reales son necesarias antes de un lanzamiento p�blico. Los filtros actuales son b�sicos y no son garant�a de seguridad.

## Voz juvenil y lip sync (VoiceStudio)
El cliente usa la voz espa�ola disponible en Web Speech API como fallback. Su timbre y disponibilidad dependen del navegador; se ajustan pitch y ritmo. El movimiento de la boca se estima con eventos de palabra y letras. Cuando VoiceStudio entrega WAV real, Web Audio analiza el RMS del audio reproducido para mover los labios; esta t�cnica sigue energ�a y pausas, no es alineaci�n fon�tica exacta ni rig facial.

VoiceStudio es un servicio independiente, no se ha copiado su c�digo AGPL dentro de Choc� Aprende. Repositorio: https://github.com/debpalash/VoiceStudio. Instalarlo en un servidor con CPU/GPU suficiente, siguiendo su documentaci�n de producci�n. Configurar el motor y dise�ar una voz original juvenil (sin clonar menores); guardar el perfil, obtener su ID a trav�s de GET /v1/audio/voices y confirmar el ID del motor instalado. El adaptador llama POST /v1/audio/speech con formato WAV; sus variables secretas VOICESTUDIO_URL, VOICESTUDIO_API_KEY, VOICESTUDIO_MODEL y VOICESTUDIO_VOICE_ID se configuran exclusivamente en servidor. HTTPS y acceso restringido a la API; no exponer el puerto de VoiceStudio ni su interfaz de administraci�n. Revisar licencias del engine/pesos/voz y privacidad antes del uso p�blico. Solo se env�an textos educativos de la lista aprobada, no mensajes escritos ni grabaciones. La API no est� configurada en esta entrega.

## Estado local de la integracion

- VoiceStudio responde en `http://127.0.0.1:3900` y expone OpenAPI `0.6.1`.
- Motor seleccionado: `omnivoice` en CPU (`effective_device=cpu`).
- Perfil Voice Design original: `Benkos`, ID `8d4e4eb4`, sin audio de referencia.
- Choco Aprende usa `.env.local` solo en el servidor Next.js y conserva la voz del navegador como fallback.
- `npm.cmd run typecheck` y `npm.cmd run build` pasan. La ruta `GET /api/voice` reporta `configured:true`; la generacion WAV real queda pendiente de autorizar la descarga inicial del modelo (~2.4 GB estimados por VoiceStudio).
- El lip-sync implementado es aproximado por energia RMS mediante Web Audio API; no debe presentarse como sincronizacion fonetica exacta. VoiceStudio ofrece `/elevenlabs/v1/text-to-speech/{voice_id}/with-timestamps` para alineacion reconocida/estimada, pero el avatar actual no tiene un rig de visemas.

Para iniciar: en `VoiceStudio`, mantener el backend local activo; en `Choco_Aprende_IA`, ejecutar `npm.cmd run dev` y abrir `http://127.0.0.1:3000`. No publicar el puerto 3900.


La voz de Benkos queda activada por defecto: cada respuesta educativa y explicaci�n de actividad se reproduce mediante el perfil configurado de VoiceStudio (`8d4e4eb4`). El bot�n de volumen permite silenciar o reactivar la narraci�n.

## Rendimiento y despliegue

OmniVoice est� ejecut�ndose en CPU en este computador. La integraci�n usa `VOICESTUDIO_NUM_STEPS=8` para reducir la latencia; 16 o 32 pasos producen m�s calidad pero son m�s lentos. Las frases repetidas se sirven desde una cach� en memoria del backend Next.js.

Para desplegar, no uses `VOICESTUDIO_URL=http://127.0.0.1:3900`: esa direcci�n solo existe en el computador donde corre VoiceStudio. Mant�n VoiceStudio en un servicio privado siempre activo (por ejemplo, una VM o contenedor con CPU/GPU suficiente), protegido con HTTPS y bearer token, y configura �nicamente en el servidor Next.js:

```dotenv
VOICESTUDIO_URL=https://voice-interno.example.com
VOICESTUDIO_API_KEY=clave-solo-servidor
VOICESTUDIO_MODEL=omnivoice
VOICESTUDIO_VOICE_ID=8d4e4eb4
VOICESTUDIO_NUM_STEPS=8
```

No expongas estas variables como `NEXT_PUBLIC_*`. El despliegue debe permitir solicitudes de hasta 180 segundos o usar una cola/streaming de audio para respuestas largas. Para una experiencia infantil de baja latencia, conviene precargar el modelo en VoiceStudio y mantenerlo caliente.
