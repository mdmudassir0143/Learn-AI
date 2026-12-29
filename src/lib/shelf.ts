/** The weeks a project is built in. The product project's user talks start early, but the build is weeks 24 and 25. */
export function projectWeeks(when: string): [number, number] {
  const n = (when.match(/\d+/g) ?? []).map(Number);
  return n.length > 2 ? [n[n.length - 2], n[n.length - 1]] : [n[0] ?? 1, n[n.length - 1] ?? 1];
}

/** Library topics in the order the course reaches them. */
export const TOPIC_ORDER = ["Python and tools", "APIs and data", "AI and LLMs", "Agents", "Cloud and shipping", "Front end and product"];

/** Library topics, by resource name. A test checks every resource has one. */
export const TOPICS: Record<string, string> = {
  "Python asyncio": "Python and tools",
  "Transformer internals": "AI and LLMs",
  "Model API quickstart": "AI and LLMs",
  "Classification metrics": "AI and LLMs",
  "Retrieve and rerank": "AI and LLMs",
  "Prompt caching": "AI and LLMs",
  "Ragas metrics": "AI and LLMs",
  "DeepEval quickstart": "AI and LLMs",
  "LoRA basics": "AI and LLMs",
  "LangGraph workflows": "Agents",
  "MCP server tutorial": "Agents",
  "PydanticAI": "Agents",

  "Python official tutorial": "Python and tools", "The Missing Semester": "Python and tools", "Exercism Python track": "Python and tools", "pytest documentation": "Python and tools", "GitHub Skills": "Python and tools",
  "MDN: overview of HTTP": "APIs and data", "FastAPI tutorial": "APIs and data", "PostgreSQL tutorial": "APIs and data", "SQLBolt": "APIs and data", "OWASP API Security Top 10": "APIs and data", "Pydantic documentation": "APIs and data",
  "OpenAI API documentation": "AI and LLMs", "Anthropic documentation": "AI and LLMs", "DeepLearning.AI courses": "AI and LLMs", "pgvector": "AI and LLMs", "Ragas documentation": "AI and LLMs", "Langfuse documentation": "AI and LLMs",
  "OpenAI Agents SDK": "Agents", "LangGraph documentation": "Agents", "Model Context Protocol": "Agents",
  "Docker getting started": "Cloud and shipping", "AWS Skill Builder": "Cloud and shipping", "AWS getting started": "Cloud and shipping", "Amazon ECS developer guide": "Cloud and shipping", "GitHub Actions documentation": "Cloud and shipping",
  "TypeScript handbook": "Front end and product", "React: Learn": "Front end and product", "YC: How to talk to users": "Front end and product",
};
