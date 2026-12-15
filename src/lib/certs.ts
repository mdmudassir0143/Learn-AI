// Certifications that match the course. Prices checked on each official page on 15 Dec 2026.
export type Cert = {
  id: string; week: number; provider: string; name: string; tag: "Recommended" | "Optional" | "Top goal";
  /** US dollars actually paid, after any AWS voucher. 0 means free. */ cost: number; price: string;
  when: string; why: string; exam: string; prep: string; link: string;
};
export type CertStatus = "" | "passed" | "skipped";
export const PRICES_CHECKED = "15 Dec 2026";

export const CERTS: Cert[] = [
  { id: "pcep", week: 4, provider: "Python Institute", name: "PCEP – Certified Entry-Level Python Programmer", tag: "Optional", cost: 69, price: "$69",
    when: "After week 4. Weeks 1 to 4 cover variables, loops, collections, functions and errors, which is the whole exam.",
    why: "A cheap first badge for your CV while you're early. Employers hiring for AI roles give it little weight, so skip it if money is tight.",
    exam: "35 questions, 50 minutes, 70% to pass. Online, with a proctor.",
    prep: "The free PCEP course on the Python Institute site and one practice test. About 4 to 6 hours.", link: "https://pythoninstitute.org/pcep" },
  { id: "github", week: 9, provider: "GitHub", name: "GitHub Foundations", tag: "Optional", cost: 99, price: "$99",
    when: "After week 9, once you've used branches, pull requests and GitHub Actions for CI.",
    why: "Shows you work the way teams do. It's free if you're a verified student on GitHub Education.",
    exam: "Multiple choice, online, with a proctor. It never needs renewing.",
    prep: "The free GitHub Foundations path on Microsoft Learn.", link: "https://learn.microsoft.com/en-us/credentials/certifications/github-foundations/" },
  { id: "claude-api", week: 12, provider: "Anthropic Academy", name: "Building with the Claude API", tag: "Recommended", cost: 0, price: "Free",
    when: "After week 12. By then you've called an LLM, handled its errors, written your first evals and returned structured output.",
    why: "It's the API you use in this course. A free certificate from the company that makes the model, and it matches AI engineer job posts.",
    exam: "A self-paced course with quizzes. You get a certificate when you complete it.",
    prep: "Nothing beyond weeks 11 and 12. Plan 2 or 3 sittings.", link: "https://anthropic.skilljar.com/claude-with-the-anthropic-api" },
  { id: "aws-aif", week: 15, provider: "AWS", name: "AWS Certified AI Practitioner (AIF-C01)", tag: "Recommended", cost: 100, price: "$100",
    when: "After week 15. You've deployed to AWS and built, traced and evaluated a RAG app, which covers most of the exam.",
    why: "A recognised AI badge from the cloud you deploy to in this course. Passing it gives you 50% off your next AWS exam.",
    exam: "65 questions, 90 minutes. Valid for 3 years.",
    prep: "The free exam prep plan on AWS Skill Builder, then the official practice exam. About 15 hours.", link: "https://aws.amazon.com/certification/certified-ai-practitioner/" },
  { id: "databricks-genai", week: 15, provider: "Databricks", name: "Databricks Certified Generative AI Engineer Associate", tag: "Optional", cost: 200, price: "$200",
    when: "After week 15, but only if you're applying to companies that use Databricks.",
    why: "Strong for data-platform jobs. It covers RAG, evaluation and deployment on Databricks.",
    exam: "45 questions, 90 minutes. Valid for 2 years.",
    prep: "The free Databricks Academy learning path for this exam.", link: "https://www.databricks.com/learn/certification/genai-engineer-associate" },
  { id: "aws-dva", week: 17, provider: "AWS", name: "AWS Certified Developer – Associate (DVA-C03)", tag: "Recommended", cost: 75, price: "$75 with voucher",
    when: "After week 17, with your RAG app and its web interface live on AWS.",
    why: "Proves you can build and deploy, not only use AI. It's usually $150, and your AI Practitioner voucher halves it.",
    exam: "65 questions, 130 minutes. Valid for 3 years. This new version started on 1 Dec 2026.",
    prep: "The AWS Skill Builder exam prep plan, plus 2 to 3 weeks of practice questions. About 30 hours.", link: "https://aws.amazon.com/certification/certified-developer-associate/" },
  { id: "hf-agents", week: 19, provider: "Hugging Face", name: "AI Agents Course certificate", tag: "Recommended", cost: 0, price: "Free",
    when: "After week 19, once you've built a tool-calling agent and a LangGraph workflow.",
    why: "Free and well known in the AI community. Its LangGraph unit repeats week 19 from another angle.",
    exam: "Self-paced units with assignments. The certificate is free when you complete them.",
    prep: "Do Unit 1 and the LangGraph unit. Skip the smolagents and LlamaIndex units.", link: "https://huggingface.co/learn/agents-course/en/unit0/introduction" },
  { id: "claude-mcp", week: 20, provider: "Anthropic Academy", name: "Introduction to Model Context Protocol", tag: "Recommended", cost: 0, price: "Free",
    when: "After week 20, when you've built your own MCP integration.",
    why: "MCP shows up more and more in agent job posts. Free, and short.",
    exam: "A self-paced course. You get a certificate when you complete it.",
    prep: "Nothing beyond week 20.", link: "https://anthropic.skilljar.com/introduction-to-model-context-protocol" },
  { id: "langchain-lcae", week: 21, provider: "LangChain", name: "LangChain Certified Agent Engineer", tag: "Recommended", cost: 99, price: "$99",
    when: "After week 21, once you've built and scored a multi-agent workflow.",
    why: "Covers the whole life of an agent: build, test, deploy and monitor. It matches weeks 18 to 21 closely.",
    exam: "40 questions, 120 minutes, 28 of 40 to pass. One free retake. Valid for 24 months.",
    prep: "The free prerequisite courses on LangChain Academy, which the questions come from.", link: "https://academy.langchain.com/pages/certifications-lcae" },
  { id: "azure-ai-103", week: 21, provider: "Microsoft", name: "Azure AI Apps and Agents Developer Associate (AI-103)", tag: "Optional", cost: 165, price: "$165",
    when: "After week 21, but only if the jobs you want use Azure rather than AWS.",
    why: "Microsoft's developer exam for AI apps and agents. It replaced AI-102 in June 2026.",
    exam: "Online or at a test centre. The price depends on your country.",
    prep: "The free learning path on Microsoft Learn.", link: "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-apps-and-agents-developer-associate/" },
  { id: "aws-aip", week: 25, provider: "AWS", name: "AWS Certified Generative AI Developer – Professional (AIP-C01)", tag: "Top goal", cost: 150, price: "$150 with voucher",
    when: "After week 25, once your product is deployed and hardened. AWS suggests 2 years of cloud work, so book it when practice tests feel easy.",
    why: "The strongest AI engineering badge on this list. It shows you can ship production AI on AWS, which is what this course builds to.",
    exam: "75 questions, 180 minutes. Usually $300; your last AWS voucher halves it.",
    prep: "The AWS Skill Builder exam prep plan and the official practice exam. About 40 hours.", link: "https://aws.amazon.com/certification/certified-generative-ai-developer-professional/" },
];

export const NOT_LISTED: [string, string][] = [
  ["AWS Certified Cloud Practitioner ($100)", "AI Practitioner covers the same AWS basics plus AI, and gives you the same 50% voucher."],
  ["PCAP Python Associate ($295)", "Expensive, and AI employers judge your Python by your projects, not this exam."],
  ["Azure AI Fundamentals, AI-901 ($99)", "Repeats AWS AI Practitioner. Pick one cloud for fundamentals."],
  ["Google Cloud Generative AI Leader ($99)", "Written for managers and business roles, not engineers."],
];

/** Weeks finished in order from week 1: every lesson done. */
export function weeksDone(weeks: { lessons: { n: number }[] }[], finished: Set<number>): number {
  let done = 0;
  for (const w of weeks) { if (w.lessons.every((l) => finished.has(l.n))) done++; else break; }
  return done;
}

/** The first certification, in week order, that is neither passed nor skipped. */
export const nextCert = (status: Record<string, CertStatus>) => CERTS.find((c) => !status[c.id]);
