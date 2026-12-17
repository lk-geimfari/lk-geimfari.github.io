---
title: "Equal, but Not Identical"
topic: Python
date: 2020-07-08
description: "Why does Python consider two empty lists equal even though they’re different objects? A closer look at equality, identity, and comparisons with None."
published: true
---

When you're new to Python, it's easy to mix up `is` and `==`. Let's look at what each operator does and when to use it.

The short version is that `is` checks whether both operands refer to the same object. You can't overload it.
The `==` operator compares values, and you can customize its behavior by defining `__eq__`.

Have a look at this code:

```python
>>> a = []
>>> b = []
>>> a == b # a.__eq__(b)
True
>>> a is b
False
```

That's right. The lists are equal, but `a` and `b` refer to different objects. Let's check their IDs.

```python
>>> a_id = id(a)
4464140992
>>> b_id = id(b)
4465176960
>>> a_id == b_id
False
```

## When to use `is`

Use `is` to check whether a variable refers to a singleton such as `None` or `Ellipsis`.

```python
if some_object is Ellipsis:
    do_some_stuff()
```

This works for the opposite check, too.

```python
if some_object is not None:
    do_other_stuff()
```

Avoid using `==` to test for `None`. An object can define its own equality behavior.

```python
if some_object == None:
    do_some_stuff()
```

If you want to check for any falsy value, including `None`, zero, or an empty list, use a truth test.

```python
if not some_object:
    do_some_stuff()
```

If you want to check specifically for `None`, use `is`.

```python
if some_object is None:
    do_some_stuff()
```


## When to use `==`

Use `==` when you want to compare the values of two objects.

```python
>>> a = []
>>> b = []
>>> a == b # [].__eq__([])
True
>>> c = 'isaak'
>>> d = 'Isaak'
>>> c == d.lower()
```

Keep in mind that the default implementation of `__eq__` inherited from `object` uses object identity.

You can read more about `__eq__` [here](https://docs.python.org/3/reference/datamodel.html).

## Summary

- Use `is` to check whether two references point to the same object.
- Use `==` to compare values.
