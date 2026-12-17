---
title: "Python Tools That Make Me Look Like a Better Programmer"
topic: Python
date: 2020-08-24
description: "Which tools belong in a Python project? A guide to testing with pytest, generating data with Mimesis, mocking time, and catching type errors before you run the code."
published: true
starred: true
---

Experienced programmers know how much time they spend reading code, so they take great care when writing it
(sometimes to the point of fanaticism). To keep code maintainable, you need to set aside time for tests and
integrate quality assurance tools into your workflow. Test-driven development ([TDD]) deserves an article of its own.
As far as I'm concerned, the need for tests is beyond debate. Let's talk about the tools that help us write good Python code.

[TDD]: https://en.wikipedia.org/wiki/Test-driven_development

## Testing Frameworks

[**pytest**](https://github.com/pytest-dev/pytest/) is a framework that makes it easy to write small tests, yet scales to support complex functional testing for applications and libraries. 

Features

- Detailed information about failed `assert` statements
- Automatic discovery of test modules and functions
- Modular fixtures for managing test resources, including long-lived, parameterized fixtures
- Built-in support for `unittest` and nose test suites
- Support for `Python 3.5+` and `PyPy 3`
- A thriving community and more than 315 external plugins

<br>

[**Hypothesis**](https://github.com/HypothesisWorks/hypothesis) is a family of testing libraries that let you
describe the kinds of inputs your tests should accept. Hypothesis generates examples and, when a test fails,
looks for a simple example that reproduces the failure. That leaves you free to focus on the test logic.

<br>

[**Robot Framework**](https://github.com/robotframework/robotframework) is a generic open-source automation framework 
for acceptance testing, acceptance test-driven development (ATDD), and robotic process automation (RPA). 
It uses a simple plain-text syntax, and you can extend it with libraries written in Python or Java.

<br>

[**unittest**](https://docs.python.org/3/library/unittest.html) is a unit testing framework in Python's standard library.
Inspired by JUnit, it shares many features with popular unit testing frameworks in other languages.
It supports test automation, shared setup and teardown code, and test suites. Tests can run independently
of the reporting framework.

<br>

## Test Runners

[**tox**](https://github.com/tox-dev/tox) aims to automate and standardize Python testing.
It's a command-line tool for managing virtual environments and running tests. You can use it to

- Check that your package builds and installs correctly with different Python implementations, versions, and dependencies
- Run tests in each environment with your preferred testing tool
- Share test commands between your shell and your continuous integration server to reduce boilerplate

<br>

## E2E Testing (GUI / Frontend)

[**Selenium**](https://github.com/SeleniumHQ/selenium/) brings together tools and libraries for browser automation.
It provides infrastructure for the W3C WebDriver specification, a platform- and language-neutral interface
that works with all major web browsers.

<br>

[**Locust**](https://github.com/locustio/locust) is an easy-to-use, scriptable, and scalable performance testing tool.
You define user behavior in ordinary Python code without having to learn a clunky UI or a domain-specific language.
This makes Locust easy to extend.

<br>

[**TestCafe**](https://github.com/DevExpress/testcafe) is a Node.js tool to automate end-to-end web testing. Write 
tests in JS or TypeScript, run them, and view results.

- TestCafe runs on Windows, macOS, and Linux. It supports desktop, mobile, remote, and cloud [browsers](https://devexpress.github.io/testcafe/documentation/using-testcafe/common-concepts/browsers/browser-support.html) in both graphical and headless modes.
- You [don't need WebDriver](https://devexpress.github.io/testcafe/faq/#i-have-heard-that-testcafe-does-not-use-selenium-how-does-it-operate) or additional testing software. Run `npm install -g testcafe` and you're ready to test.
- TestCafe is available under the [MIT license](https://github.com/DevExpress/testcafe/blob/master/LICENSE). Plugins let you customize reports, integrate other tools, and launch tests from your IDE. You can use community plugins or write your own.

<br>

[**PyAutoGUI**](https://github.com/asweigart/pyautogui) is a cross-platform Python module for GUI automation. It lets you control the mouse and keyboard from Python.

<br>

## Fake Data

[**Mimesis**](https://github.com/lk-geimfari/mimesis) is a high-performance Python library that generates fake data
in multiple languages. You can use it to populate a test database, mock API endpoints, create JSON and XML files
with arbitrary structures, or anonymize production data.

Here are some of its key features.

-   **Performance**: The [fastest][] data generator available for Python.
-   **Extensibility**: You can create your own data providers and use them with Mimesis.
-   **Generic data provider** [simplifies access][simplified] to all providers through a single object.
-   **Multilingual support** lets you generate data in [many languages][a lot of languages].
-   **Data variety** comes from [a wide range of providers][a lot of data providers].
-   **Schema-based generators** let you generate data from schemas of any complexity.
-   **Country-specific providers** generate data tailored to [individual countries][some countries].

  [fastest]: https://mimesis.name/foreword.html#performance
  [simplified]: https://mimesis.name/getting_started.html#generic-provider
  [a lot of languages]: https://mimesis.name/getting_started.html#locales
  [a lot of data providers]: https://mimesis.name/api.html
  [some countries]: https://mimesis.name/api.html#builtin-data-providers

<br>

## Mocking

[**unittest.mock**](https://docs.python.org/3/library/unittest.mock.html) is part of Python's standard library.
It lets you replace parts of the system under test with mock objects and make assertions about how your code uses them.

The `Mock` class saves you from writing stubs throughout your test suite. You can check which attributes your code
accessed, which methods it called, and which arguments it passed. You can also specify return values and set attributes.


<br>

[**FreezeGun**](https://github.com/spulec/freezegun) is a library that allows your Python tests to travel through time
by mocking the `datetime` module.

Once you apply the decorator or enter the context manager, calls to `datetime.datetime.now()`,
`datetime.datetime.utcnow()`, `datetime.date.today()`, `time.time()`, `time.localtime()`, `time.gmtime()`, and `time.strftime()`
return the frozen time.

<br>

[**HTTPretty**](https://github.com/patrys/httmock) is an HTTP client mocking tool for Python inspired by Ruby's FakeWeb.

Common use cases:

- Test-driven development of API integrations
- Mocking responses from external APIs
- Recording and replaying HTTP requests

<br>

## Code coverage

[**Coverage.py**](https://github.com/nedbat/coveragepy) measures code coverage, typically during test execution. It uses 
the code analysis tools and tracing hooks provided in the Python standard library to determine which lines are 
executable and which have been executed.

<br>

## Object Factories

[**factory_boy**](https://github.com/FactoryBoy/factory_boy) is based on thoughtbot's factory_bot.
It replaces static, hard-to-maintain fixtures with easy-to-use factories for complex objects.

<br>

## Code Style

[**wemake-python-styleguide**](https://github.com/wemake-services/wemake-python-styleguide) is a strict, highly opinionated Python linter.

Goals of WPS:

1. Enforce `Python 3.6+` usage
2. Reduce the complexity of your code and make it easier to maintain
3. Follow the Python principle that there should be one obvious way to do something
4. Establish a consistent coding and naming style

<br>

[**pycodestyle**](https://github.com/PyCQA/pycodestyle) is a tool to check your Python code against some of the style 
conventions in PEP 8.

Features:

- Plugin architecture: Adding new checks is easy.
- Parseable output lets you jump to the location of an error in your editor.
- The entire tool fits in one file, `pycodestyle.py`, and requires only the standard library.
- It comes with a comprehensive test suite.

<br>

[**Black**](https://github.com/psf/black) is the uncompromising Python code formatter. By using it, you agree to cede
control over the minutiae of manual formatting. In return, _Black_ gives you speed,
determinism, and freedom from `pycodestyle` nagging about formatting. You will save time
and mental energy for more important matters.

<br>

[**yapf**](https://github.com/google/yapf) is a formatter for Python files.

YAPF takes a different approach. It's based on `clang-format`, developed by Daniel Jasper.
The algorithm looks for the best way to format code within a style guide, even if the original code
already followed that guide. The idea is similar to Go's `gofmt`. If everyone runs YAPF whenever they change
the code, the style stays consistent and we can stop arguing about formatting in every code review.

<br>

## Typing 

[**mypy**](https://github.com/python/mypy) is an optional static type checker for Python. You can add type 
hints (PEP 484) to your Python programs and use `mypy` to check types statically. Find bugs in your
programs without even running them!

Here is a small example to whet your appetite (Python 3):

```python
from typing import Iterator

def fib(n: int) -> Iterator[int]:
    a, b = 0, 1
    while a < n:
        yield a
        a, b = b, a + b
```

<br>

[**Pyre**](https://github.com/facebook/pyre-check) is a performant type checker for Python compliant with PEP 484. 
Pyre can analyze codebases with millions of lines of code incrementally – providing instantaneous feedback to 
developers as they write code.

Pyre ships with Pysa, a security-focused static analysis tool built on top of Pyre that tracks data flows in Python applications.

<br>

[**Typeshed**](https://github.com/python/typeshed) contains external type annotations for the Python standard library 
and Python built-ins, as well as community-contributed annotations for third-party packages.

<br>

[**django-stubs**](https://github.com/typeddjango/django-stubs) contains type stubs and a custom `mypy` plugin to 
improve type checking and inference for the Django framework. Some of Django's Python “magic” makes it
hard to infer precise types. The project's goal is to support the most common Django patterns.

<br>

[**returns**](https://github.com/dry-python/returns) helps your functions return something meaningful, typed, and safe!

Features:

- Brings functional programming to Python land
- Provides a bunch of primitives to write declarative business logic
- Enforces better architecture
- Provides type annotations checked with `mypy` and complies with PEP 561
- Adds support for emulated higher-kinded types
- Includes helpers for composing functions
- Makes functional code pleasant to write and read 🐍
- Supports functions and coroutines independently of the framework you use
- Offers plenty of documentation, tests, and tutorials to get you started

<br>

That's it for now!
