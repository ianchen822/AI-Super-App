import logging
from typing import TypedDict, Annotated, Sequence, Optional
from langchain_core.messages import BaseMessage
from pydantic import BaseModel

# Represents the graph execution state
from langgraph.graph.message import add_messages

class AgentState(TypedDict):
    messages: Annotated[list[BaseMessage], add_messages]
    current_intent: str
    is_cancelled: bool

class WebAppIntent(BaseModel):
    query: str

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MOCK_PRODUCTS = [
    {"id": "p1", "name": "Wireless ANC Headphones", "price": 199.99},
    {"id": "p2", "name": "Minimalist Smartwatch", "price": 249.99},
    {"id": "p3", "name": "Ergonomic Office Chair", "price": 349.00},
    {"id": "p4", "name": "Mechanical Keyboard", "price": 129.50},
    {"id": "p5", "name": "Ceramic Coffee Mug", "price": 18.99},
    {"id": "p6", "name": "Leather Messenger Bag", "price": 89.99}
]
