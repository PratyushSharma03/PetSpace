# Backend/app/routes/chats.py
from fastapi import APIRouter
from app.models import PetDetailsRequest, ChatRequest, PetContext
from app.services.rag import get_rag_response
import re

router = APIRouter()

@router.post("/api/generate", tags=["Generator"])
async def generate_pet_care_plan(details: PetDetailsRequest):
    """
    Generates a structured pet care plan using the RAG service.
    """
    query = (
        f"Generate a detailed but concise pet care plan for a {details.breed} "
        f"with the following details: Age is {details.age} years, weight is {details.weight} kg, and lifestyle is {details.lifestyle}. "
        f"Your response MUST include four sections. Start each section with a heading on its own line: '### Food', '### Health', '### Activity', and '### Grooming & Tips'. "
        f"For each section, format the information using clear bullet points (e.g., using '*' or '-')."
    )
    
    # This provides the empty context needed by the new RAG service for the initial "Generate" click.
    raw_response = get_rag_response(
        query=query,
        chat_history=[],
        pet_details=PetContext(**details.dict())
    )
    
    # This parser converts the AI's bulleted text into clean HTML for the frontend
    def parse_section(section_name, text):
        pattern = re.compile(f"### {section_name}(.*?)(?=\n###|$)", re.DOTALL | re.IGNORECASE)
        match = pattern.search(text)
        
        if not match:
            return "<p>No specific information found in the knowledge base.</p>"

        content = match.group(1).strip()
        lines = [line.strip() for line in content.split('\n') if line.strip()]
        
        html_output = ""
        in_list = False
        for line in lines:
            if line.startswith('* ') or line.startswith('- '):
                if not in_list:
                    html_output += "<ul>"
                    in_list = True
                list_item = line[2:].strip()
                html_output += f"<li>{list_item}</li>"
            else:
                if in_list:
                    html_output += "</ul>"
                    in_list = False
                html_output += f"<p>{line}</p>"
        
        if in_list:
            html_output += "</ul>"
            
        return html_output if html_output else "<p>No specific information found.</p>"

    parsed_response = {
        "food": parse_section("Food", raw_response),
        "health": parse_section("Health", raw_response),
        "activity": parse_section("Activity", raw_response),
        "grooming": parse_section("Grooming & Tips", raw_response)
    }

    return parsed_response

@router.post("/api/chat", tags=["Chat"])
async def handle_chat_message(request: ChatRequest):
    """
    Handles a conversational message, using chat history and pet details as context for the AI.
    """
    response = get_rag_response(
        query=request.text,
        chat_history=request.chat_history,
        pet_details=request.pet_details
    )
    return {"reply": response}

