import { NextResponse } from "next/server";
import { fetchDjerbaEnvironment } from "@/lib/google-apis";

export async function GET() {
  const data = await fetchDjerbaEnvironment();
  return NextResponse.json(data);
}
