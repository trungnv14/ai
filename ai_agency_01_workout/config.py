import os
import dotenv

dotenv.load_dotenv()

SEED = 41

# Cấu hình cho Groq API (AI miễn phí)
config_list = [
    {
        "model": "llama-3.1-70b-versatile",  # Model miễn phí tốt nhất từ Groq
        "api_key": os.getenv("GROQ_API_KEY"),
        "base_url": "https://api.groq.com/openai/v1",
    }
]

# Backup models từ Groq (nếu model chính không hoạt động)
backup_config_list = [
    {
        "model": "llama-3.1-8b-instant",  # Model nhanh hơn
        "api_key": os.getenv("GROQ_API_KEY"),
        "base_url": "https://api.groq.com/openai/v1",
    },
    {
        "model": "mixtral-8x7b-32768",  # Model thay thế
        "api_key": os.getenv("GROQ_API_KEY"),
        "base_url": "https://api.groq.com/openai/v1",
    }
]

# Backup: Cấu hình OpenAI nếu có
# config_list = [
#     {
#         "model": os.getenv("model_gpt_4", "gpt-4"),
#         "api_key": os.getenv("OPENAI_API_KEY"),
#     }
# ]

llm_config = {
    "config_list": config_list,
    "seed": SEED,
    "temperature": 0.7,
    "timeout": 60,  # Groq rất nhanh, 60s là đủ
    "max_tokens": 2048,  # Giới hạn token để tiết kiệm quota
}


