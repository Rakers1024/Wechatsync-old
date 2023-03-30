

from PIL import Image
import os
import hashlib

input_folder = "/Users/rakers/Library/Containers/com.macosgame.iwallpaperstatic/Data/Documents/OriginalImage/"   # 原始图片文件夹路径
output_folder = "./thumb/"  # 处理后图片文件夹路径
target_size = (1920, 1080)   # 目标大小

if not os.path.exists(output_folder):
    os.makedirs(output_folder)

for filename in os.listdir(input_folder):
    if not (filename.endswith('.png') or filename.endswith('.jpeg') or filename.endswith('.jpg')):
        continue

    try:
        with Image.open(os.path.join(input_folder, filename)) as img:
            width, height = img.size
            if width < height:
                new_width = target_size[0]
                new_height = int(height * new_width / width)
            else:
                new_height = target_size[1]
                new_width = int(width * new_height / height)

            resized_img = img.resize((new_width, new_height))
            cropped_img = resized_img.crop((0, 0, target_size[0], target_size[1]))

            # 获取文件的MD5哈希值，并用它作为新文件名
            hash_md5 = hashlib.md5(cropped_img.tobytes())
            new_filename = hash_md5.hexdigest() + '.jpg'

            cropped_img.save(os.path.join(output_folder, new_filename), 'JPEG', quality=95)

    except Exception as e:
        print(f"Error processing {filename}: {str(e)}")
