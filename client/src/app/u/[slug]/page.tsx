import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicPortfolioView } from "@/components/public/PublicPortfolioView";
import { portfolioApi } from "@/lib/api";

interface PublicPortfolioPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PublicPortfolioPageProps): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await portfolioApi.getPublicPortfolioBySlug(slug);

  if (!portfolio || portfolio.status !== "PUBLISHED") {
    return {
      title: "Portfolio Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = `${portfolio.profile.name} (@${portfolio.profile.handle}) — Engineering Portfolio`;
  const description = `${portfolio.profile.headline}. ATS Score ${portfolio.ats.total}/100 · Built with GitFolio Studio.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      url: `/u/${portfolio.slug}`,
      images: [
        {
          url: portfolio.profile.avatarUrl,
          width: 400,
          height: 400,
          alt: portfolio.profile.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PublicPortfolioPage({
  params,
}: PublicPortfolioPageProps) {
  const { slug } = await params;
  const portfolio = await portfolioApi.getPublicPortfolioBySlug(slug);

  // Strictly enforce 404 for non-published or taken-down portfolios
  if (!portfolio || portfolio.status !== "PUBLISHED") {
    notFound();
  }

  return <PublicPortfolioView portfolio={portfolio} />;
}
