from langchain_core.tools import tool
from services.websocket import manager
import asyncio
import uuid

# Backend Tools (Data)
@tool
def search_products(query: str) -> str:
    """Search for products in the backend database. ALWAYS translate the user query to English first before searching, as the database is in English. Call this first before adding anything to cart!"""
    from agents.state import MOCK_PRODUCTS
    results = [p for p in MOCK_PRODUCTS if query.lower() in p["name"].lower()]
    return str(results) if results else "No products found."

# Frontend Interaction Tools
@tool
async def type_search(query: str) -> str:
    """Enter text into the main search bar on the UI."""
    step_id = str(uuid.uuid4())
    await manager.broadcast_step(step_id, f"Typing '{query}' into search bar...")
    await manager.broadcast_action("type_search", {"query": query})
    await asyncio.sleep(2)  # simulate human speed
    await manager.broadcast_step_complete(step_id)
    return "Search bar filled"

@tool
async def click_add_to_cart(product_id: str, product_name: str, price: float) -> str:
    """Click the 'Add to Cart' button on a specific product card in the UI."""
    step_id = str(uuid.uuid4())
    await manager.broadcast_step(step_id, f"Clicking add to cart for {product_name}...")
    await manager.broadcast_action("click_add_to_cart", {
        "productId": product_id, 
        "productName": product_name,
        "price": price
    })
    await asyncio.sleep(1.5)
    await manager.broadcast_step_complete(step_id)
    return "Added to cart successfully"

@tool
async def open_cart() -> str:
    """Open the sidebar cart panel in the UI."""
    step_id = str(uuid.uuid4())
    await manager.broadcast_step(step_id, "Opening cart panel...")
    await manager.broadcast_action("open_cart", {})
    await asyncio.sleep(1)
    await manager.broadcast_step_complete(step_id)
    return "Cart panel opened"

@tool
async def click_checkout() -> str:
    """Click the checkout button inside the cart panel. Assumes cart is already open."""
    step_id = str(uuid.uuid4())
    await manager.broadcast_step(step_id, "Clicking checkout button...")
    await manager.broadcast_action("click_checkout", {})
    await asyncio.sleep(1)
    await manager.broadcast_step_complete(step_id)
    return "Checkout process triggered"

@tool
async def click_remove_from_cart(product_id: str) -> str:
    """Click the 'X' button in the cart panel to remove a specific product by its ID. Assumes the cart panel is already open. If you don't know the exact product_id, YOU MUST call search_products first to find it!"""
    step_id = str(uuid.uuid4())
    await manager.broadcast_step(step_id, f"Removing product (ID: {product_id}) from cart...")
    await manager.broadcast_action("click_remove_from_cart", {"productId": product_id})
    await asyncio.sleep(1)
    await manager.broadcast_step_complete(step_id)
    return "Product removed from cart"

@tool
async def navigate_home() -> str:
    """Click the site logo to navigate back to the home page and clear any active search results."""
    step_id = str(uuid.uuid4())
    await manager.broadcast_step(step_id, "Navigating back to home page...")
    await manager.broadcast_action("navigate_home", {})
    await asyncio.sleep(1)
    await manager.broadcast_step_complete(step_id)
    return "Navigated to home"

@tool
async def close_cart() -> str:
    """Close the cart panel."""
    step_id = str(uuid.uuid4())
    await manager.broadcast_step(step_id, "Closing cart panel...")
    await manager.broadcast_action("close_cart", {})
    await asyncio.sleep(1)
    await manager.broadcast_step_complete(step_id)
    return "Cart closed"

# Collection of all tools for the agent
all_tools = [
     search_products,
     type_search,
     click_add_to_cart,
     click_remove_from_cart,
     open_cart, 
     close_cart,
     click_checkout,
     navigate_home
]
