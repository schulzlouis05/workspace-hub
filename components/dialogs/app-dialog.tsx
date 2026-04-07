"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AppItem, AppStatus, Stream } from "@/types/workspace-hub";

interface AppDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: {
    streamId: string;
    name: string;
    description: string;
    tags: string[];
    status: AppStatus;
  }) => void;
  streams: Stream[];
  initialStreamId?: string;
  initialApp?: AppItem | null;
}

const statusOptions: AppStatus[] = ["Ideen", "In Arbeit", "Live"];

export function AppDialog({
  open,
  onClose,
  onSubmit,
  streams,
  initialStreamId,
  initialApp,
}: AppDialogProps) {
  const [streamId, setStreamId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState<AppStatus>("Ideen");

  useEffect(() => {
    if (!open) {
      setName("");
      setDescription("");
      setTags("");
      setStatus("Ideen");
      return;
    }

    setStreamId(initialApp?.streamId ?? initialStreamId ?? streams[0]?.id ?? "");
    setName(initialApp?.name ?? "");
    setDescription(initialApp?.description ?? "");
    setTags(initialApp?.tags.join(", ") ?? "");
    setStatus(initialApp?.status ?? "Ideen");
  }, [initialApp, initialStreamId, open, streams]);

  const isEdit = Boolean(initialApp);

  return (
    <Dialog
      description={
        isEdit
          ? "Bearbeite Name, Status, Tags und Stream der App."
          : "Lege eine neue App im gewuenschten Stream an."
      }
      footer={
        <>
          <Button onClick={onClose} variant="ghost">
            Abbrechen
          </Button>
          <Button
            disabled={!streamId || !name.trim()}
            onClick={() => {
              onSubmit({
                streamId,
                name: name.trim(),
                description: description.trim() || "Neue App",
                status,
                tags: tags
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean),
              });
              onClose();
            }}
          >
            {isEdit ? "Aenderungen speichern" : "App anlegen"}
          </Button>
        </>
      }
      onClose={onClose}
      open={open}
      title={isEdit ? "App bearbeiten" : "Neue App"}
    >
      <div className="grid gap-4">
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="app-stream">
            Stream
          </label>
          <select
            className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            id="app-stream"
            onChange={(event) => setStreamId(event.target.value)}
            value={streamId}
          >
            {streams.map((stream) => (
              <option key={stream.id} value={stream.id}>
                {stream.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="app-status">
            Status
          </label>
          <select
            className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            id="app-status"
            onChange={(event) => setStatus(event.target.value as AppStatus)}
            value={status}
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="app-name">
            Name
          </label>
          <Input
            id="app-name"
            onChange={(event) => setName(event.target.value)}
            placeholder="z. B. Newsletter Builder"
            value={name}
          />
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="app-description">
            Beschreibung
          </label>
          <Textarea
            id="app-description"
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Kurze Beschreibung der App."
            value={description}
          />
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="app-tags">
            Tags
          </label>
          <Input
            id="app-tags"
            onChange={(event) => setTags(event.target.value)}
            placeholder="z. B. marketing, ai, intern"
            value={tags}
          />
        </div>
      </div>
    </Dialog>
  );
}
