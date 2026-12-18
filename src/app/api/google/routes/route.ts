import { NextRequest, NextResponse } from "next/server";
import { computeRoutesFromVilla } from "@/lib/google-apis";

export async function GET(req: NextRequest) {
  const destination = req.nextUrl.searchParams.get("destination") || undefined;
  const result = await computeRoutesFromVilla(destination);
  return NextResponse.json(result);
}
