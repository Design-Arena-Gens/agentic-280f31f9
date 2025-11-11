import { NextRequest, NextResponse } from "next/server";
import { formatDocx, FormatOptions } from "@/lib/formatDocx";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function parseOptions(raw: FormDataEntryValue | null): FormatOptions {
  if (typeof raw !== "string") {
    throw new Error("Missing formatter options.");
  }

  const parsed = JSON.parse(raw) as Partial<FormatOptions>;
  const fallback: FormatOptions = {
    fontFamily: "Calibri",
    fontSize: 11,
    lineSpacing: 1.15,
    paragraphSpacing: 10,
    margin: 2.54,
    justification: "justify"
  };

  return {
    fontFamily: parsed.fontFamily ?? fallback.fontFamily,
    fontSize: typeof parsed.fontSize === "number" ? parsed.fontSize : fallback.fontSize,
    lineSpacing: typeof parsed.lineSpacing === "number" ? parsed.lineSpacing : fallback.lineSpacing,
    paragraphSpacing:
      typeof parsed.paragraphSpacing === "number" ? parsed.paragraphSpacing : fallback.paragraphSpacing,
    margin: typeof parsed.margin === "number" ? parsed.margin : fallback.margin,
    justification:
      parsed.justification === "left" || parsed.justification === "center" || parsed.justification === "justify"
        ? parsed.justification
        : fallback.justification
  };
}

function normalizeFilename(filename: string | undefined): string {
  if (!filename) {
    return "formatted-document.docx";
  }

  const clean = filename.replace(/[^a-z0-9.\-_]/gi, "_");
  if (!clean.toLowerCase().endsWith(".docx")) {
    return `${clean}.docx`;
  }
  return clean;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Upload a valid .docx file." }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith(".docx")) {
      return NextResponse.json({ error: "Only .docx files are supported." }, { status: 400 });
    }

    const options = parseOptions(formData.get("options"));

    const buffer = Buffer.from(await file.arrayBuffer());
    const formattedBuffer = await formatDocx(buffer, options);

    const suggestedName = normalizeFilename(
      `formatted-${file.name.replace(/\.docx$/i, "") || "document"}.docx`
    );

    return new NextResponse(formattedBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${suggestedName}"`,
        "x-filename": suggestedName
      }
    });
  } catch (error) {
    console.error("Formatting error", error);
    const message = error instanceof Error ? error.message : "Unexpected error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
