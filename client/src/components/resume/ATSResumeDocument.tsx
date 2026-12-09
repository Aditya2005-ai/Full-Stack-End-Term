import React from "react";
import {
  Document,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import {
  cleanResumeText,
  formatCompactNumber,
  sanitizeExternalUrl,
} from "@/lib/utils";
import type { PortfolioData } from "@/types/portfolio";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9.5,
    paddingTop: 28,
    paddingBottom: 26,
    paddingHorizontal: 34,
    color: "#111827",
    backgroundColor: "#FFFFFF",
    lineHeight: 1.35,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: "#D1D5DB",
    paddingBottom: 8,
    marginBottom: 10,
  },
  name: {
    fontFamily: "Helvetica-Bold",
    fontSize: 18,
    color: "#0B0D12",
    marginBottom: 2,
  },
  headline: {
    fontSize: 10,
    color: "#374151",
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    fontSize: 8.5,
    color: "#4B5563",
  },
  link: {
    color: "#3730A3",
    textDecoration: "none",
  },
  section: {
    marginBottom: 9,
  },
  sectionTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9.5,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: "#111827",
    borderBottomWidth: 0.75,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 2,
    marginBottom: 5,
  },
  summaryText: {
    fontSize: 9,
    color: "#1F2937",
  },
  itemBlock: {
    marginBottom: 6,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 8,
    marginBottom: 2,
  },
  itemTitle: {
    flex: 1,
    fontFamily: "Helvetica-Bold",
    fontSize: 9.5,
    color: "#111827",
  },
  itemMeta: {
    flexShrink: 0,
    fontSize: 8.5,
    color: "#4B5563",
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 1.5,
    paddingLeft: 4,
  },
  bulletDot: {
    width: 10,
    fontSize: 9,
    color: "#374151",
  },
  bulletText: {
    flex: 1,
    fontSize: 8.8,
    color: "#1F2937",
  },
  skillsLine: {
    fontSize: 8.8,
    color: "#1F2937",
  },
  footerNote: {
    marginTop: 6,
    fontSize: 7.5,
    color: "#6B7280",
    textAlign: "right",
  },
});

export function ATSResumeDocument({ data }: { data: PortfolioData }) {
  const visibleProjects = [...data.projects]
    .filter((p) => p.visible)
    .sort((a, b) => a.order - b.order)
    .slice(0, 4);
  const visibleExperiences = data.experiences.filter((e) => e.visible).slice(0, 3);
  const visibleEducation = data.education.filter((e) => e.visible).slice(0, 2);

  const githubUrl = sanitizeExternalUrl(data.profile.socials.github);
  const linkedinUrl = sanitizeExternalUrl(data.profile.socials.linkedin);
  const websiteUrl = sanitizeExternalUrl(data.profile.socials.website);

  return (
    <Document
      title={`${data.profile.name} — ATS Resume`}
      author={data.profile.name}
      subject={`ATS Resume for ${data.profile.targetRole}`}
    >
      {/* Single-column, zero-table, selectable-text 1-page ATS standard layout */}
      <Page size="A4" style={styles.page} wrap={false}>
        <View style={styles.header}>
          <Text style={styles.name}>{data.profile.name}</Text>
          <Text style={styles.headline}>{cleanResumeText(data.profile.headline)}</Text>
          <View style={styles.contactRow}>
            {data.profile.location && <Text>{data.profile.location}</Text>}
            {data.profile.socials.email && (
              <Text> | {data.profile.socials.email}</Text>
            )}
            {githubUrl && (
              <Text>
                {" "}
                | <Link src={githubUrl} style={styles.link}>github.com/{data.profile.handle}</Link>
              </Text>
            )}
            {linkedinUrl && (
              <Text>
                {" "}
                | <Link src={linkedinUrl} style={styles.link}>LinkedIn</Link>
              </Text>
            )}
            {websiteUrl && (
              <Text>
                {" "}
                | <Link src={websiteUrl} style={styles.link}>{websiteUrl.replace(/^https?:\/\//, "")}</Link>
              </Text>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Professional Summary</Text>
          <Text style={styles.summaryText}>{cleanResumeText(data.profile.bio)}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Technical Skills</Text>
          <Text style={styles.skillsLine}>
            Core Stack: {data.skills.join(" • ")}
          </Text>
        </View>

        {visibleExperiences.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience</Text>
            {visibleExperiences.map((exp) => (
              <View key={exp.id} style={styles.itemBlock}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>
                    {exp.role} — {exp.company}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {exp.startDate} – {exp.endDate}
                  </Text>
                </View>
                {exp.highlights.slice(0, 3).map((hl, idx) => (
                  <View key={idx} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{cleanResumeText(hl)}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Open Source & Engineering Projects</Text>
          {visibleProjects.map((proj) => {
            const rawBullets =
              proj.atsBullets.length > 0
                ? proj.atsBullets.slice(0, 2)
                : [proj.aiSummary || proj.description];
            const bullets = rawBullets.map((b) => cleanResumeText(b)).filter(Boolean);
            return (
              <View key={proj.id} style={styles.itemBlock}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>
                    {proj.name} ({proj.techStack.slice(0, 4).join(", ")})
                  </Text>
                  <Text style={styles.itemMeta}>
                    {formatCompactNumber(proj.stars)} stars{proj.liveUrl ? " · Live Demo" : ""}
                  </Text>
                </View>
                {bullets.map((b, idx) => (
                  <View key={idx} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{b}</Text>
                  </View>
                ))}
              </View>
            );
          })}
        </View>

        {visibleEducation.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {visibleEducation.map((edu) => (
              <View key={edu.id} style={styles.itemHeader}>
                <Text style={styles.itemTitle}>
                  {edu.degree}, {edu.field} — {edu.institution}
                </Text>
                <Text style={styles.itemMeta}>{edu.graduationYear}</Text>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.footerNote}>
          ATS Score {data.ats.total}/100 · Generated from public GitHub data
        </Text>
      </Page>
    </Document>
  );
}
