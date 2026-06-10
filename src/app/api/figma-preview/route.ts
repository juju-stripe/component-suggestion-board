import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const fileKey = request.nextUrl.searchParams.get("fileKey");
  const nodeId = request.nextUrl.searchParams.get("nodeId");

  if (!fileKey || !nodeId) {
    return NextResponse.json({ error: "Missing fileKey or nodeId" }, { status: 400 });
  }

  const token = process.env.FIGMA_API_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "Figma API token not configured" }, { status: 500 });
  }

  const res = await fetch(
    `https://api.figma.com/v1/images/${fileKey}?ids=${encodeURIComponent(nodeId)}&format=png&scale=2`,
    { headers: { "X-Figma-Token": token }, next: { revalidate: 86400 } }
  );

  if (!res.ok) {
    return NextResponse.json({ error: "Figma API error" }, { status: res.status });
  }

  const data = await res.json();
  const imageUrl = data.images?.[nodeId];

  if (!imageUrl) {
    return NextResponse.json({ error: "No image returned" }, { status: 404 });
  }

  return NextResponse.json({ url: imageUrl }, {
    headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=43200" },
  });
}
