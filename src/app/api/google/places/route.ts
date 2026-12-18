import { NextRequest, NextResponse } from "next/server";
import { fetchNearbyPlaces } from "@/lib/google-apis";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") || "all";
  const result = await fetchNearbyPlaces(category);
  return NextResponse.json(result);
}
