import React from "react";
import { NextResponse } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { ATSResumeDocument } from "@/components/resume/ATSResumeDocument";
import { portfolioApi } from "@/lib/api";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const portfolio = await portfolioApi.getPublicPortfolioBySlug(slug);

  if (!portfolio || portfolio.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const buffer = await renderToBuffer(
    React.createElement(ATSResumeDocument, {
      data: portfolio,
    }) as unknown as React.ReactElement<DocumentProps>
  );
  const bytes = new Uint8Array(buffer);

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${portfolio.slug}-ats-resume.pdf"`,
      "Cache-Control": "public, max-age=60",
    },
  });
}
