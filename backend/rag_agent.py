import os
from langchain_community.vectorstores import PGVector
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import SystemMessage, HumanMessage
from llm_config import get_llm

def get_retriever():
    DATABASE_URL = os.getenv("DATABASE_URL")
    if DATABASE_URL.startswith("postgres://"):
        DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)
        
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    
    store = PGVector(
        connection_string=DATABASE_URL,
        embedding_function=embeddings,
        collection_name="lennys_podcast",
    )
    # Fetch top 5 relevant chunks
    return store.as_retriever(search_kwargs={"k": 5})

def handle_chat(message: str, use_local_llm: bool, history: list = None):
    if history is None:
        history = []
        
    llm = get_llm(use_local_llm)
    retriever = get_retriever()
    
    # 1. Retrieve Context
    print("Retrieving context...")
    docs = retriever.invoke(message)
    context_text = "\n\n".join([f"Source ({doc.metadata.get('episode', 'Unknown')}):\n{doc.page_content}" for doc in docs])
    
    # 2. Check if it's asking for a Ship 30 for 30 essay
    is_ship_30 = "ship 30" in message.lower() or "essay" in message.lower()
    
    if is_ship_30:
        system_prompt = """You are a highly skilled writer specializing in the "Ship 30 for 30" framework.
        Your task is to write an essay of approximately 1,250 words based on the provided context from Lenny's Podcast.
        
        Requirements:
        1. A strong hook and clear narrative progression.
        2. Skimmable formatting with headings, bullets, and selective bold emphasis.
        3. A specific, useful takeaway.
        4. Claims MUST be grounded in the provided transcript knowledge base.
        5. Output the essay wrapped in Markdown format.
        
        Context from Lenny's Podcast:
        {context}
        """
    else:
        system_prompt = """You are "The Lenny Growth Assistant", an AI expert in product management and growth.
        You must answer the user's questions STRICTLY based on the provided transcripts from Lenny's Podcast.
        If the context does not contain the answer, acknowledge that you don't know based on the available material.
        Always cite the episode name when providing information.
        If the user asks to generate HTML or Markdown artifacts, wrap the raw code in a markdown codeblock.
        
        Context from Lenny's Podcast:
        {context}
        """

    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        MessagesPlaceholder(variable_name="history"),
        ("human", "{question}")
    ])
    
    chain = prompt | llm
    
    print("Generating response...")
    response = chain.invoke({
        "context": context_text,
        "history": history,
        "question": message
    })
    
    return response.content, context_text
