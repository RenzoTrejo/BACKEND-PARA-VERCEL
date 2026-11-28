const URL_EMAILJS = 'https://api.emailjs.com/api/v1.0/email/send';

export const enviarCorreoRecuperacion = async ({ correo, nombre, enlace }) => {
    const {
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        EMAILJS_PUBLIC_KEY,
        EMAILJS_PRIVATE_KEY,
        NODE_ENV
    } = process.env;

    if (NODE_ENV === 'development') {
        console.log(`[Recuperación] Enlace para ${correo}: ${enlace}`);
    }

    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
        return;
    }

    const respuesta = await fetch(URL_EMAILJS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            service_id: EMAILJS_SERVICE_ID,
            template_id: EMAILJS_TEMPLATE_ID,
            user_id: EMAILJS_PUBLIC_KEY,
            accessToken: EMAILJS_PRIVATE_KEY || undefined,
            template_params: {
                email: correo,
                name: nombre,
                link: enlace
            }
        })
    });

    if (!respuesta.ok) {
        throw new Error(`EmailJS respondió ${respuesta.status}: ${await respuesta.text()}`);
    }
};
