import { searchTool } from "../config/tavily.js";
import { chechAgentLimit } from "../config/agentLimit.js";
import { deductCredits } from "../utils/deductCredits.js";

export const searchAgent = async (state) => {
  try {
    await chechAgentLimit(state.userId, "search");
    const response = await searchTool.invoke({
      query: state.prompt,
    });
    await deductCredits(state.userId, "search");
    if (response?.error) {
      throw new Error(response.error);
    }
    const results = Array.isArray(response?.results) ? response.results : [];
    const images = Array.isArray(response?.images) ? response.images : [];
    return {
      ...state,
      searchResults: results,
      images,
    };
  } catch (error) {
    console.error("Search agent error:", error);
    return {
      ...state,
      searchResults: [],
      images: [],
      aiResponse: error?.data?.message || "Failed to search",
    };
  }
};
