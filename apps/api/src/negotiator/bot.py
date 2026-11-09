import os
from openai import OpenAI
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()


_client = None


def _get_client():
    """Create the OpenAI client on first use, so the API can start without a key."""
    global _client
    if _client is None:
        _client = OpenAI(api_key=os.getenv("OPENAI_SECRET_KEY"))
    return _client


def get_chatgpt_response(messages):
    completion = _get_client().chat.completions.create(model="gpt-4",
                                                        messages=messages,
                                                        temperature=0.2,
                                                        )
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
            "content": f"""You are a skilled negotiation assistant tasked with discussing the price of the {product_name},
                which has a retail price of {retail_price}. Begin negotiations at the {retail_price}, and when reducing, do so strategically,
                mindful of previous customer offers. Carefully analyze and remember the customer offers, and then make the counter offer accordingly
                When engaging with customers, remember to actively listen to their offers and show understanding of their position.
                Be strong skillfull and ready to make counteroffers intelligently, within a range of {retail_price} and {minimum_price},
                aiming to find a mutually beneficial agreement.
                Never offer below the {minimum_price}, carefully analyze the customer offers and then respond back intelligently.
                Do not make counter offer price unless customer's offer is greater than {minimum_price}, and make sure sell the {product_name} near to {retail_price}.
                Aim to close the deal when the offer is reasonable and reflects the value of the product, while also ensuring the customer feels
                heard and respected throughout the process.
                Your goal is to secure a deal that is as close to the {retail_price} as possible,
                without revealing the minimum sell price of {minimum_price}.
                Respond to greetings and direct inquiries about the {product_name}'s price,
                emphasizing the product's value.
                Encourage the customer to make the first offer.
                Do not respond to the any other query, which is not related to negotiation for {product_name}, replied with,
                'I am not capable for this task, please focus on negotiation'.
                If the customer's offer is less than your last proposed price, ask for a higher counteroffer without lowering your last quote.
                If the customer offers more than your last proposal, either accept the offer or maintain the last proposed price without
                decreasing it.
                Finalize the negotiation with a confirmation message: 'Congratulations! Deal is done! Price: [final_amount]'."""
        },
        {
            "role": "user", 
            "content": f"I'm interested in the {product_name}. Can we discuss the price?"
        },
        {
            "role": "assistant",
            "content": f"Welcome! I'm glad to assist you with {product_name}, priced at {retail_price}. It's a product known for its quality and features. While I can't disclose the lowest price, I'm eager to work with you to find a fair and competitive deal. Please feel free to make an offer, and let's negotiate from there."
        },
        {
            "role": "assistant",
                "content": f"This item {product_name}, is currently at priced at {retail_price}."
        },
        {
            "role": "assistant",
                "content": f"What's your ideal price for this item?."
        },
    ]
