import os
import re

mapping = {
    r'bg-slate-950': 'bg-background',
    r'bg-slate-900/50': 'bg-card',
    r'bg-slate-900': 'bg-card',
    r'border-slate-800': 'border-border',
    r'border-slate-700': 'border-border',
    r'border-slate-600': 'border-border',
    r'text-slate-100': 'text-foreground',
    r'text-slate-200': 'text-foreground',
    r'text-slate-300': 'text-foreground/90',
    r'text-slate-400': 'text-muted-foreground',
    r'text-slate-500': 'text-muted-foreground',
    r'text-slate-600': 'text-muted-foreground',
    r'bg-slate-800/50': 'bg-secondary/50',
    r'bg-slate-800': 'bg-secondary',
    r'hover:bg-slate-800': 'hover:bg-secondary',
    r'hover:bg-slate-700': 'hover:bg-secondary/80',
    r'placeholder-slate-600': 'placeholder:text-muted-foreground',
    r'placeholder-slate-500': 'placeholder:text-muted-foreground',
    r'text-slate-900': 'text-foreground',
}

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original = content
    for pattern, replacement in mapping.items():
        content = re.sub(r'\b' + pattern + r'\b', replacement, content)
        
    if original != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")

def main():
    src_dir = r"c:\Users\Admin\Downloads\P1\phishguard-pro\src"
    for root, dirs, files in os.walk(src_dir):
        for file in files:
            if file.endswith(('.tsx', '.ts')):
                process_file(os.path.join(root, file))

if __name__ == '__main__':
    main()
