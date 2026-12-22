# Decisión del piloto

Usar SMS con el enlace HTTPS que entrega Saldar. Google admite una acción
[OpenUrlAction](https://developers.google.com/business-communications/rcs-business-messaging/guides/build/messages/send)
con el texto «Pagar factura» en RCS for Business. La identidad emisora es
un agente empresarial. El acceso RCS de una SIM en Mensajes no acredita
acceso a esa API. No se identificó una API pública oficial de Claro Perú
para enviar esa acción desde la SIM personal del Redmi.

La [lista de operadores](https://developers.google.com/business-communications/rcs-business-messaging/guides/management-api/regions)
requiere acceso de socio para verificar la red de destino. La cobertura de
Claro Perú queda sin confirmar. La [prueba previa al lanzamiento](https://developers.google.com/business-communications/rcs-business-messaging/guides/build/test)
requiere un agente, credenciales y un dispositivo invitado que acepte.
No disponemos de ese acceso ni de un número autorizado. No se hizo un
envío ni se simuló una entrega. No se encontró un simulador público sin
esos requisitos. Si se habilitan, verificar la capacidad del destinatario,
enviar la acción a ese único dispositivo y comprobar que abre la factura
ficticia sin completar el pago. No enviar también un SMS ante resultado incierto.
