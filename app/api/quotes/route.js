// Este endpoint foi substituído por /api/send (POST).
// Redirecionar chamadas antigas para o novo endpoint.
export async function GET() {
    return Response.json(
        { error: "Método não suportado. Use POST /api/send com { name, email }." },
        { status: 405 }
    );
}