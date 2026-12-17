---
title: "Should I Check or Just Catch the Damn Exception?"
topic: Python
date: 2023-08-06
description: "An API response is missing a key. Should you check each level first or catch KeyError? I try both approaches on the same nested dictionary."
published: true
starred: false
---

Let's compare [EAFP](https://docs.python.org/3/glossary.html#term-EAFP)
and [LBYL](https://docs.python.org/3/glossary.html#term-LBYL) in Python.
There is no need for a long introduction, so let's dive in.

## The Problem

Suppose an API call returns the following response.

```python
response = {
    "data": {
        "id": 241332,
        "recipient": {
            "city": "Palo Alto",
            "country": "US",
            "address": "1 Infinite Loop",
            "postal_code": "12345",
            "state": "CA",
            "name": "Tim Cook",
            "phone": "+1234567890",
            "email": "tcook@apple.com"
        },
        "cost": 1099.00,
        "currency": "USD",
        "name": "Google Pixel 7 Pro",
        "quantity": 1,
        "color": "Obsidian",
        "capacity": "512GB"
    }
}
```

Our goal is to retrieve the recipient's `email`. To make things interesting, let's assume that any field could be missing.

## Look Before You Leap

With *LBYL*, you check that the necessary conditions hold before you call a function, look up a dictionary key,
or access an object's attributes. Here's how that works in our example.

```python file="recipient.py" numbered {6}
def get_user_email(response: dict) -> str | None:
    data = response.get('data')
    if data:
        recipient = data.get('recipient')
        if recipient:
            return recipient.get('email')
    return None
```

These checks can get repetitive, especially when dictionaries are nested several levels deep.
So why not try to access the key and handle the exception if the key is missing? That's where *EAFP* comes in.

## Easier to Ask Forgiveness than Permission

With *EAFP*, you try the operation first and handle any errors that arise. In our example, that means
looking up the email address in a single expression.

```python file="recipient.py" numbered {3,4}
def get_user_email(response: dict) -> str | None:
    try:
        return response['data']['recipient']['email']
    except KeyError:
        return None
```

It's important to catch the most specific exception you can. Here, Python raises `KeyError` if any
of the keys is missing. Catching `Exception` could hide unrelated errors.

## Conclusion

Both approaches have their pros and cons. Which one you choose depends on the context and the requirements of your program.

That’s all for today. See you next time!
