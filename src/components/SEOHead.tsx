import React, { useEffect } from "react";

interface SEOHeadProps {
  currentTab: string;
}

export default function SEOHead({ currentTab }: SEOHeadProps) {
  useEffect(() => {
    let title = "BATO SAM.NG — Digital Excellence. CAC Registration, Tech Academy & High-Speed Printing";
    let description = "BATOSAM.NG is Nigeria's premier digital hub offering AI-assisted CAC business registration, 100% tuition-free Jovibe Code Tech Academy, DocuPrint Station typesetting, and legal document binding in Lagos.";
    let canonicalUrl = "https://batosam.ng/";

    if (currentTab === "cac") {
      title = "CAC Business Registration Portal — BATO SAM.NG Nigeria";
      description = "Register your Business Name (₦25,000), Limited Liability Company (₦55,000), or NGO/Church (₦75,000) with AI-assisted feasibility checks and instant NIN validation on BATOSAM.NG.";
      canonicalUrl = "https://batosam.ng/#cac";
    } else if (currentTab === "printing") {
      title = "DocuPrint Station & Typesetting Hub — BATO SAM.NG Lagos";
      description = "High-speed color printing, academic thesis typesetting, APA/MLA reference formatting, hardcover gold foil binding (₦15,000), and spiral binding at BATO SAM.NG.";
      canonicalUrl = "https://batosam.ng/#printing";
    } else if (currentTab === "academy") {
      title = "Jovibe Code Tech Academy — 100% Free Tuition Tech Courses | BATOSAM.NG";
      description = "Join Jovibe Code Tech Academy at BATO SAM.NG. Free tuition courses in AI Vibe Coding, Fullstack Web Dev, UI/UX Design, CBT Prep, and Mobile App Engineering.";
      canonicalUrl = "https://batosam.ng/#academy";
    } else if (currentTab === "branding") {
      title = "AI Brand Identity & Name Generator Studio — BATO SAM.NG";
      description = "Generate available CAC corporate names, brand identity palettes, slogans, and live letterhead mockups with BATO SAM.NG AI Studio.";
      canonicalUrl = "https://batosam.ng/#branding";
    } else if (currentTab === "track") {
      title = "Order & Job Tracking Terminal — BATO SAM.NG";
      description = "Track your active CAC business filing status, printing order spooler, or student admission dossier in real time at BATO SAM.NG.";
      canonicalUrl = "https://batosam.ng/#track";
    } else if (currentTab === "notfound") {
      title = "Page Not Found (404) — BATO SAM.NG";
      description = "The requested digital service or page could not be located on Bato Sam Digital Hub.";
      canonicalUrl = "https://batosam.ng/";
    }

    // 1. Update Document Title
    document.title = title;

    // 2. Helper to set meta attribute
    const setMetaContent = (selector: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (el) {
        el.setAttribute("content", content);
      }
    };

    // 3. Helper to set canonical link tag
    let canonicalTag = document.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
    if (canonicalTag) {
      canonicalTag.setAttribute("href", canonicalUrl);
    } else {
      canonicalTag = document.createElement("link");
      canonicalTag.setAttribute("rel", "canonical");
      canonicalTag.setAttribute("href", canonicalUrl);
      document.head.appendChild(canonicalTag);
    }

    // 4. Update Meta Tags dynamically
    setMetaContent("meta[name='title']", title);
    setMetaContent("meta[name='description']", description);
    setMetaContent("meta[property='og:title']", title);
    setMetaContent("meta[property='og:description']", description);
    setMetaContent("meta[property='og:url']", canonicalUrl);
    setMetaContent("meta[name='twitter:title']", title);
    setMetaContent("meta[name='twitter:description']", description);
    setMetaContent("meta[name='twitter:url']", canonicalUrl);
  }, [currentTab]);

  return null;
}
