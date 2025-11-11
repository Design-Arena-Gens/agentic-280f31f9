"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

type FormatterOptions = {
  fontFamily: string;
  fontSize: number;
  lineSpacing: number;
  paragraphSpacing: number;
  margin: number;
  justification: "left" | "center" | "justify";
};

type Status =
  | { state: "idle" }
  | { state: "ready"; fileName: string; url: string }
  | { state: "formatting" }
  | { state: "error"; message: string };

const presetOptions: FormatterOptions[] = [
  {
    fontFamily: "Calibri",
    fontSize: 11,
    lineSpacing: 1.15,
    paragraphSpacing: 10,
    margin: 2.54,
    justification: "justify"
  },
  {
    fontFamily: "Times New Roman",
    fontSize: 12,
    lineSpacing: 2,
    paragraphSpacing: 12,
    margin: 2.54,
    justification: "left"
  },
  {
    fontFamily: "Arial",
    fontSize: 11,
    lineSpacing: 1.5,
    paragraphSpacing: 8,
    margin: 2,
    justification: "justify"
  }
];

const presetLabels = ["Modern Professional", "Academic Standard", "Agency Brief"];

export default function Page() {
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [custom, setCustom] = useState<FormatterOptions>(presetOptions[0]);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>({ state: "idle" });

  useEffect(() => {
    setCustom(presetOptions[selectedPreset]);
  }, [selectedPreset]);

  useEffect(() => {
    return () => {
      if (status.state === "ready") {
        URL.revokeObjectURL(status.url);
      }
    };
  }, [status]);

  const justificationOptions = useMemo(
    () => [
      { label: "Left", value: "left" },
      { label: "Centered", value: "center" },
      { label: "Justified", value: "justify" }
    ],
    []
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null;
    setFile(nextFile);
    setStatus({ state: "idle" });
  };

  const handleOptionChange = <K extends keyof FormatterOptions>(key: K, value: FormatterOptions[K]) => {
    setCustom((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setStatus({ state: "error", message: "Select a .docx file first." });
      return;
    }

    setStatus({ state: "formatting" });

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("options", JSON.stringify(custom));

      const response = await fetch("/api/format", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Formatting failed.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const suggestedName =
        response.headers.get("x-filename") ??
        `formatted-${file.name.replace(/\.docx$/i, "") || "document"}.docx`;

      setStatus({ state: "ready", url, fileName: suggestedName });
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Formatting failed. Try again.";
      setStatus({ state: "error", message });
    }
  };

  return (
    <main>
      <section className="card">
        <h1 className="title">Word Formatter</h1>
        <p className="muted">
          Upload a .docx file and instantly normalize fonts, spacing, margins, and alignment with a single click.
        </p>

        <form className="grid gap-md" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="file">Word document (.docx)</label>
            <input id="file" type="file" accept=".docx" required onChange={handleFileChange} />
          </div>

          <fieldset className="fieldset">
            <legend>Preset styles</legend>
            <div className="preset-grid">
              {presetOptions.map((preset, index) => (
                <label key={preset.fontFamily + preset.fontSize + index} className="preset">
                  <input
                    type="radio"
                    name="preset"
                    value={index}
                    checked={selectedPreset === index}
                    onChange={() => setSelectedPreset(index)}
                  />
                  <div>
                    <p className="preset-title">{presetLabels[index]}</p>
                    <p className="preset-details">
                      {preset.fontFamily}, {preset.fontSize}pt, line {preset.lineSpacing}, spacing{" "}
                      {preset.paragraphSpacing}px, margin {preset.margin}cm, {preset.justification}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </fieldset>

          <details className="details">
            <summary>Fine-tune formatting</summary>
            <div className="grid gap-sm">
              <div className="field">
                <label htmlFor="fontFamily">Font family</label>
                <select
                  id="fontFamily"
                  value={custom.fontFamily}
                  onChange={(event) => handleOptionChange("fontFamily", event.target.value)}
                >
                  {["Calibri", "Times New Roman", "Arial", "Georgia", "Cambria", "Garamond"].map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="fontSize">Body font size (pt)</label>
                <input
                  id="fontSize"
                  type="number"
                  min={9}
                  max={18}
                  step={0.5}
                  value={custom.fontSize}
                  onChange={(event) => handleOptionChange("fontSize", Number(event.target.value))}
                />
              </div>

              <div className="field">
                <label htmlFor="lineSpacing">Line spacing</label>
                <input
                  id="lineSpacing"
                  type="number"
                  min={1}
                  max={2.5}
                  step={0.05}
                  value={custom.lineSpacing}
                  onChange={(event) => handleOptionChange("lineSpacing", Number(event.target.value))}
                />
              </div>

              <div className="field">
                <label htmlFor="paragraphSpacing">Paragraph spacing (px)</label>
                <input
                  id="paragraphSpacing"
                  type="number"
                  min={0}
                  max={32}
                  step={1}
                  value={custom.paragraphSpacing}
                  onChange={(event) => handleOptionChange("paragraphSpacing", Number(event.target.value))}
                />
              </div>

              <div className="field">
                <label htmlFor="margin">Page margin (cm)</label>
                <input
                  id="margin"
                  type="number"
                  min={1.5}
                  max={4}
                  step={0.25}
                  value={custom.margin}
                  onChange={(event) => handleOptionChange("margin", Number(event.target.value))}
                />
              </div>

              <div className="field">
                <label htmlFor="justification">Paragraph alignment</label>
                <select
                  id="justification"
                  value={custom.justification}
                  onChange={(event) => handleOptionChange("justification", event.target.value as FormatterOptions["justification"])}
                >
                  {justificationOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </details>

          <div className="actions">
            <button type="submit" className="primary" disabled={status.state === "formatting"}>
              {status.state === "formatting" ? "Formatting…" : "Format document"}
            </button>
            {status.state === "ready" && (
              <a className="secondary" download={status.fileName} href={status.url}>
                Download {status.fileName}
              </a>
            )}
          </div>

          {status.state === "error" && <p className="error">{status.message}</p>}
          {status.state === "formatting" && <p className="muted">This can take a few seconds for large documents.</p>}
        </form>
      </section>
    </main>
  );
}
