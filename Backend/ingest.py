# Backend/ingest.py
import os
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import DirectoryLoader
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

DATA_PATH = "../Data"
DB_PATH = "vectorstore"

def create_vector_db():
    if not os.path.exists(DATA_PATH) or not any(f.endswith('.txt') for f in os.listdir(DATA_PATH)):
        print(f"Error: The '{DATA_PATH}' directory is missing or empty.")
        return

    print(f"--- Loading documents from '{DATA_PATH}' ---")
    loader = DirectoryLoader(DATA_PATH, glob="*.txt", show_progress=True)
    documents = loader.load()
    
    if not documents:
        print("Error: No documents loaded. Your .txt files might be empty.")
        return
        
    print(f"--- Loaded {len(documents)} document(s). ---")
    
    print("--- Splitting documents into chunks... ---")
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    chunks = text_splitter.split_documents(documents)
    print(f"--- Split into {len(chunks)} chunks. ---")

    print("--- Creating embeddings (this may take a few minutes)... ---")
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={'device': 'cpu'}
    )
    
    print("--- Creating and saving the vector store... ---")
    db = FAISS.from_documents(chunks, embeddings)
    db.save_local(DB_PATH)
    print(f"--- Vector store created successfully at '{DB_PATH}'! ---")

if __name__ == "__main__":
    create_vector_db()