CC     = gcc
CFLAGS = -std=c99 -Wall -Wextra

all: password_generator

password_generator: password_generator.c
	$(CC) $(CFLAGS) -o password_generator password_generator.c

run: password_generator
	./password_generator

clean:
	rm -f password_generator password_generator.exe

.PHONY: all run clean
