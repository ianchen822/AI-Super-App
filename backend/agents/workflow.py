import os
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage
from agents.state import AgentState
from tools.agent_tools import all_tools

# Important: To use this mockup we assume OPENAI_API_KEY is ideally set, 
# but for MVP purposes we will make this runnable by gracefully failing or using a mock wrapper where possible.
# Here we'll configure it so it needs a real API key to actually run LangGraph, which is standard for LLM agents.

try:
    # Attempt to load ChatOpenAI, fallback to a dummy if none present or API key missing
    # But usually the user will provide it when running.
    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
    llm_with_tools = llm.bind_tools(all_tools)
except Exception as e:
    print(f"Warning: OpenAI LLM init failed: {e}. You will need to export OPENAI_API_KEY.")
    llm_with_tools = None

def route_tools(state: AgentState):
    messages = state["messages"]
    last_message = messages[-1]
    
    if state.get("is_cancelled", False):
        return END

    if last_message.tool_calls:
        return "tools"
    return END

def call_model(state: AgentState):
    if state.get("is_cancelled", False):
         return {"messages": []}

    messages = state["messages"]
    if llm_with_tools is None:
        return {"messages": [{"role": "assistant", "content": "LLM not configured. Export OPENAI_API_KEY."}]}
    
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}

workflow = StateGraph(AgentState)

workflow.add_node("agent", call_model)
workflow.add_node("tools", ToolNode(all_tools))

workflow.set_entry_point("agent")
workflow.add_conditional_edges("agent", route_tools, {"tools": "tools", END: END})
workflow.add_edge("tools", "agent")

app_graph = workflow.compile()
