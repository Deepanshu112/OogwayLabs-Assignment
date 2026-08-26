import os
import glob
from dotenv import load_dotenv
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import PGVector

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:vCem48CTFpfPK2FF@db.lkuiypwlmfygdaineppm.supabase.co:5432/postgres")
if not DATABASE_URL:
    raise ValueError("DATABASE_URL is not set")

# Ensure psycopg2 connection string format
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

DATA_DIR = r"E:\AI ASSIGNMENT\Data\lennys-podcast-transcripts\episodes"

def ingest_data():
    print("Loading transcripts...")
    markdown_files = glob.glob(os.path.join(DATA_DIR, "*", "transcript.md"))
    
    documents = []
    for file_path in markdown_files:
        loader = TextLoader(file_path, encoding='utf-8')
        # Add metadata (like episode name from folder)
        episode_name = os.path.basename(os.path.dirname(file_path))
        docs = loader.load()
        for doc in docs:
            doc.metadata["episode"] = episode_name
        documents.extend(docs)
    
    print(f"Loaded {len(documents)} transcripts.")

    print("Splitting texts into chunks...")
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len
    )
    chunks = text_splitter.split_documents(documents)
    print(f"Created {len(chunks)} chunks.")

    print("Loading HuggingFace Embeddings (this might take a minute on first run)...")
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

    print("Connecting to PostgreSQL and creating collection...")
    # Initialize the vector store and clean up any failed previous runs
    store = PGVector(
        connection_string=DATABASE_URL,
        embedding_function=embeddings,
        collection_name="lennys_podcast",
        pre_delete_collection=True 
    )

    batch_size = 500
    total_chunks = len(chunks)
    
    print(f"Storing {total_chunks} chunks in PostgreSQL (pgvector) in batches of {batch_size}...")
    for i in range(0, total_chunks, batch_size):
        batch = chunks[i:i + batch_size]
        print(f"-> Inserting batch {i//batch_size + 1}/{(total_chunks + batch_size - 1)//batch_size}...")
        store.add_documents(batch)
    
    print("Ingestion complete! Data is ready for RAG.")
if __name__ == "__main__":
    ingest_data()
