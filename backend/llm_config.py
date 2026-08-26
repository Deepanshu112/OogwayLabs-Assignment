import os
from langchain_openai import ChatOpenAI
from langchain_anthropic import ChatAnthropic
from langchain_ollama import ChatOllama
from dotenv import load_dotenv

load_dotenv()

def get_llm(use_local: bool = True):
    if use_local:
        # Use local Ollama
        base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
        print(f"Using Local LLM at {base_url}")
        return ChatOllama(
            base_url=base_url,
            model="llama3.1",
            temperature=0
        )
    else:
        anthropic_api_key = os.getenv("ANTHROPIC_API_KEY")
        openai_api_key = os.getenv("OPENAI_API_KEY")
        
        if anthropic_api_key and anthropic_api_key != "your_anthropic_api_key_here":
            print("Using Cloud LLM: Anthropic Claude")
            return ChatAnthropic(
                model="claude-3-haiku-20240307",
                temperature=0,
                api_key=anthropic_api_key
            )
        elif openai_api_key and openai_api_key != "your_openai_api_key_here":
            print("Using Cloud LLM: OpenAI")
            return ChatOpenAI(
                model="gpt-3.5-turbo",
                temperature=0,
                api_key=openai_api_key
            )
        else:
            raise ValueError("No Cloud LLM API key provided in .env")
