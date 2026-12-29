export type Cert = {
  id: string; week: number; provider: string; name: string; tag: "Recommended" | "Optional" | "Top goal";
  /** Standard planning estimate in USD. Null means the local price must be checked. */ cost: number | null; lesson:number; target:string; price: string;
  when: string; why: string; exam: string; prep: string; link: string;
};
export type CertStatus = "" | "passed" | "skipped";
export const CERTS: Cert[] = [
  {
    "id": "pcep",
    "week": 4,
    "lesson": 19,
    "provider": "Python Institute",
    "name": "PCEP – Certified Entry-Level Python Programmer",
    "tag": "Optional",
    "cost": null,
    "when": "Review the expense tracker after week 4.",
    "why": "Use this if you want a separate checkpoint for Python fundamentals.",
    "exam": "Entry-level Python exam. Review the provider syllabus before booking.",
    "prep": "Write a small file loader and explain a failing test without hints.",
    "target": "Can you recover from a malformed file and preserve valid records?",
    "link": "https://pythoninstitute.org/pcep",
    "price": "Check fee"
  },
  {
    "id": "github",
    "week": 9,
    "lesson": 43,
    "provider": "GitHub",
    "name": "GitHub Foundations",
    "tag": "Optional",
    "cost": null,
    "when": "After week 9, once you have used pull requests and CI.",
    "why": "Useful when collaboration is a gap in your portfolio.",
    "exam": "Foundational exam covering GitHub workflows.",
    "prep": "Follow the official learning path and review failed workflow runs.",
    "target": "Can you explain a pull request, a review and a failed check?",
    "link": "https://learn.microsoft.com/en-us/credentials/certifications/github-foundations/",
    "price": "Check fee"
  },
  {
    "id": "claude-api",
    "week": 12,
    "lesson": 55,
    "provider": "Claude Academy",
    "name": "Building with the Claude API",
    "tag": "Recommended",
    "cost": 0,
    "when": "After week 12. By then you've called an LLM or replayed responses and checked structured output.",
    "why": "Apply your invoice pipeline to another model provider.",
    "exam": "Self-paced provider course. API exercises can incur usage charges.",
    "prep": "Review request limits, tool use, structured responses and failure handling.",
    "target": "Can you compare two prompts with the same labelled examples?",
    "link": "https://academy.claude.com/courses/building-with-the-claude-api",
    "price": "Free"
  },
  {
    "id": "aws-aif",
    "week": 15,
    "lesson": 70,
    "provider": "AWS",
    "name": "AWS Certified AI Practitioner",
    "tag": "Recommended",
    "cost": 100,
    "when": "After week 15, compare your work with the official exam guide.",
    "why": "Use this route for AWS vocabulary and foundational AI concepts.",
    "exam": "Foundational certification exam. Course progress is a suggested study milestone.",
    "prep": "Review AWS services, responsible AI and the official practice material.",
    "target": "Can you distinguish retrieval, generation and safety checks?",
    "link": "https://aws.amazon.com/certification/certified-ai-practitioner/",
    "price": "$100"
  },
  {
    "id": "databricks-genai",
    "week": 15,
    "lesson": 74,
    "provider": "Databricks",
    "name": "Databricks Certified Generative AI Engineer Associate",
    "tag": "Optional",
    "cost": 200,
    "when": "After week 15 if your target stack includes Databricks.",
    "why": "Practise platform-specific evaluation and deployment.",
    "exam": "Associate certification exam. Confirm the current guide and prerequisites.",
    "prep": "Map the RAG project to the provider learning path and practise in a test workspace.",
    "target": "Can you explain where indexing, serving and evaluation run?",
    "link": "https://www.databricks.com/learn/certification/genai-engineer-associate",
    "price": "$200"
  },
  {
    "id": "aws-dva",
    "week": 17,
    "lesson": 69,
    "provider": "AWS",
    "name": "AWS Certified Developer – Associate",
    "tag": "Recommended",
    "cost": 150,
    "when": "After the web deployment in week 17, review cloud development topics.",
    "why": "Focuses on the engineering behind the deployed app.",
    "exam": "Associate certification exam. Check the active version and regional price on the official page.",
    "prep": "Use the official exam guide and rehearse troubleshooting a deployment.",
    "target": "Can you roll back a release and identify its failure from logs?",
    "link": "https://aws.amazon.com/certification/certified-developer-associate/",
    "price": "$150"
  },
  {
    "id": "hf-agents",
    "week": 19,
    "lesson": 94,
    "provider": "Hugging Face",
    "name": "AI Agents Course certificate",
    "tag": "Recommended",
    "cost": 0,
    "when": "After building and testing your workflow in week 19.",
    "why": "Apply your agent to an independently scored task.",
    "exam": "Course certificate with a final assignment. Check the final unit for current requirements.",
    "prep": "Complete the relevant units and the final benchmark. Model usage may cost extra.",
    "target": "Can you reproduce a completed task and describe why another failed?",
    "link": "https://huggingface.co/learn/agents-course/en/unit0/introduction",
    "price": "Free"
  },
  {
    "id": "claude-mcp",
    "week": 20,
    "lesson": 96,
    "provider": "Claude Academy",
    "name": "Introduction to Model Context Protocol",
    "tag": "Recommended",
    "cost": 0,
    "when": "After the local server work in week 20.",
    "why": "Compare your implementation with the provider tutorial.",
    "exam": "Self-paced course. Confirm the completion requirements with Claude Academy.",
    "prep": "Review tool discovery, resource boundaries and client error handling.",
    "target": "Can you explain one successful call and one rejected request?",
    "link": "https://academy.claude.com/courses/introduction-to-model-context-protocol",
    "price": "Free"
  },
  {
    "id": "langchain-lcae",
    "week": 21,
    "lesson": 104,
    "provider": "LangChain",
    "name": "LangChain Certified Agent Engineer",
    "tag": "Recommended",
    "cost": 99,
    "when": "After week 21, if you plan to use the LangChain ecosystem.",
    "why": "Extends your agent project with deployment and monitoring practice.",
    "exam": "Proctored exam. The provider lists 40 questions and 120 minutes.",
    "prep": "Review the Academy prerequisites and take the official practice exam.",
    "target": "Can you connect a failing evaluation to a production trace?",
    "link": "https://academy.langchain.com/pages/certifications-lcae",
    "price": "$99"
  },
  {
    "id": "azure-ai-103",
    "week": 21,
    "lesson": 98,
    "provider": "Microsoft",
    "name": "Azure AI Apps and Agents Developer Associate",
    "tag": "Optional",
    "cost": null,
    "when": "After week 21 if you plan to build on Azure.",
    "why": "Use this as an alternative cloud track.",
    "exam": "Role-based exam. Pricing depends on your region.",
    "prep": "Follow the official study guide for Azure services and deployment.",
    "target": "Can you map your agent architecture to the target platform?",
    "link": "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-apps-and-agents-developer-associate/",
    "price": "Check fee"
  },
  {
    "id": "aws-aip",
    "week": 25,
    "lesson": 121,
    "provider": "AWS",
    "name": "AWS Certified Generative AI Developer – Professional",
    "tag": "Top goal",
    "cost": 300,
    "when": "Consider after week 25 and relevant hands-on experience.",
    "why": "A longer-term AWS goal for engineers responsible for production systems.",
    "exam": "Professional certification exam. Check the experience guidance before booking.",
    "prep": "Use the provider readiness assessment. Defer the exam if you need more time on real workloads.",
    "target": "Can you defend cost, access controls, failure handling and rollout decisions?",
    "link": "https://aws.amazon.com/certification/certified-generative-ai-developer-professional/",
    "price": "$300"
  }
];

/** Weeks finished in order from week 1: every lesson done. */
export function weeksDone(weeks: { lessons: { n: number }[] }[], finished: Set<number>): number {
  let done = 0;
  for (const w of weeks) { if (w.lessons.every((l) => finished.has(l.n))) done++; else break; }
  return done;
}

/** The first certification, in week order, that is neither passed nor skipped. */
export const nextCert = (status: Record<string, CertStatus>) => CERTS.find((c) => !status[c.id]);
