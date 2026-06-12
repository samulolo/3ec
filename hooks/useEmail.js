



const useEmail = function(){

    /**
     * sendEmail({ name, email })
     * Envia o orçamento PDF para o cliente via /api/send.
     * Retorna { success, data } ou { error }.
     */
    const sendEmail = async function({ name, email }){
        try {
            const response = await fetch("/api/send", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email }),
            });

            const json = await response.json();

            if (!response.ok) {
                return { error: json?.error ?? "Erro ao enviar email." };
            }

            return { success: true, data: json?.data };

        } catch (err) {
            return { error: "Erro de rede. Tente novamente." };
        }
    };

    return { sendEmail };
};


export {useEmail}