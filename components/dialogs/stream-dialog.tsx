"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Stream } from "@/types/workspace-hub";

interface StreamDialogProps {
  mode: "create" | "edit";
  open: boolean;
  onClose: () => void;
  onSubmit: (input: {
    name: string;
    description: string;
    tint: Stream["tint"];
  }) => void;
  stream?: Stream;
}

const tintOptions: Stream["tint"][] = [
  "violet",
  "cyan",
  "amber",
  "emerald",
  "rose",
  "slate",
];

export function StreamDialog({
  mode,
  open,
  onClose,
  onSubmit,
  stream,
}: StreamDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tint, setTint] = useState<Stream["tint"]>("cyan");

  useEffect(() => {
    if (open) {
      setName(stream?.name ?? "");
      setDescription(stream?.description ?? "");
      setTint(stream?.tint ?? "cyan");
    }
  }, [open, stream]);

  return (
    <Dialog
      description="Streams strukturieren den Flow von Idee bis Live. Farbe und Beschreibung helfen bei der Orientierung."
      footer={
        <>
          <Button onClick={onClose} variant="ghost">
            Abbrechen
          </Button>
          <Button
            disabled={!name.trim() || !description.trim()}
            onClick={() => {
              onSubmit({
                name: name.trim(),
                description: description.trim(),
                tint,
              });
              onClose();
            }}
          >
            {mode === "create" ? "Stream anlegen" : "Stream speichern"}
          </Button>
        </>
      }
      onClose={onClose}
      open={open}
      title={mode === "create" ? "Neuen Stream anlegen" : "Stream bearbeiten"}
    >
      <div className="grid gap-4">
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="stream-name">
            Name
          </label>
          <Input
            id="stream-name"
            onChange={(event) => setName(event.target.value)}
            placeholder="z. B. Review"
            value={name}
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="stream-description">
            Beschreibung
          </label>
          <Textarea
            id="stream-description"
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Wofuer ist dieser Stream gedacht?"
            value={description}
          />
        </div>
        <div className="grid gap-2">
          <p className="text-sm font-medium text-slate-700">Akzentfarbe</p>
          <div className="flex flex-wrap gap-2">
            {tintOptions.map((option) => (
              <button
                key={option}
                className="rounded-full"
                onClick={() => setTint(option)}
                type="button"
              >
                <Badge
                  className={option === tint ? "ring-2 ring-white/40" : ""}
                  tint={option}
                >
                  {option}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
