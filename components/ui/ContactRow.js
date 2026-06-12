
import { useState } from "react";
import { useEmail } from "@/hooks/useEmail";
import { Mail, Send, Phone, ChevronDown } from "lucide-react";
import { formatDate } from "@/utils/util";
import StatusBadge from "./StatusBadge";
import Notification from "./Notification";
import clsx from "clsx";
import StatusSelect from "./StatusSelect";

function ContactRow({ contact, onUpdate }) {

  const [expanded, setExpanded] = useState(false);
  const [notification, setNotification] = useState(null); // { type, title, message }
  const { sendEmail } = useEmail();

  function notify(type, title, message) {
    setNotification({ type, title, message });
  }

  return (
    <>
      {notification && (
        <tr className="border-b border-slate-100">
          <td colSpan={5} className="px-6 pt-3 pb-0">
            <Notification
              type={notification.type}
              title={notification.title}
              message={notification.message}
              duration={4000}
              onClose={() => setNotification(null)}
            />
          </td>
        </tr>
      )}
      <tr className="border-b border-slate-100 transition-colors hover:bg-slate-50/70">
        <td className="px-6 py-4 align-top">
          <button type="button" onClick={() => setExpanded((value) => !value)} className="text-left">
            <p className="font-heading font-medium text-slate-900">{contact.name}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Mail size={12} />
              {contact.email}
            </p>
          </button>
        </td>
        <td className="hidden px-4 py-4 align-top lg:table-cell">
          <p className="max-w-[240px] truncate text-sm font-medium text-slate-700">{contact.service || "Não indicado"}</p>
          <p className="mt-1 text-xs text-slate-400">{formatDate(contact.created_at, true)}</p>
        </td>
        <td className="hidden px-4 py-4 align-top md:table-cell">
          <p className="line-clamp-2 max-w-md text-sm leading-6 text-slate-600">{contact.message}</p>
        </td>
        <td className="px-4 py-4 align-top">
          <StatusBadge status={contact.status} />
        </td>
        <td className="px-6 py-4 align-top">
          <div className="flex justify-end gap-2">
            {contact.phone && (
              <a
                href={`tel:${contact.phone}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                aria-label={`Ligar para ${contact.name}`}
              >
                <Phone size={16} />
              </a>
            )}
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              aria-label={`Enviar email para ${contact.name}`}
            >
              <Mail size={16} />
            </a>
            <abbr title="Enviar orçamento">
              <button
                onClick={async () => {
                  const { success, error } = await sendEmail({
                    name: contact.name,
                    email: contact.email,
                  });

                  if (error) {
                    notify("error", "Erro ao enviar orçamento", error);
                    return;
                  }

                  notify("success", "Orçamento enviado!", `Email enviado para ${contact.email}.`);
                }}
                disabled={contact.status === "orcamento_enviado"}
                aria-label="Enviar orçamento"
                className={clsx(
                  "flex items-center justify-center h-9 w-9 border border-slate-200 text-slate-500 rounded-md transition-colors hover:bg-slate-50",
                  contact.status === "orcamento_enviado" && "cursor-not-allowed opacity-50"
                )}
              >
                <Send size={16} />
              </button>
            </abbr>
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50"
              aria-label="Ver detalhes"
            >
              <ChevronDown size={16} className={clsx("transition-transform", expanded && "rotate-180")} />
            </button>
    
          </div>
        </td>
      </tr>

      {expanded && (
        <tr className="border-b border-slate-100 bg-slate-50">
          <td colSpan={5} className="px-6 py-5">
            <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
              <div>
                <p className="font-heading text-xs font-medium uppercase tracking-[0.16em] text-slate-400">Mensagem do cliente</p>
                <p className="mt-2 rounded-md border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
                  {contact.message}
                </p>
              </div>
              <div className="rounded-md border border-slate-200 bg-white p-4">
                <p className="font-heading text-xs font-medium uppercase tracking-[0.16em] text-slate-400">Gestão do pedido</p>
                <div className="mt-3">
                  <StatusSelect contactId={contact.id} currentStatus={contact.status} onUpdate={onUpdate} />
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Send size={14} />
                    Orçamento enviado: {contact.quote_sent ? "Sim" : "Não"}
                  </div>
                  {contact.phone && (
                    <a href={`tel:${contact.phone}`} className="flex items-center gap-2 hover:text-slate-950">
                      <Phone size={14} />
                      {contact.phone}
                    </a>
                  )}
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-slate-950">
                    <Mail size={14} />
                    {contact.email}
                  </a>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}


export default ContactRow