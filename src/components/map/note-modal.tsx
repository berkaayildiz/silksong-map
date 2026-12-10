import { type FormEvent, useEffect, useState } from "react";
import { DEFAULT_NOTE_COLOR, NOTE_COLORS } from "@/lib/map/constants";
import type { NoteDraft } from "@/lib/map/types";

interface ColorFieldProps {
  value: string;
  onChange: (color: string) => void;
}

function ColorField({ value, onChange }: ColorFieldProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="form-group">
      <label htmlFor="location-color">Marker Color (tap to choose)</label>
      <button
        type="button"
        id="location-color"
        aria-label="Choose marker color"
        aria-expanded={open}
        style={{ backgroundColor: `#${value}` }}
        onClick={() => setOpen((current) => !current)}
      />
      {open && (
        <div className="note-color-picker" role="listbox" aria-label="Marker colors">
          {NOTE_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              role="option"
              aria-selected={color === value}
              aria-label={`#${color}`}
              style={{ backgroundColor: `#${color}` }}
              onClick={() => {
                onChange(color);
                setOpen(false);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function useEscape(onEscape: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onEscape]);
}

interface NoteModalProps {
  draft: NoteDraft;
  onSave: (draft: NoteDraft) => void;
  onDelete: (draft: NoteDraft) => void;
  onClose: () => void;
}

export function NoteModal({ draft, onSave, onDelete, onClose }: NoteModalProps) {
  const [title, setTitle] = useState(draft.title);
  const [description, setDescription] = useState(draft.description);
  const [color, setColor] = useState(draft.color ?? DEFAULT_NOTE_COLOR);
  useEscape(onClose);

  const save = (event?: FormEvent) => {
    event?.preventDefault();
    onSave({ ...draft, title: title.trim(), description, color });
  };

  return (
    <>
      <div className="map-modal-backdrop" onClick={onClose} />
      <div
        className="map-modal map-note-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-modal-title"
        onClick={onClose}
      >
        <div className="modal-content" onClick={(event) => event.stopPropagation()}>
          <div className="modal-header">
            <h5 className="modal-title" id="note-modal-title">
              Edit Note
            </h5>
            <button type="button" className="close" aria-label="Close" onClick={onClose}>
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div className="modal-body">
            <form onSubmit={save}>
              <div className="form-group">
                <label htmlFor="location-title">Note Title</label>
                <input
                  id="location-title"
                  name="location-title"
                  type="text"
                  className="form-control"
                  value={title}
                  autoFocus
                  onChange={(event) => setTitle(event.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="location-description">Note Description</label>
                <textarea
                  id="location-description"
                  name="location-description"
                  className="form-control"
                  rows={6}
                  placeholder="You can use markdown in here e.g. **Bold**"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>
              <ColorField value={color} onChange={setColor} />
            </form>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-danger" onClick={() => onDelete(draft)}>
              Delete
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <button type="button" className="btn btn-primary" onClick={() => save()}>
              Save
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
