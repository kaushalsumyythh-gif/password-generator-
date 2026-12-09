/*
 * Password Generator
 * ------------------
 * A console-based random password generator written in C.
 *
 * C concepts used : Strings, Loops, Random Functions (rand, srand)
 * Features        : custom length, choose character types (uppercase,
 *                   lowercase, digits, symbols), generate several passwords
 *                   at once, simple strength rating.
 *
 * Note: rand() is fine for a learning project, but it is not
 * cryptographically secure. Real password managers use a secure
 * random source provided by the operating system.
 */

#include <ctype.h>
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MIN_LEN  6
#define MAX_LEN  64
#define MAX_POOL 128

static const char UPPER[]   = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
static const char LOWER[]   = "abcdefghijklmnopqrstuvwxyz";
static const char DIGITS[]  = "0123456789";
static const char SYMBOLS[] = "!@#$%^&*()-_=+[]{};:,.<>?";

/* ---------- Input helpers ---------- */

static void readLine(const char *prompt, char *buf, size_t size)
{
    size_t len;
    size_t start;

    for (;;) {
        printf("%s", prompt);
        if (fgets(buf, (int)size, stdin) == NULL) {
            printf("\nInput closed. Exiting.\n");
            exit(0);
        }
        if (strchr(buf, '\n') == NULL) {
            int ch;
            while ((ch = getchar()) != '\n' && ch != EOF)
                ;
        }
        buf[strcspn(buf, "\r\n")] = '\0';

        len = strlen(buf);
        while (len > 0 && isspace((unsigned char)buf[len - 1]))
            buf[--len] = '\0';

        start = 0;
        while (buf[start] != '\0' && isspace((unsigned char)buf[start]))
            start++;
        if (start > 0)
            memmove(buf, buf + start, len - start + 1);

        if (buf[0] != '\0')
            return;
        printf("  Input cannot be empty. Try again.\n");
    }
}

static int readInt(const char *prompt, int min, int max)
{
    char buf[64];
    char *end;
    long value;

    for (;;) {
        readLine(prompt, buf, sizeof buf);
        errno = 0;
        value = strtol(buf, &end, 10);
        if (errno == 0 && end != buf && *end == '\0' && value >= min && value <= max)
            return (int)value;
        printf("  Please enter a number between %d and %d.\n", min, max);
    }
}

static int askYesNo(const char *prompt)
{
    char buf[8];

    for (;;) {
        readLine(prompt, buf, sizeof buf);
        if (buf[0] == 'y' || buf[0] == 'Y')
            return 1;
        if (buf[0] == 'n' || buf[0] == 'N')
            return 0;
        printf("  Please answer y or n.\n");
    }
}

/* ---------- Random helpers ---------- */

/* Returns a random number in [0, n) without modulo bias. */
static int randBelow(int n)
{
    int limit = RAND_MAX - (RAND_MAX % n);
    int r;

    do {
        r = rand();
    } while (r >= limit);
    return r % n;
}

/* ---------- Password logic ---------- */

static void generatePassword(char *out, int length,
                             int useUpper, int useLower,
                             int useDigit, int useSymbol)
{
    const char *sets[4];
    char pool[MAX_POOL] = "";
    int setCount = 0;
    int poolLen, i, j;
    char tmp;

    if (useUpper)  sets[setCount++] = UPPER;
    if (useLower)  sets[setCount++] = LOWER;
    if (useDigit)  sets[setCount++] = DIGITS;
    if (useSymbol) sets[setCount++] = SYMBOLS;

    for (i = 0; i < setCount; i++)
        strcat(pool, sets[i]);
    poolLen = (int)strlen(pool);

    /* 1. Guarantee at least one character from every selected type. */
    for (i = 0; i < setCount; i++)
        out[i] = sets[i][randBelow((int)strlen(sets[i]))];

    /* 2. Fill the remaining positions from the combined pool. */
    for (; i < length; i++)
        out[i] = pool[randBelow(poolLen)];
    out[length] = '\0';

    /* 3. Shuffle so the guaranteed characters are not always at the start. */
    for (i = length - 1; i > 0; i--) {
        j = randBelow(i + 1);
        tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
    }
}

static const char *strengthOf(int length, int typeCount)
{
    int score = typeCount;

    if (length >= 8)  score++;
    if (length >= 12) score++;
    if (length >= 16) score++;

    if (score >= 6) return "Strong";
    if (score >= 4) return "Medium";
    return "Weak";
}

/* ---------- Main ---------- */

int main(void)
{
    char password[MAX_LEN + 1];
    int length, count, i, types;
    int useUpper, useLower, useDigit, useSymbol;

    srand((unsigned)time(NULL));

    printf("=====================================\n");
    printf("        PASSWORD GENERATOR\n");
    printf("=====================================\n");

    do {
        length = readInt("\nPassword length (6-64): ", MIN_LEN, MAX_LEN);

        do {
            useUpper  = askYesNo("Include uppercase letters (A-Z)? (y/n): ");
            useLower  = askYesNo("Include lowercase letters (a-z)? (y/n): ");
            useDigit  = askYesNo("Include digits (0-9)? (y/n): ");
            useSymbol = askYesNo("Include symbols (!@#$...)? (y/n): ");

            types = useUpper + useLower + useDigit + useSymbol;
            if (types == 0)
                printf("  Select at least one character type.\n\n");
        } while (types == 0);

        count = readInt("How many passwords (1-10): ", 1, 10);

        printf("\nGenerated passwords (strength: %s)\n", strengthOf(length, types));
        printf("-------------------------------------\n");
        for (i = 1; i <= count; i++) {
            generatePassword(password, length, useUpper, useLower, useDigit, useSymbol);
            printf("%2d. %s\n", i, password);
        }
    } while (askYesNo("\nGenerate more passwords? (y/n): "));

    printf("\nThank you for using the Password Generator.\n");
    return 0;
}
