import mammoth from "mammoth";
import Papa from "papaparse";
import { PDFParse } from "pdf-parse";
import { NextResponse } from "next/server";

const SUPPORTED = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/csv",
  "image/png",
  "image/jpeg",
  "image/webp",
];

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  if (!SUPPORTED.includes(file.type)) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  let textContent = "";

  if (file.type === "application/pdf") {
    const parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText();
    textContent = parsed.text;
    await parser.destroy();
  } else if (
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const parsed = await mammoth.extractRawText({ buffer });
    textContent = parsed.value;
  } else if (file.type === "text/csv") {
    const parsed = Papa.parse<string[]>(buffer.toString("utf8"), { skipEmptyLines: true });
    textContent = parsed.data.map((row) => row.join(",")).join("\n");
  } else if (file.type.startsWith("text/")) {
    textContent = buffer.toString("utf8");
  }

  const payload = {
    name: file.name,
    type: file.type,
    size: file.size,
    textContent,
    previewUrl: file.type.startsWith("image/")
      ? `data:${file.type};base64,${buffer.toString("base64")}`
      : undefined,
  };

  return NextResponse.json({ file: payload });
}
