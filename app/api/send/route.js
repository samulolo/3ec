import { getMailer } from '@/lib/admin/mailer';
import { isAuthenticated } from '@/lib/admin/api';
import QuoteTemplate from '@/components/templates/Quote';
import fs from 'fs/promises';
import path from 'path';


const QUOTE_FILENAME = 'orcamento_2ec.pdf';

async function getQuoteFile() {
    const filePath = path.join(process.cwd(), 'public', 'static', 'files', QUOTE_FILENAME);
    return fs.readFile(filePath);
}

export async function POST(request) {
    try {
        if (!(await isAuthenticated(request))) {
            return Response.json({ error: "Não autorizado." }, { status: 401 });
        }

        const body = await request.json();
        const { name, email } = body ?? {};

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return Response.json({ error: "Email do destinatário inválido." }, { status: 400 });
        }

        const fileBuffer = await getQuoteFile();

        const { data, error } = await getMailer().emails.send({
            from: "Caixilhoaqui <onboarding@resend.dev>",
            to: [email],
            subject: "O seu orçamento — Caixilhoaqui",
            html: QuoteTemplate({ client_name: name }),
            attachments: [
                {
                    filename: QUOTE_FILENAME,
                    content: fileBuffer,
                }
            ]
        });

        if (error) {
            console.error("Resend error:", error);
            return Response.json({ error: "Erro ao enviar email." }, { status: 500 });
        }

        return Response.json({ success: true, data });

    } catch (err) {
        console.error("Erro ao processar requisição:", err);
        return Response.json({ error: "Erro ao processar requisição." }, { status: 500 });
    }
}
