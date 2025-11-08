# Backend/app/main.py
# Backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
# Import all of your routers, including the new 'images' router
from app.routes import chats, health, images 

app = FastAPI(title="PetSpace API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, this should be your frontend's specific URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all the routers in your application to make their endpoints live
app.include_router(health.router)
app.include_router(chats.router)
app.include_router(images.router) # <-- This is the new line that activates the image upload endpoint

@app.get("/")
def read_root():
    return {"Welcome": "PetSpace API is running!"}
