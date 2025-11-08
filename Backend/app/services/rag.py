# Backend/app/services/rag.py
import os
from dotenv import load_dotenv
from typing import List

# ⬇️ NEW import (replaces langchain_community.embeddings)
from langchain_huggingface import HuggingFaceEmbeddings

from langchain_community.vectorstores import FAISS
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser

from app.models import ChatMessage, PetContext

# Load the API key from the .env file
load_dotenv()
groq_api_key = os.environ.get("GROQ_API_KEY")

DB_PATH = "vectorstore"

PROMPT_TEMPLATE = """
You are PetSpace, a helpful and friendly AI pet care assistant.
Use the following context to answer the user's question. The context includes:
1. Current Pet Details: {pet_details_str}
2. Previous Conversation: {chat_history_str}
3. Relevant Knowledge from your database: {context}

Your goal is to provide a helpful, conversational, and accurate answer. If the user asks a follow-up question, use the pet details and conversation history to understand it (e.g., "he" refers to the dog described).

If the provided knowledge does not contain the answer, or if the question is not about pet care, you MUST politely say: "I'm sorry, I can only answer questions related to pet care."

---
CONTEXT:
- Current Pet Details: {pet_details_str}
- Previous Conversation:
{chat_history_str}
- Relevant Knowledge:
{context}
---

QUESTION:
{question}

ANSWER:
"""

def format_chat_history(history: List[ChatMessage]) -> str:
    if not history:
        return "No previous conversation."
    return "\n".join([f"- {msg.role.capitalize()}: {msg.text}" for msg in history])

def format_pet_details(details: PetContext) -> str:
    if not details or not getattr(details, "breed", None):
        return "No specific pet details provided yet."
    return (
        f"Breed: {details.breed}, "
        f"Age: {getattr(details, 'age', None) or 'N/A'} years, "
        f"Weight: {getattr(details, 'weight', None) or 'N/A'} kg, "
        f"Lifestyle: {getattr(details, 'lifestyle', None) or 'N/A'}"
    )

def initialize_services():
    # ✅ New embeddings import
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={"device": "cpu"}
    )

    # Load FAISS index
    db = FAISS.load_local(DB_PATH, embeddings, allow_dangerous_deserialization=True)
    retriever = db.as_retriever(search_kwargs={"k": 3})

    llm = ChatGroq(
        model_name="llama-3.1-8b-instant",
        groq_api_key=groq_api_key,
        temperature=0.3,
    )

    prompt = PromptTemplate(
        template=PROMPT_TEMPLATE,
        input_variables=["context", "question", "chat_history_str", "pet_details_str"],
    )

    # LCEL pipeline → string out
    llm_chain = prompt | llm | StrOutputParser()
    return retriever, llm_chain

# Singletons
retriever, llm_chain = initialize_services()

def get_rag_response(
    query: str,
    chat_history: List[ChatMessage] = [],
    pet_details: PetContext = None
) -> str:
    chat_history_str = format_chat_history(chat_history)
    pet_details_str = format_pet_details(pet_details)

    retrieved_docs = retriever.invoke(query)
    context_str = "\n\n".join([doc.page_content for doc in retrieved_docs])

    response = llm_chain.invoke({
        "context": context_str,
        "question": query,
        "chat_history_str": chat_history_str,
        "pet_details_str": pet_details_str,
    })
    return response
