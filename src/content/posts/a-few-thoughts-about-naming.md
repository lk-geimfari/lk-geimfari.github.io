---
title: "Stop Lying to Me with Your Variable Names"
topic: Clean code
date: 2020-07-06
description: "Why would calling append() on users_list raise an AttributeError? A few naming lessons from Django, Requests, and my own mistakes."
published: true
starred: true
---

Good names for variables, functions, methods, and classes make the programmer's intentions clear without leaving the reader guessing.

Let's look at what happens when we pick names carelessly. I have a small confession to make.
I've written code like this myself. In fact, I still do sometimes, though a bit of refactoring helps.
There's nothing terrible about that as long as we recognize the problem and work on it.

This is a translation of my [original article on Habr](https://habr.com/ru/post/508238/), which you can read in Russian.

Let's start.

## Variables

One of the most annoying things about a variable is a name that misleads you about what it holds.

The `requests` library is extremely popular among Python developers, and if you have ever looked for anything 
related to `requests`, you must have come across something like this:

```python
import requests

req = requests.get('https://api.example.org/endpoint')
req.json()
```

What annoys me about `req` is that it sounds like an abbreviation for “request,” yet the variable holds a response.

When you make a request (`requests.Request`), you get a response (`requests.Response`), 
so reflect this in your code:

```python
response = requests.get('https://api.example.org/endpoint')
response.json()
```

I'd go with `response`. Why make someone jump to the definition of `r`, `res`, or `resp` to find out what it holds?
And `req` actively points the reader in the wrong direction.

Let's look at an example from Django.

```python
users_list = User.objects.filter(age__gte=22)
```

When you see `users_list` somewhere in the code, you quite rightly expect that you can do this:

```python
users_list.append(User.objects.get(pk=3))
```

But you can't. The `.filter()` method returns a `QuerySet`.

```python
Traceback (most recent call last):
# ...
# ...
AttributeError: 'QuerySet' object has no attribute 'append'
```

If you want a suffix, choose one that reflects the actual type.

```python
users_queryset = User.objects.all()
users_queryset.order_by('-age')
```

The abbreviation `_qs` works too, since it's common in Django code.

```python
users_qs = User.objects.all()
```


If you really want to use `_list`, make sure the variable actually holds a list.

```python
users_list = list(User.objects.all())
```

Including a type in a variable name is often a bad idea, especially in a dynamic language like Python.
A plural name is usually enough to show that you're dealing with a collection.

```python
users = User.objects.all()
```

Consider another example:

```python
info_dict = {'name': 'Isaak', 'age': 25}
# ...
# ... 
info_dict = list(info_dict)
# ...
# ...
```

You see `info_dict` and assume you can call `.items()` on it.

```python
for key, value in info_dict.items():
    print(key, value)
```

Instead, you get an exception. To see why, you have to go back to the variable's definition and read
through the code until you find the line where `info_dict` became a list.
 
When you put a type in a variable's name, you're effectively promising that the variable will hold
a value of that type throughout the program. Why take on that responsibility? I'd rather spend the time
thinking of a good name than figuring out why a variable doesn't behave as expected.

In the example above, a name that reflects the context would help. Don't be afraid to use domain-specific terms.
Even if we keep `info_dict`, we can give the keys a name of their own.

```python
info_dict = {'name': 'Isaak', 'age': 25}
# ...
# ... 
info_keys = list(info_dict)
# ...
# ...
```

Here's a more idiomatic way to get the keys.

```python
info_dict = {'name': 'Isaak', 'age': 25}
# ...
# ... 
info_keys = info_dict.keys()
# ...
# ...
```

Unnecessarily abbreviated variable names annoy me, too.

Let's go back to `requests` and consider this code:

```python
s = requests.Session()
# ...
# ... 
s.close()
```

There's no need to shorten `session` to `s`. The problem becomes obvious when you have to read through
10 or 15 lines of code to find out what `s` means. I'd spell it out.

```python
session = requests.Session()
# ...
# ...
session.get('https://api.example.org/endpoint')
# ...
# ...
session.close()
```

Or use a context manager.

```python
with requests.Session() as session:
    session.get('https://api.example.org/endpoint')
```

You could argue that this is more verbose. To me, it pays off the moment you see `session` and know
you're dealing with a `Session`. Can you tell that from `s` without looking at its definition?


## Methods

Naming functions and methods well takes practice. Even a small naming mistake can make an API behave in ways you don't expect.

Consider an example:

```python
>>> person = Person()
>>> person.has_publications()
['Post 1', 'Post 2', 'Post 3']
```

We asked a simple question. Does this person have any publications? Did we ask for a list of them?

I'd expect `has_publications()` to return a Boolean value, either `True` or `False`.

```python
>>> person = Person()
>>> person.has_publications()
True
```

If we want the publications themselves, we can choose a name that says so.

```python
>>> person.get_publications()
['Post 1', 'Post 2', 'Post 3']
```

Here's another option.

```python
>>> person.publications()
['Post 1', 'Post 2', 'Post 3']
```

We often like to call programming a creative activity, and it really is. 
But if you write unreadable code and blame it on “creativity,” I have bad news for you.


## Further reading

Here are two books I'd recommend if you want to explore this topic further.

1. Robert Martin — [Clean Architecture](https://amzn.to/2VLWw7S)
2. Martin Fowler — [Refactoring: Improving the Design of Existing Code](https://bit.ly/2NTEaOa)
