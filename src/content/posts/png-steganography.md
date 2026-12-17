---
title: "PNG Steganography, or Why My Cat Gained 80 Bytes"
topic: Python
date: 2025-12-12
description: "Two PNG files, 249,999 identical pixels, and a suspiciously well-informed cat. Let’s use Python to find the extra 80 bytes and read the JSON inside."
published: true
starred: false
---

I have two pictures of the same cat. One weighs 197,645 bytes. The other weighs 197,725.

I’d normally show you a side-by-side comparison at this point, but I think we can both agree that scrolling past the same cat twice would be a bit much.

![A cat staring into the camera beneath the words “just a regular cat.png”, “look inside”, and “68 bytes of suspicious JSON”](/assets/images/posts/png-steganography/cat-out.png)

You’re looking at the heavier cat. Feel free to grab [the original](/assets/images/posts/png-steganography/cat.png) and [the one with the message](/assets/images/posts/png-steganography/cat-out.png) if you’d like to follow along.

The cat admits to 68 bytes of suspicious JSON. The scales say 80. Where did the other 12 come from?

## What exactly are we hiding?

You might remember [the zero-click iMessage exploit that Google Project Zero analyzed](https://projectzero.google/2021/12/a-deep-dive-into-nso-zero-click.html). The recipient didn’t even have to open the attachment. Processing it was enough to trigger a bug.

That story got me thinking about a simpler question. How much of what’s in an image file do you actually see when you open it?

We won’t need a bug to answer that. A perfectly valid PNG can carry a message that your image viewer will happily ignore.

Hiding the existence of a message is the idea behind *steganography*. Encryption addresses a different question. If someone finds the message, can they read it?

In our case, absolutely. I’ve even put the file on the internet and written an article about where to look.

## What’s in a PNG?

A PNG starts with an eight-byte signature. The rest of the file consists of chunks. Each one follows the same [layout defined in the PNG specification](https://www.w3.org/TR/png-3/#5Chunk-layout).

```text
 Length      Type       Data       CRC
 4 bytes     4 bytes    N bytes    4 bytes
```

The length tells us how many bytes to read **after** the type and **before** the checksum. Even an empty chunk takes up 12 bytes. The CRC covers the type and the data, leaving out the length.

Three chunk types are particularly useful here.

- `IHDR` tells us, among other things, how wide and tall the image is.
- One or more `IDAT` chunks hold the compressed image data.
- `IEND` marks the end of the image. Its data field is empty.

PNG also has standard chunks for text, including `tEXt`, `zTXt`, and `iTXt`. If you want to add a copyright notice, use one of those. I wanted to see what would happen if I made up a chunk of my own.

## Mind the case

I called mine `meTA`. For once, the capitalization in my code has a perfectly good explanation.

Each letter’s case [tells a PNG reader or editor something](https://www.w3.org/TR/png-3/#5Chunk-naming-conventions) about the chunk.

- Lowercase `m` makes it ancillary. A decoder that doesn’t recognize it can skip it.
- Lowercase `e` makes it private. We get to decide what the bytes mean.
- Uppercase `T` keeps the reserved bit clear, as the specification requires.
- Uppercase `A` marks it as unsafe to copy. An editor that doesn’t recognize the chunk must drop it if it changes any critical chunks.

“Private” is doing remarkably little work here. Anyone with a copy of the file can read those bytes.

## Let’s weigh the cat

Save the two files as `cat.png` and `cat-out.png` in the same directory. You can run the Python snippets in order in a single script. Everything we need ships with Python.

My first attempt at finding the end of the image was `png.rfind(b"IEND")`. It worked on this cat. That’s about as extensive as my test suite got.

There’s a nicer way. Since every chunk tells us its length, we can walk the file from the beginning and know where each chunk starts. As a bonus, we get an inventory of everything in the file.

```python
import json
import struct
import zlib
from pathlib import Path

SIGNATURE = b"\x89PNG\r\n\x1a\n"


def chunks(png: bytes):
    if not png.startswith(SIGNATURE):
        raise ValueError("Invalid PNG signature")

    offset = len(SIGNATURE)
    while offset + 12 <= len(png):
        size, kind = struct.unpack_from(">I4s", png, offset)
        start = offset + 8
        end = start + size
        if end + 4 > len(png):
            raise ValueError("Truncated chunk")

        data = png[start:end]
        crc, = struct.unpack_from(">I", png, end)
        if zlib.crc32(kind + data) != crc:
            raise ValueError(f"Bad CRC for {kind!r}")

        yield offset, kind, data
        offset = end + 4
        if kind == b"IEND":
            if size or offset != len(png):
                raise ValueError("Invalid PNG ending")
            return

    raise ValueError("Missing IEND")
```

In `>I4s`, the `>` selects big-endian byte order, `I` reads an unsigned four-byte integer, and `4s` reads the four bytes of the chunk type. This is a little chunk reader for our experiment. It doesn’t try to validate every rule in the PNG specification.

Let’s see what’s in the heavier file.

```python
original = Path("cat.png").read_bytes()
heavier = Path("cat-out.png").read_bytes()

for offset, kind, data in chunks(heavier):
    print(f"{offset:6}  {kind.decode('ascii')}  {len(data):6}")
```

```text
     8  IHDR      13
    33  pHYs       9
    54  IDAT  197567
197633  meTA      68
197713  IEND       0
```

There it is. The message occupies 68 bytes. Add four bytes each for the length, type, and CRC, and we’ve accounted for all **80 bytes**.

## What does the cat know?

I decided that the most natural way to store a seven-word sentence was to nest four JSON objects. Somewhere, an enterprise architect just nodded.

```python
for _, kind, data in chunks(heavier):
    if kind == b"meTA":
        message = json.loads(data)
        print(message)
```

```text
{'here': {'we': {'store': {'anything': ['we', 'fucking', 'want']}}}}
```

I suppose I could have used a string.

## Putting it back together

Now let’s see if we can reproduce the heavier file from scratch. We’ll use the offset of the original `IEND` chunk as our insertion point. That way we can leave every existing chunk alone.

```python
def pack_chunk(kind: bytes, data: bytes) -> bytes:
    length = struct.pack(">I", len(data))
    checksum = struct.pack(">I", zlib.crc32(kind + data))
    return length + kind + data + checksum


payload = {"here": {"we": {"store": {
    "anything": ["we", "fucking", "want"]
}}}}
extra = pack_chunk(b"meTA", json.dumps(payload).encode("utf-8"))

for offset, kind, _ in chunks(original):
    if kind == b"IEND":
        rebuilt = original[:offset] + extra + original[offset:]

assert rebuilt == heavier
```

That last assertion is my favorite part. We reproduced the entire file byte for byte without ever decoding a pixel.

For good measure, I also decoded both images and compared their RGB values. Each image is 501 pixels wide and 499 pixels tall. All 249,999 pixels match.

## How long will the message survive?

Try taking a screenshot of the cat and running the chunk reader on it. The screenshot captures what the viewer drew. Our JSON never made it onto the screen.

Even saving the image again as a PNG can lose the message. An editor can preserve every pixel and still discard an unfamiliar ancillary chunk. If you want someone to reproduce this experiment, send them the original file.

And if you want to keep something secret, remember how long it took us to find the message. We printed a list.

The cat, to its credit, told us to look inside.
