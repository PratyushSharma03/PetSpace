from fastapi import APIRouter, UploadFile, File, Form
from typing import Annotated
from app.services.vision import analyze_image_with_prompt

router = APIRouter()

@router.post("/api/analyze-image", tags=["Vision"])
async def handle_image_analysis(
    prompt: Annotated[str, Form()], 
    image: Annotated[UploadFile, File()]
):
    """
    Receives an image and a prompt from the frontend, sends them 
    to the vision service for analysis, and returns the AI's response.
    """
    # Read the image data from the uploaded file
    image_data = await image.read()
    
    # Call the function in vision.py to get the analysis from the Gemini model
    analysis = analyze_image_with_prompt(image_data=image_data, prompt=prompt)
    
    return {"reply": analysis}