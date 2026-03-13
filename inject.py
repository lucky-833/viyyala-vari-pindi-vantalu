import json
import re

try:
    with open('fetched_images.json', 'r') as f:
        images = json.load(f)

    with open('script.js', 'r', encoding='utf-8') as f:
        js_content = f.read()

    for item_name, b64 in images.items():
        if not b64:
            continue
        # Find the exact item block and replace img: "" with img: "data:image..."
        # We need to escape the item name for regex
        escaped_name = re.escape(item_name)
        pattern = r'(\{ name: "' + escaped_name + r'", price: "[^"]+", img: )""( \})'
        js_content = re.sub(pattern, r'\g<1>"' + b64 + r'"\g<2>', js_content)

    with open('script.js', 'w', encoding='utf-8') as f:
        f.write(js_content)
    
    print("Successfully injected images into script.js")
except Exception as e:
    print("Error:", e)
