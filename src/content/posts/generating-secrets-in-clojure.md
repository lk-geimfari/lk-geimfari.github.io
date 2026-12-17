---
title: "Clojure Can Keep a Secret"
topic: Clojure
date: 2022-10-03
description: "A hands-on tour of secrets.clj, from picking a random item in a sequence to generating a URL-safe token for a password reset link."
published: true
---

Generating secrets is an important part of building a security-sensitive application. Let me show you how I do it in Clojure.

If you're familiar with Python, you may know the [secrets](https://docs.python.org/3/library/secrets.html) module
in its standard library. [secrets.clj](https://github.com/lk-geimfari/secrets.clj) serves a similar purpose in Clojure.
It generates cryptographically strong random numbers for passwords, authentication tokens, and other secrets.

## Installation

Add `secrets.clj` to your `project.clj` file:

```clojure
[likid_geimfari/secrets "2.1.1"]
````

Then run `lein deps` to install it.

That's it! You're ready to import the namespaces you need.

```clojure
(ns example.core
  (:require [secrets.core]
            [secrets.tools]
            [secrets.constants]))
```

## Usage

Typical uses include the following.

- Generating random numbers
- Creating passwords, SMS codes, and one-time passwords (OTPs)
- Generating random tokens
- Generating password recovery URLs and session keys

##### secrets.core/randbits k

Generates a random integer with `k` random bits.

Example: 

```clojure
user=> (secrets.core/randbits 32)
1530556122
```

##### secrets.core/randbelow n

This function generates a secure random integer in the range `[0, n)`, where `n` is the exclusive upper bound.

Example: 

```clojure
user=> (secrets.core/randbelow 9999)
34
```

##### secrets.core/choice seq

This function returns a random element from a non-empty sequence or throws an exception if the sequence is empty.

```clojure
user=> (secrets.core/choice ["bob" "alice" "eve"])
"eve"
```

##### secrets.core/choices seq

This function works like `secrets.core/choice` but returns a list of randomly selected elements.

```clojure
(secrets.core/choices ["bob" "alice" "eve"] 2)
("eve" "alice")
```

##### secrets.core/token-hex nbytes

This function converts `nbytes` random bytes to a hexadecimal string, using two digits per byte. The default is 32 bytes.

```clojure
user=> (secrets.core/token-hex 64)
"3a3e8e6636000dd3b7d39aa4316935f27c2f013d768f0c00f309efb453f34dbc673060db2cd8af288494892848"
```

##### secrets.core/token-urlsafe nbytes

This function generates a secure random string in a URL-safe format.

```clojure
(defn generate-password-recovery-url [n]
  (str "https://mydomain.com/reset=" (secrets.core/token-urlsafe n)))

(generate-password-recovery-url 64)
"https://mydomain.com/reset=TItm04q8by00MRMcNBt7I3Yx-wSxyUa79isRLNyQJCd8K75RnqUahwcWA_rURBt1clknJiRGrubapGaUrEUnSw"
```

##### secrets.core/token-bytes nbytes

This function returns a sequence of secure random bytes.

```clojure
(secrets.core/token-bytes 16)
#object["[B" 0x3b2454e9 "[B@3b2454e9"]
```

## How many bytes should tokens use?

To be secure against brute-force attacks, tokens need to have sufficient randomness.
The number of random bits a token needs depends on the application, but a token with 256 bits of randomness is considered cryptographically strong.

Personally, I would recommend using 64 bytes (`512 bits`).

## Links

- Repository: [lk-geimfari/secrets.clj](https://github.com/lk-geimfari/secrets.clj)
- Documentation: [https://cljdoc.org/](https://cljdoc.org/d/likid_geimfari/secrets/2.1.0/doc/readme)
- Clojars: [likid_geimfari/secrets](https://clojars.org/likid_geimfari/secrets)

