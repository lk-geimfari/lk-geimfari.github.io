---
title: "Captain Obvious and the Dead Code Society"
topic: JavaScript
date: 2020-07-05
description: "What does “remove the first five letters” tell you that the code doesn’t? A JavaScript example shows when to improve a comment and when to delete it."
published: true
---

Comments can make your code better or ruin it.

Writing a good comment takes time and thought. All too often, what we get instead is visual clutter.

Let's look at a small JavaScript example.

```javascript
// Remove first five letters
const errorCode = errorText.substr(5)
```

The first thought that crosses your mind is probably “Thanks, Captain Obvious!”
Why repeat what the code already tells us?

A good comment makes you grateful to the developer who wrote it. A bad one just annoys the hell out of you.

Let's make this comment a little more useful.

```javascript
// Remove "net::" from the error text
const errorCode = errorText.substr(5)
```

Better yet, we can make the code more explicit and leave out the comment altogether.

```javascript
const errorCode = errorText.replace('net::', '')
```

## Dead code

Commented-out code is even more annoying than a useless comment. Now you have to figure out why it's there.
Did someone comment it out temporarily to debug something, or did they just forget to delete it?

Either way, dead code has no place in your modules. Delete it! If it turns out you needed it after all,
you can always recover it from version control (assuming, of course, that you use version control).
