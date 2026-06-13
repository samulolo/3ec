


function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export default function QuoteTemplate({ client_name }) {
    const nome = escapeHtml(client_name);
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b;">
            <div style="background: #0f172a; padding: 24px 32px; border-radius: 8px 8px 0 0;">
                <span style="font-size: 20px; font-weight: bold; color: #ffffff;">Caixilhoaqui</span>
                <span style="font-size: 13px; color: #94a3b8; margin-left: 10px;">Alumínio, Vidro e Estores</span>
            </div>
            <div style="padding: 32px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
                <p style="margin: 0 0 16px;">Caro/a <strong>${nome}</strong>,</p>
                <p style="margin: 0 0 16px;">
                    Obrigado pelo seu contacto. Conforme solicitado, enviamos em anexo a nossa proposta de orçamento
                    com a descrição dos serviços e respetivos valores.
                </p>
                <p style="margin: 0 0 16px;">
                    Caso tenha alguma dúvida ou pretenda ajustar algum detalhe, não hesite em contactar-nos:
                </p>
                <ul style="margin: 0 0 24px; padding-left: 20px; line-height: 1.8;">
                    <li><strong>Telefone:</strong> +351 926 422 959</li>
                    <li><strong>Email:</strong> geral@caixilhoaqui.pt</li>
                </ul>
                <p style="margin: 0 0 8px;">Com os melhores cumprimentos,</p>
                <p style="margin: 0; font-weight: bold;">Equipa Caixilhoaqui</p>
            </div>
            <p style="text-align: center; font-size: 11px; color: #94a3b8; margin-top: 16px;">
                Caixilhoaqui &middot; Baixa da banheira e arredores &middot; NIF: 000 000 000
            </p>
        </div>
    `;
}