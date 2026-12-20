
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Inbox,
  Mail,
  MailOpen,
  Search,
  Trash2,
  RefreshCw,
  Loader2,
  Send,
  Clock,
  Archive,
  ArchiveRestore,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { createClient } from "@/lib/supabase/client";

type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  is_archived: boolean;
  created_at: string;
};

type Reply = {
  id: string;
  message_id: string;
  reply_message: string;
  status: "sent" | "failed";
  sent_at: string | null;
  created_at: string;
};

export default function MessageInbox() {
  const supabase = useMemo(() => createClient(), []);

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [activeView, setActiveView] = useState<"inbox" | "archived">(
    "inbox"
  );

  const [selectedMessage, setSelectedMessage] =
    useState<Message | null>(null);

  const [replies, setReplies] = useState<Reply[]>([]);
  const [replyText, setReplyText] = useState("");
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [replySuccess, setReplySuccess] = useState("");
  const [emailDraftUrl, setEmailDraftUrl] = useState("");

  // Delete loading state
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("portfolio_messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setMessages(data ?? []);
      setError("");

      setSelectedMessage((previous) => {
        if (!previous) return null;
        return data?.find((item) => item.id === previous.id) ?? null;
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load messages."
      );

      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Initial loading
  useEffect(() => {
    let isMounted = true;

    Promise.resolve().then(() => {
      if (isMounted) {
        void fetchMessages();
      }
    });

    return () => {
      isMounted = false;
    };
  }, [fetchMessages]);

  // Fetch reply history
  const fetchReplies = async (messageId: string) => {
    setLoadingReplies(true);
    setReplies([]);
    setReplyError("");

    try {
      const { data, error } = await supabase
        .from("portfolio_message_replies")
        .select("*")
        .eq("message_id", messageId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setReplies(data ?? []);
    } catch (error) {
      setReplyError(
        error instanceof Error
          ? error.message
          : "Failed to load reply history."
      );
    } finally {
      setLoadingReplies(false);
    }
  };

  // Toggle read status
  const toggleRead = async (id: string) => {
    const message = messages.find((item) => item.id === id);

    if (!message) return;

    const newReadStatus = !message.is_read;

    try {
      const { error } = await supabase
        .from("portfolio_messages")
        .update({ is_read: newReadStatus })
        .eq("id", id);

      if (error) throw error;

      setMessages((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, is_read: newReadStatus }
            : item
        )
      );

      setSelectedMessage((previous) =>
        previous?.id === id
          ? { ...previous, is_read: newReadStatus }
          : previous
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update message."
      );
    }
  };

  // Archive or Restore message
  const toggleArchive = async (id: string) => {
    const message = messages.find((item) => item.id === id);

    if (!message) return;

    const newArchivedStatus = !message.is_archived;

    try {
      const { error } = await supabase
        .from("portfolio_messages")
        .update({ is_archived: newArchivedStatus })
        .eq("id", id);

      if (error) throw error;

      setMessages((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, is_archived: newArchivedStatus }
            : item
        )
      );

      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
        setReplies([]);
        setReplyText("");
        setReplyError("");
        setReplySuccess("");
        setEmailDraftUrl("");
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to archive message."
      );
    }
  };

  // Select message
  const handleSelectMessage = (message: Message) => {
    setSelectedMessage(message);
    setReplyText("");
    setReplyError("");
    setReplySuccess("");
    setEmailDraftUrl("");

    void fetchReplies(message.id);

    if (!message.is_read) {
      void toggleRead(message.id);
    }
  };

  // Refresh messages
  const handleRefresh = () => {
    setLoading(true);
    void fetchMessages();
  };

  // Delete message
  const deleteMessage = async (id: string) => {
    setDeletingId(id);
    setError("");

    try {
      const { error } = await supabase
        .from("portfolio_messages")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setMessages((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
        setReplies([]);
        setReplyText("");
        setReplyError("");
        setReplySuccess("");
        setEmailDraftUrl("");
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to delete message."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Save reply and open Gmail Compose
  const handleSendReply = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedMessage || !replyText.trim()) return;

    setSending(true);
    setReplyError("");
    setReplySuccess("");
    setEmailDraftUrl("");

    const message = selectedMessage;
    const reply = replyText.trim();

    // Open a new tab immediately to avoid popup blocking
    const emailWindow = window.open("about:blank", "_blank");

    try {
      // 1. Save reply in Supabase
      const response = await fetch(
        `/api/admin/messages/${message.id}/reply`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            replyMessage: reply,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.replySaved) {
        throw new Error(
          result.message || "Failed to save reply."
        );
      }

      // 2. Prepare email details
      const subject = `Re: ${message.subject || "Your message"}`;

      const body = `Hello ${message.name},

${reply}

Best regards,
Portfolio Admin`;

      // 3. Create Gmail Compose URL
      const gmailComposeUrl =
        "https://mail.google.com/mail/?view=cm&fs=1" +
        `&to=${encodeURIComponent(message.email)}` +
        `&su=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      // 4. Update UI
      setReplyText("");
      setEmailDraftUrl(gmailComposeUrl);

      setReplySuccess(
        "Reply saved successfully! Opening Gmail Compose..."
      );

      // 5. Open Gmail in the new tab
      if (emailWindow) {
        emailWindow.location.href = gmailComposeUrl;
      } else {
        setReplySuccess(
          "Reply saved! Click Open Gmail Draft below."
        );
      }

      // 6. Refresh reply history
      await fetchReplies(message.id);
    } catch (error) {
      // Close the blank tab if saving fails
      emailWindow?.close();

      setReplyError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSending(false);
    }
  };

  // Search and filter
  const filteredMessages = messages.filter((message) => {
    const matchesView =
      activeView === "inbox"
        ? !message.is_archived
        : message.is_archived;

    const matchesFilter =
      filter === "all" ||
      (filter === "unread" && !message.is_read) ||
      (filter === "read" && message.is_read);

    const searchText = search.toLowerCase();

    const matchesSearch =
      message.name.toLowerCase().includes(searchText) ||
      message.email.toLowerCase().includes(searchText) ||
      (message.subject ?? "").toLowerCase().includes(searchText);

    return matchesView && matchesFilter && matchesSearch;
  });

  const inboxMessages = messages.filter(
    (message) => !message.is_archived
  );

  const unreadCount = inboxMessages.filter(
    (message) => !message.is_read
  ).length;

  const archivedCount = messages.filter(
    (message) => message.is_archived
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <Inbox className="text-purple-400" size={26} />
            <h2 className="text-2xl font-bold text-white">
              Message Inbox
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Manage messages and reply to visitors.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <p className="text-sm text-gray-400">Total Messages</p>
          <h3 className="mt-2 text-3xl font-bold text-white">
            {messages.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-purple-500/20 bg-purple-500/10 p-5">
          <p className="text-sm text-purple-300">Unread Messages</p>
          <h3 className="mt-2 text-3xl font-bold text-white">
            {unreadCount}
          </h3>
        </div>

        <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-5">
          <p className="text-sm text-blue-300">Archived Messages</p>
          <h3 className="mt-2 text-3xl font-bold text-white">
            {archivedCount}
          </h3>
        </div>
      </div>

      {/* Inbox and Archive Tabs */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => {
            setActiveView("inbox");
            setFilter("all");
            setSelectedMessage(null);
            setReplies([]);
            setEmailDraftUrl("");
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition ${
            activeView === "inbox"
              ? "bg-purple-600 text-white"
              : "border border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
          }`}
        >
          <Inbox size={17} />
          Inbox ({inboxMessages.length})
        </button>

        <button
          onClick={() => {
            setActiveView("archived");
            setFilter("all");
            setSelectedMessage(null);
            setReplies([]);
            setEmailDraftUrl("");
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition ${
            activeView === "archived"
              ? "bg-purple-600 text-white"
              : "border border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
          }`}
        >
          <Archive size={17} />
          Archived ({archivedCount})
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {["all", "unread", "read"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-xl px-4 py-2 text-sm capitalize ${
                filter === item
                  ? "bg-purple-600 text-white"
                  : "border border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4">
          <Search size={17} className="text-gray-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search messages..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-4 xl:grid-cols-2">
        {/* Message List */}
        <div className="space-y-3">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-white/10 p-10 text-gray-400">
              <Loader2 className="mr-2 animate-spin" size={20} />
              Loading messages...
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="rounded-2xl border border-white/10 p-10 text-center">
              {activeView === "inbox" ? (
                <Inbox size={35} className="mx-auto text-gray-500" />
              ) : (
                <Archive size={35} className="mx-auto text-gray-500" />
              )}

              <p className="mt-4 text-sm text-gray-400">
                No messages found.
              </p>
            </div>
          ) : (
            filteredMessages.map((message) => (
              <div
                key={message.id}
                className={`rounded-2xl border p-4 transition ${
                  selectedMessage?.id === message.id
                    ? "border-purple-500/50 bg-purple-500/10"
                    : "border-white/10 bg-white/[0.04] hover:bg-white/[0.07]"
                }`}
              >
                <button
                  onClick={() => handleSelectMessage(message)}
                  className="w-full text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">
                        {message.name}
                      </h3>
                      <p className="mt-1 text-xs text-gray-400">
                        {message.email}
                      </p>
                    </div>

                    {message.is_read ? (
                      <MailOpen size={18} className="text-gray-400" />
                    ) : (
                      <Mail size={18} className="text-purple-400" />
                    )}
                  </div>

                  <p className="mt-4 text-sm font-medium text-gray-200">
                    {message.subject || "No Subject"}
                  </p>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-400">
                    {message.message}
                  </p>
                </button>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    onClick={() => void toggleRead(message.id)}
                    className="rounded-lg border border-white/10 p-2 text-gray-400 hover:text-purple-400"
                    title="Toggle read status"
                  >
                    <MailOpen size={17} />
                  </button>

                  <button
                    onClick={() => void toggleArchive(message.id)}
                    className="rounded-lg border border-white/10 p-2 text-gray-400 hover:text-blue-400"
                    title={
                      message.is_archived
                        ? "Restore to Inbox"
                        : "Archive message"
                    }
                  >
                    {message.is_archived ? (
                      <ArchiveRestore size={17} />
                    ) : (
                      <Archive size={17} />
                    )}
                  </button>

                  {/* Delete Confirmation */}
                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <button
                          type="button"
                          disabled={deletingId === message.id}
                          className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Delete message"
                        >
                          {deletingId === message.id ? (
                            <Loader2
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      }
                    />

                    <AlertDialogContent size="sm">
                      <AlertDialogHeader>
                        <AlertDialogMedia>
                          <Trash2 />
                        </AlertDialogMedia>

                        <AlertDialogTitle>
                          Delete Message?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                          Are you sure you want to delete the message from{" "}
                          <span className="font-semibold text-foreground">
                            {message.name}
                          </span>
                          ? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>

                      <AlertDialogFooter>
                        <AlertDialogCancel variant="outline">
                          Cancel
                        </AlertDialogCancel>

                        <AlertDialogAction
                          variant="destructive"
                          onClick={() => void deleteMessage(message.id)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Message Details and Reply */}
        <div className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          {selectedMessage ? (
            <>
              {/* Original Message */}
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-semibold text-white">
                    {selectedMessage.subject || "No Subject"}
                  </h3>

                  <button
                    onClick={() =>
                      void toggleArchive(selectedMessage.id)
                    }
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 hover:bg-white/10"
                  >
                    {selectedMessage.is_archived ? (
                      <>
                        <ArchiveRestore size={15} />
                        Restore
                      </>
                    ) : (
                      <>
                        <Archive size={15} />
                        Archive
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4 border-b border-white/10 pb-4">
                  <p className="text-sm text-white">
                    {selectedMessage.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {selectedMessage.email}
                  </p>
                </div>

                <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-gray-300">
                  {selectedMessage.message}
                </p>

                <p className="mt-4 text-xs text-gray-500">
                  {new Date(
                    selectedMessage.created_at
                  ).toLocaleString()}
                </p>
              </div>

              {/* Reply Form */}
              <div className="border-t border-white/10 pt-5">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-white">
                  <Send size={17} className="text-purple-400" />
                  Send Reply
                </h3>

                <form onSubmit={handleSendReply} className="space-y-3">
                  <textarea
                    value={replyText}
                    onChange={(event) =>
                      setReplyText(event.target.value)
                    }
                    placeholder="Write your reply..."
                    rows={5}
                    maxLength={5000}
                    required
                    className="w-full resize-y rounded-xl border border-white/10 bg-[#080B18] p-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-purple-500"
                  />

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {replyText.length}/5000
                    </span>

                    <button
                      type="submit"
                      disabled={sending || !replyText.trim()}
                      className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sending ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Send size={16} />
                      )}
                      {sending ? "Saving..." : "Save & Open Gmail"}
                    </button>
                  </div>
                </form>

                {replyError && (
                  <p className="mt-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                    {replyError}
                  </p>
                )}

                {replySuccess && (
                  <p className="mt-3 rounded-lg bg-green-500/10 p-3 text-sm text-green-300">
                    {replySuccess}
                  </p>
                )}

                {emailDraftUrl && (
                  <a
                    href={emailDraftUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-sm text-purple-300 transition hover:bg-purple-500/20"
                  >
                    <Mail size={16} />
                    Open Gmail Draft
                  </a>
                )}
              </div>

              {/* Reply History */}
              <div className="border-t border-white/10 pt-5">
                <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
                  <Clock size={17} className="text-purple-400" />
                  Reply History ({replies.length})
                </h3>

                {loadingReplies ? (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Loader2 size={16} className="animate-spin" />
                    Loading reply history...
                  </div>
                ) : replies.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No replies yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="rounded-xl border border-white/10 bg-[#080B18] p-4"
                      >
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              reply.status === "sent"
                                ? "bg-green-500/10 text-green-400"
                                : "bg-blue-500/10 text-blue-400"
                            }`}
                          >
                            {reply.status === "sent"
                              ? "SENT"
                              : "SAVED • SEND MANUALLY"}
                          </span>

                          <span className="text-xs text-gray-500">
                            {new Date(
                              reply.created_at
                            ).toLocaleString()}
                          </span>
                        </div>

                        <p className="whitespace-pre-wrap text-sm leading-6 text-gray-300">
                          {reply.reply_message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
              <Inbox size={35} className="text-gray-500" />
              <p className="mt-4 text-sm text-gray-400">
                Select a message to view details and reply.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
