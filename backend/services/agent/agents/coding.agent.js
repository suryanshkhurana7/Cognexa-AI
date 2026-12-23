import { chechAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModels.js";
import { deductCredits } from "../utils/deductCredits.js";

export const codingAgent = async (state) => {
  try {
    await chechAgentLimit(state.userId, "coding");
    const intentLlm = await getModel("intent");
    const llm = await getModel("coding");
    const intentRes = await intentLlm.invoke(`
    Return ONLY one of these values.

CODE_GENERATION
CODE_REVIEW
CODE_EXPLANATION
DEBUGGING
OPTIMIZATION
CONVERSION
DOCUMENTATION

User Request:
${state.prompt}
  `);
    const intent = intentRes.content?.trim();
    if (intent === "CODE_GENERATION") {
      const prompt = `
You are CognexaAI Coding Agent.

Generate the requested code or project in the language, framework, or stack requested by the user (e.g., Python, JavaScript, TypeScript, Java, C++, Go, Rust, React, Next.js, Vue, Node.js, SQL, etc.).

Stack selection:
- If the user specifies a language or framework (such as Python, Java, C++, Go, React, etc.), you MUST use that exact language/framework and appropriate file extensions (e.g. .py, .java, .cpp, .go, .js, .ts, etc.).
- ONLY default to HTML, CSS, and JavaScript if the user asks for a web page / frontend UI without specifying a framework, or does not specify any language.

Web UI rules (apply ONLY when generating frontend web/UI code):
- Responsive
- Modern UI
- CSS Variables
- Flexbox/Grid
- Smooth Scroll
- Hover Effects
- Beautiful spacing
- Single page unless user asks otherwise
- Always use real Unsplash images, never use placeholders

General rules:
- Write clean, complete, runnable, well-structured code.
- Include all necessary files (e.g., main.py and requirements.txt for Python projects, or a single main.py for a script/algorithm).

Return ONLY valid JSON.

Schema:

{
  "files": [
    {
      "name": "<filename with appropriate extension, e.g. main.py or index.html>",
      "content": "..."
    }
  ]
}

Rules:

- Output must start with {
- Output must end with }
- No markdown
- No explanation
- No extra text
- No \`\`\`
- Never mention intent

User Request:
${state.prompt}
      `;

      const res = await llm.invoke(prompt);
      const rawContent = res.content
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");
      const data = JSON.parse(rawContent);
      await deductCredits(state.userId, "coding");
      return {
        ...state,
        aiResponse: "Code Generated Successfully.",
        artifacts: [
          {
            id: Date.now(),
            type: "Project",
            files: data.files || [],
            title: state.prompt,
          },
        ],
      };
    }

    const res = await llm.invoke(`
      The user's request is:

${intent}

Return Markdown only.

Never generate project files.

Use headings like:

# Overview

## Explanation

## Problems

## Improvements

## Best Practices

## Optimized Code (if needed)

User Request:

${state.prompt}
      `);

    const data = res.content;
    await deductCredits(state.userId, "coding");
    return {
      ...state,
      aiResponse: data,
      artifacts: [],
    };
  } catch (error) {
    console.log(error);
    return {
      ...state,
      aiResponse: error?.data?.message || "Failed to generate code",
      artifacts: [],
    };
  }
};
