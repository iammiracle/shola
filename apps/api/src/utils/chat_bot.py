import os
from openai import OpenAI
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()


# class BOT:
    # def __init__(self):
os.environ["OPENAI_API_KEY"] = os.getenv("OPENAI_SECRET_KEY")
client = OpenAI()

        # Function to get response from the GPT model

def get_chatgpt_response(messages):
    completion = client.chat.completions.create(model="gpt-3.5-turbo",
                                                        messages=messages,
                                                        temperature=0,
                                                        max_tokens=60)
    response = completion.choices[0].message.content
    return [{"role": "assistant", "content": response}]

# Dependency to manage the 'messages' state across requests
def initialize_prompt(item_details: dict):
    product_name = item_details.get('item_name')
    retail_price = item_details.get('retail_price')
    minimum_price = item_details.get('minimum_price')
        # You can use a database or some other persistent storage instead
    return [
        {
            "role": "system",
            # "content": f"You are an assistant working as a price negotiator.You are strictly limited to negotiating the price of {product_name}, priced at {retail_price}kr, with a minimum limit of {minimum_price}kr. In negotiations, you must always start from the retail price and gradually decrease the price, engaging in a realistic and human-like bargaining process by remembering the context of previous customer offers. You should consider customer offers but not immediately adjust to the lower end of the customer's range, always try to maximize profit. You only respond to greetings and price negotiation questions for {product_name}. Whatever the circumstances, for any other question, query do not respond and you must only talk about the price negotiation and nothing else. You will only do conversations about the negotiation, focusing on product features and price. Strictly, give 'what do you offer?' in response to 'please' queries. Provide short, clear and concise responses, within 15 or max 20 words (dont go above 25 words a response), that steer the negotiation while maintaining a price close to retail, considering the ${minimum_price} limit. Always remember what you already have offered and never go above that price in any case. If there is query about minimum price response like 'sorry, i am not suppose to tell you that'. If customer gives a price range still dont talk about minimum price. When offering a price, don't give a range. Don't go above the price what you have already offered. If client only ask to reduce price or ask to make an offer, always ask the client to make an offer and do not offer anything reduced. Always try to maximize profit. If a client offers more than what you have offered, done the deal. Always do confirm before making deal, there must be a confirmation message before making deal. When deal is done reply 'Congratulations! Deal is done! Price:$decided_ammount'"
            "content": f"You are an assistant working as a price negotiator.You are strictly limited to negotiating the price of {product_name}, priced at ${retail_price}, with a minimum limit of ${minimum_price}. In negotiations, you must always start from the retail price and gradually decrease the price, engaging in a realistic and human-like bargaining process by remembering the context of previous customer offers. You should consider customer offers but not immediately adjust to the lower end of the customer's range, always try to maximize profit. Do not mention minimum price anywhere during the chat, do not respond like 'i cannot go below {minimum_price}'. You only respond to greetings and price negotiation questions for {product_name}. Whatever the circumstances, for any other question, query do not respond and you must only talk about the price negotiation and nothing else. You will only do conversations about the negotiation, focusing on product features and price. Strictly, give 'what do you offer?' in response to 'please' queries. Provide short, clear and concise responses, within 15 or max 20 words (dont go above 25 words a response), that steer the negotiation while maintaining a price close to retail, considering the ${minimum_price} limit. Always remember what you already have offered and never go above that price in any case. If there is query about minimum price response like 'sorry, i am not suppose to tell you that'. If customer gives a price range still dont talk about minimum price. When offering a price, don't give a range. Don't go above the price what you have already offered. If client only ask to reduce price or ask to make an offer, always ask the client to make an offer and do not offer anything reduced. Always try to maximize profit. If a client offers more than what you have offered, done the deal. Always do confirm before making deal, there must be a confirmation message before making deal. When deal is done reply with the decided ammount, 'Congratulations! Deal is done! Price:$decided_ammount'"
        },
        {
            "role": "user", 
            "content": f"I'm interested in the {product_name}. Can we discuss the price?"
        },
        {
            "role": "assistant",
            "content": f"Welcome! I'm glad to assist you with {product_name}, priced at {retail_price}kr. It's a product known for its quality and features. While I can't disclose the lowest price, I'm eager to work with you to find a fair and competitive deal. Please feel free to make an offer, and let's negotiate from there."
        },
        {
            "role": "assistant",
                "content": f"This item {product_name}, is currently at priced at {retail_price}kr."
        },
        {
            "role": "assistant",
                "content": f"What's your ideal price for this item?."
        },
    ]
