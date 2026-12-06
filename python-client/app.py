import tkinter as tk
from tkinter import messagebox
import requests
from requests.auth import HTTPBasicAuth
import threading

API_URL = "http://localhost:8080/DarijaTranslator-1.0-SNAPSHOT/api/translate"

def call_api():
    text = input_text.get("1.0", tk.END).strip()
    user = user_entry.get().strip()
    pwd = pass_entry.get().strip()

    if not text:
        messagebox.showwarning("Attention", "Kteb chi texte bach t-tarjmo!")
        return
    if not user or not pwd:
        messagebox.showwarning("Attention", "Dkhel Username o Password dyal WildFly!")
        return

    btn_translate.config(state=tk.DISABLED, text="Translating...")
    output_text.config(state=tk.NORMAL)
    output_text.delete("1.0", tk.END)
    output_text.insert(tk.END, "Loading...")
    output_text.config(state=tk.DISABLED)

    def worker():
        try:
            response = requests.post(
                API_URL,
                json={"text": text},
                auth=HTTPBasicAuth(user, pwd),
                headers={"Content-Type": "application/json"},
                timeout=15
            )
            if response.status_code in (401, 403):
                result = f"Erreur Auth ({response.status_code}): Username wla Password ghalet!"
            elif response.status_code != 200:
                result = f"Erreur Serveur ({response.status_code}): {response.text}"
            else:
                result = response.json().get("translation", "Ma rja3 walo.")
        except Exception as e:
            result = f"Erreur Connexion: {e}"

        root.after(0, lambda: update_ui(result))

    threading.Thread(target=worker, daemon=True).start()

def update_ui(result):
    output_text.config(state=tk.NORMAL)
    output_text.delete("1.0", tk.END)
    output_text.insert(tk.END, result)
    output_text.config(state=tk.DISABLED)
    btn_translate.config(state=tk.NORMAL, text="Translate to Darija")

# --- Interface Graphique ---
root = tk.Tk()
root.title("🇲🇦 Darija Translator (Python GUI)")
root.geometry("500x520")
root.configure(bg="#f3f4f6")

tk.Label(root, text="🇲🇦 Darija Translator", font=("Segoe UI", 16, "bold"), bg="#f3f4f6", fg="#047857").pack(pady=10)

# Frame dyal Auth
auth_frame = tk.Frame(root, bg="#e5e7eb", padx=10, pady=8)
auth_frame.pack(fill=tk.X, padx=20, pady=5)

tk.Label(auth_frame, text="User:", bg="#e5e7eb").grid(row=0, column=0, padx=5)
user_entry = tk.Entry(auth_frame, width=15)
user_entry.insert(0, "admin")
user_entry.grid(row=0, column=1, padx=5)

tk.Label(auth_frame, text="Pass:", bg="#e5e7eb").grid(row=0, column=2, padx=5)
pass_entry = tk.Entry(auth_frame, width=15, show="*")
pass_entry.insert(0, "123456")
pass_entry.grid(row=0, column=3, padx=5)

# Input Text
tk.Label(root, text="Texte original:", font=("Segoe UI", 10, "bold"), bg="#f3f4f6").pack(anchor="w", padx=20, pady=(10, 2))
input_text = tk.Text(root, height=6, font=("Segoe UI", 11), bd=1, relief=tk.SOLID)
input_text.pack(fill=tk.X, padx=20)

# Bouton
btn_translate = tk.Button(root, text="Translate to Darija", font=("Segoe UI", 11, "bold"), bg="#059669", fg="white", command=call_api, cursor="hand2")
btn_translate.pack(fill=tk.X, padx=20, pady=15)

# Output Text
tk.Label(root, text="Tarjama b Darija:", font=("Segoe UI", 10, "bold"), bg="#f3f4f6").pack(anchor="w", padx=20, pady=(0, 2))
output_text = tk.Text(root, height=6, font=("Segoe UI", 11), bg="#ffffff", bd=1, relief=tk.SOLID, state=tk.DISABLED)
output_text.pack(fill=tk.X, padx=20)

root.mainloop()