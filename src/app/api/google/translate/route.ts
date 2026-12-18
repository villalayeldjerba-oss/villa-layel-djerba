import { NextRequest, NextResponse } from "next/server";
import { translateWithGoogle } from "@/lib/google-apis";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const text = String(body.text || "").trim();
    const target = String(body.target || "fr").trim();
    if (!text) return NextResponse.json({ error: "Texte requis" }, { status: 400 });

    const res = await translateWithGoogle(text, target);
    return NextResponse.json(res);
  } catch (err) {
    console.error("[Google Translate API]", err);
    return NextResponse.json({ error: "Erreur de traduction" }, { status: 500 });
  }
}
