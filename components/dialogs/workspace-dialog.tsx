"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface WorkspaceDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: { name: string; description: string }) => void;
}

export function WorkspaceDialog({
  open,
  onClose,
  onSubmit,
}: WorkspaceDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!open) {
      setName("");
      setDescription("");
    }
  }, [open]);

  return (
    <Dialog
      description="Lege einen neuen Workspace mit Standard-Streams fuer Ideen, Umsetzung, Testing und Live an."
      footer={
        <>
          <Button onClick={onClose} variant="ghost">
            Abbrechen
          </Button>
          <Button
            disabled={!name.trim() || !description.trim()}
            onClick={() => {
              onSubmit({ name: name.trim(), description: description.trim() });
              onClose();
            }}
          >
            Workspace anlegen
          </Button>
        </>
      }
      onClose={onClose}
      open={open}
      title="Neuen Workspace anlegen"
    >
      <div className="grid gap-4">
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="workspace-name">
            Name
          </label>
          <Input
            id="workspace-name"
            onChange={(event) => setName(event.target.value)}
            placeholder="z. B. Client Delivery"
            value={name}
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="workspace-description">
            Beschreibung
          </label>
          <Textarea
            id="workspace-description"
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Kurze Beschreibung, welche Apps und Teams hier zusammenlaufen."
            value={description}
          />
        </div>
      </div>
    </Dialog>
  );
}
