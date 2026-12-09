# 🔐 Password Generator (C)

A console-based random password generator written in **C**, plus an interactive web version deployed on GitHub Pages. Choose the length and the character types, and it generates one or several strong passwords with a strength rating.

🌐 **Live Web App (GitHub Pages):** https://kaushalsumyythh-gif.github.io/password-generator-/

---

## ✨ Features

- 🔢 **Custom length** from 6 to 64 characters
- 🔤 **Choose character types**: uppercase, lowercase, digits and symbols
- 📋 **Generate up to 10 passwords** at once
- 💪 **Strength rating**: Weak, Medium or Strong
- ✅ **At least one character from every selected type** is guaranteed in each password
- 🛡️ **Input validation**: invalid numbers, empty input and "no character type selected" are all handled
- 🔁 Generate again without restarting the program

---

## 🧠 C Concepts Used

| Concept | Where it is used |
|---|---|
| **Strings** | Character sets (`"ABC..."`), the combined character pool, and the generated password |
| **Loops** | Filling and shuffling each password, validating input, repeating the program |
| **Random Functions** | `srand(time(NULL))` seeds the generator and `rand()` picks characters |
| Functions | `generatePassword`, `strengthOf`, `randBelow` and input helpers |
| Arrays | Character buffers for passwords and the pool |

---

## 📁 Project Structure

```
password-generator-/
├── password_generator.c   # Complete C source code
├── index.html              # GitHub Pages web interface
├── style.css               # Responsive accessible styling
├── app.js                  # Client-side generator using crypto.getRandomValues()
├── Makefile                # Build shortcuts for the C program
├── .gitignore              # Ignores compiled files
└── README.md               # Project documentation
```

---

## ▶️ How to Run

### Requirements
A C compiler such as **GCC** (on Windows, install [MinGW](https://www.mingw-w64.org/) or use Code::Blocks / Dev-C++).

### Compile and run

```bash
git clone https://github.com/<your-username>/password-generator.git
cd password-generator

gcc password_generator.c -o password_generator
./password_generator          # on Windows: password_generator.exe
```

Or with `make`:

```bash
make
make run
```

---

## 🖥️ Sample Output

```
=====================================
        PASSWORD GENERATOR
=====================================

Password length (6-64): 16
Include uppercase letters (A-Z)? (y/n): y
Include lowercase letters (a-z)? (y/n): y
Include digits (0-9)? (y/n): y
Include symbols (!@#$...)? (y/n): y
How many passwords (1-10): 3

Generated passwords (strength: Strong)
-------------------------------------
 1. u8]a{41*N=OQpYHD
 2. .TDD<8[{1Q?klu-A
 3. omH:vL9]3f$k%rdc

Generate more passwords? (y/n): n

Thank you for using the Password Generator.
```

---

## ⚙️ How It Works

1. The program joins the selected character sets (uppercase, lowercase, digits, symbols) into one pool string.
2. It places **one random character from each selected set** first, so every chosen type is guaranteed to appear.
3. It fills the remaining positions with random characters from the full pool.
4. It **shuffles** the result (Fisher-Yates shuffle), so the guaranteed characters are not always at the start.
5. The strength rating depends on the length and how many character types were used.

| Rating | Meaning |
|---|---|
| Weak | Short password and/or very few character types |
| Medium | Reasonable length with some variety |
| Strong | Long password (12+) using several character types |

---

## ⚠️ Note on Security

`rand()` is fine for a learning project, but it is **not cryptographically secure**. Real password managers use a secure random source provided by the operating system (for example `/dev/urandom` on Linux). Do not use passwords from this program for important accounts.

---

## 🚀 Future Improvements

- Use a cryptographically secure random source
- Exclude look-alike characters (such as `O`, `0`, `l`, `1`)
- Save generated passwords to a file
- Passphrase mode (random words)
- Password strength checker for passwords the user types in

---

## 🙏 Acknowledgement

Thank you to **[Sir's Name]** for the guidance and support throughout this project.

---

## 👤 Author

**[Your Name]**
🔗 [LinkedIn](https://www.linkedin.com/in/your-profile) | 💻 [GitHub](https://github.com/your-username)

---

⭐ If you found this project useful, consider giving it a star!
