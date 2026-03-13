import os
import io
import json
import base64
import requests
from PIL import Image
from duckduckgo_search import DDGS

menu_items = [
    "Boondi Laddu", "Annammayya Laddu", "Korla Laddu", "Ragi Laddu", "Besan Laddu", "Mothichur Laddu", "Nuvvula Laddu (Chimni Laddu)", "Ravva Laddu", "Bandar Laddu", "Dri Fruit Laddu",
    "Sugar Goru Mithai", "Bellam Goru Maithai", "Bellam Sunnundalu", "Jangri", "Madatha Kaja", "Chitti Madatha Kaja", "Kakinada Gottam Kaja", "Pakam Kajjikaya", "Badusha", "Mysore Pak", "Milk Mysore Pak", "Vennamuddalu", "Bandar Halwa", "Bellam Gavvalu", "Bellam Kommulu", "Kajjikayalu (Garjalu)", "Ariselu", "Nuvvula Ariselu", "Kobbari Boorelu", "Kaju Barfi (Kaju Katli)", "Malai Puri", "Palakova", "Ajmeer Kalakand", "Horlicks Kalakand",
    "Bellam Namkeen", "Kara Boondi", "Agra Mixer", "Corn Mixer", "Palli Pakodi", "Ragi Chakodi", "Karam Chakodi", "Pappu Chakodi", "Vamu Chakodi", "Ribbon Pakodi", "Aaku Pakodi", "Sanna Karappusa (Save)", "Karam Chekkalu", "Pappu Chekkalu", "Murukulu", "Vamu Pusa", "Janthikalu",
    "Bellam Gavvalu Chikki", "Boondi Chikki", "Palli Chikki", "Nuvvula Chikki", "Avisaginjalu Chikki", "Kaju Chikki",
    "Karam Podulu", "Organic Honey", "Pure Buffalo Ghee", "Badam Milk", "Gulab Jamun", "Kala Jamun", "Special Junnu", "Ghee Poornam Bobbatlu", "Kova Bobbatlu", "Dry Fruit Putharekulu", "Mamidi Thandra (Mango Jelly)", "Regi Vadiyalu", "Godavari Pickel"
]

def fetch_and_process_image(query):
    try:
        with DDGS() as ddgs:
            results = list(ddgs.images(f"{query} traditional indian food sweet snack", max_results=1))
            if not results:
                return ""
            
            image_url = results[0]['image']
            
            headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"}
            response = requests.get(image_url, headers=headers, timeout=10)
            response.raise_for_status()
            
            img = Image.open(io.BytesIO(response.content))
            
            # Convert to RGB if necessary (e.g. RGBA or P)
            if img.mode != 'RGB':
                img = img.convert('RGB')
                
            # Crop to square
            width, height = img.size
            size = min(width, height)
            left = (width - size) / 2
            top = (height - size) / 2
            right = (width + size) / 2
            bottom = (height + size) / 2
            img = img.crop((left, top, right, bottom))
            
            # Resize
            img = img.resize((100, 100), Image.Resampling.LANCZOS)
            
            # Save to buffer as JPEG
            buffer = io.BytesIO()
            img.save(buffer, format="JPEG", quality=60)
            
            # Encode base64
            img_str = base64.b64encode(buffer.getvalue()).decode("utf-8")
            return f"data:image/jpeg;base64,{img_str}"
            
    except Exception as e:
        print(f"Error processing '{query}': {e}")
        return ""

output_data = {}
print("Starting image fetch process...")
for i, item in enumerate(menu_items):
    print(f"[{i+1}/{len(menu_items)}] Fetching image for: {item}")
    b64 = fetch_and_process_image(item)
    output_data[item] = b64

with open("fetched_images.json", "w") as f:
    json.dump(output_data, f, indent=4)

print("Finished saving to fetched_images.json")
