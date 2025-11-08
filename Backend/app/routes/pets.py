from fastapi import APIRouter

router = APIRouter()

@router.get("/")
def get_pets():
    return {"message": "Pets route is working 🐶🐱"}
