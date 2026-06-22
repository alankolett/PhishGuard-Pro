# pyrefly: ignore [missing-import]
from PIL import Image
# pyrefly: ignore [missing-import]
from pyzbar.pyzbar import decode
import io

def decode_qr(image_bytes: bytes) -> str:
    try:
        image = Image.open(io.BytesIO(image_bytes))
        decoded_objects = decode(image)
        if not decoded_objects:
            return None
        
        for obj in decoded_objects:
            if obj.type == 'QRCODE':
                return obj.data.decode('utf-8')
        return None
    except Exception as e:
        return None
