import type { Metadata } from "next";
import Link from "next/link";
import { Archive, ArchiveRestore, Inbox, Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { archiveMessage, deleteMessage, setMessageRead } from "@/lib/actions/admin/messages";
import { formatClinicDateTime } from "@/lib/time";
import { cn, formatPhone, telHref, whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/site/icons";
import { ActionButton } from "@/components/admin/action-form";
import { Badge, Card, EmptyState, PageHeader, buttonClass } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  await requirePermission("messages.manage");
  const archived = (await searchParams).box === "archive";
  const messages = await db.contactMessage.findMany({ where: { archived }, orderBy: { createdAt: "desc" }, take: 100 });
  const unread = messages.filter((m) => !m.read).length;

  return (
    <>
      <PageHeader
        title="Messages"
        description="Demandes envoyées depuis le formulaire de contact du site."
        actions={
          <div className="flex rounded-xl border border-ink/10 bg-white p-1">
            <Link href="/admin/messages" className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold", !archived ? "bg-ink text-white" : "text-ink/50")}>
              <Inbox className="size-4" /> Boîte de réception {unread > 0 && !archived && `(${unread})`}
            </Link>
            <Link href="/admin/messages?box=archive" className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold", archived ? "bg-ink text-white" : "text-ink/50")}>
              <Archive className="size-4" /> Archives
            </Link>
          </div>
        }
      />
      {messages.length === 0 ? (
        <Card><EmptyState icon={<Inbox className="size-6" />} title={archived ? "Aucun message archivé" : "Boîte de réception vide"} text="Les messages du formulaire de contact apparaîtront ici." /></Card>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <Card key={m.id} className={cn("p-5", !m.read && "border-brand-200 ring-4 ring-brand-500/5")}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {!m.read && <span className="size-2 rounded-full bg-brand-500" />}
                    <p className="font-bold">{m.name}</p>
                    {m.subject && <Badge tone="blue">{m.subject}</Badge>}
                    <Badge>{m.locale.toUpperCase()}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink/45">{formatClinicDateTime(m.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {m.phone && (
                    <>
                      <a href={telHref(m.phone)} className={buttonClass("secondary", "sm")}><Phone className="size-3.5" /> {formatPhone(m.phone)}</a>
                      <a href={whatsappLink(m.phone, `Bonjour ${m.name.split(" ")[0]}, merci pour votre message au cabinet Dr. Akram Lefrarni. `)} target="_blank" rel="noopener" className={buttonClass("success", "sm")}>
                        <WhatsAppIcon className="size-3.5" />
                      </a>
                    </>
                  )}
                  {m.email && (
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.subject ?? "Votre message"))}`} className={buttonClass("secondary", "sm")}>
                      <Mail className="size-3.5" /> Répondre
                    </a>
                  )}
                  <ActionButton action={setMessageRead.bind(null, m.id, !m.read)} variant="ghost" title={m.read ? "Marquer non lu" : "Marquer lu"}>
                    {m.read ? <Mail className="size-3.5" /> : <MailOpen className="size-3.5" />}
                  </ActionButton>
                  <ActionButton action={archiveMessage.bind(null, m.id, !archived)} variant="ghost" title={archived ? "Restaurer" : "Archiver"}>
                    {archived ? <ArchiveRestore className="size-3.5" /> : <Archive className="size-3.5" />}
                  </ActionButton>
                  <ActionButton action={deleteMessage.bind(null, m.id)} variant="ghost" confirm="Supprimer ce message ?" title="Supprimer">
                    <Trash2 className="size-3.5" />
                  </ActionButton>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-ink/80" dir="auto">{m.body}</p>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
