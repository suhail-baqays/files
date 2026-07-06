/**
 * JsonLd
 * -------
 * Server Component (no "use client" — this never needs interactivity).
 * Emits WebApplication + FAQPage schema so that:
 *  - Traditional search (Google/Bing) can render rich results.
 *  - Generative engines (ChatGPT browsing, Perplexity, Claude web search)
 *    have a single, dense, unambiguous block describing what this tool
 *    does, what it costs, and how to use it — rather than having to infer
 *    it from marketing copy split across the page.
 */
export default function JsonLd() {
  const webApplication = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Qymny",
    alternateName: "قيّمني",
    url: "https://qymny.app",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "Qymny analyzes a resume against a job description and returns a 0-100 compatibility score with keyword-gap and ATS-readability feedback. Supports Arabic and English PDF resumes.",
    inLanguage: ["en", "ar"],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    potentialAction: {
      "@type": "UseAction",
      target: "https://qymny.app/api/analyze",
      name: "Analyze resume against a job description",
    },
  };

  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What file formats does Qymny accept for resumes?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Qymny accepts PDF resumes in both English and Arabic, including right-to-left layouts.",
        },
      },
      {
        "@type": "Question",
        name: "How is the compatibility score calculated?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "An LLM compares extracted resume content against the pasted job description across skills, experience level, and keyword overlap, then returns a 0-100 score with specific gaps.",
        },
      },
      {
        "@type": "Question",
        name: "Is my resume data stored?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Uploaded resumes are processed for the analysis request and are not retained beyond generating the score and feedback.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplication) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPage) }}
      />
    </>
  );
}
